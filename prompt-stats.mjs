import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'

const directory = process.env.Z_AGENTIC_PROMPT_STATS_DIR ||
  path.join(os.homedir(), '.z-agentic', 'prompt-stats')
const eventsFile = path.join(directory, 'events.jsonl')
const bankFlag = path.join(directory, 'workflow-bank.enabled')
const hexDigest = /^[0-9a-f]{64}$/

const cues = [
  ['skill-maker', 'make a skill from prompts', /\b(?:make|create|draft) (?:a (?:reusable )?)?skill from (?:(?:my|these|this|the) )?(?:prompts|conversation|chat|transcript)\b/],
  ['skill-maker', 'what should be skills', /\b(?:should|could) (?:be|become|turn into) (?:a |new )?(?:reusable )?skills?\b/],
  ['tango', 'implement and independent review', /\b(?:implement|build|fix)\b.{0,120}\b(?:claude|codex)\b.{0,30}\breview\b/],
  ['challenge', 'multi-model review', /\bmulti[- ](?:model|provider) review\b/],
  ['challenge', 'adversarial review', /\badversarial review\b/],
  ['shape', "let's plan", /\blet'?s plan\b/],
  ['shape', 'plan this first', /\bplan this first\b/],
  ['shape', 'clarify requirements', /\bclarify (?:the )?requirements\b/],
  ['next', "what's next", /\bwhat'?s next\b/],
  ['next', 'where did we leave off', /\b(?:where did we leave off|where were we)\b/],
  ['inspect', 'review this diff', /\breview (?:this|the) diff\b/],
  ['inspect', 'review this PR', /\b(?:review|check) (?:this|the) (?:pr|pull request)\b/],
  ['scout', 'walk me through this repo', /\bwalk me through (?:this|the) (?:repo(?:sitory)?|codebase)\b/],
  ['forge', 'scaffold a starter repo', /\b(?:scaffold (?:a |the )?(?:starter )?repo(?:sitory)?|start a new project)\b/],
  ['mirror', 'copy UI to another page', /\b(?:copy|paste|apply)\b.{0,80}\bto (?:the |another |other |this |that )?(?:\w+ )?(?:page|screen)\b/],
  ['mirror', 'without changing how it looks', /\bwithout changing (?:how it looks|the (?:look|ui|design|styling))\b/],
  ['craft', 'unslop the UI', /\bunslop\b.{0,40}\b(?:ui|ux|page|screen|dashboard|component|layout|design|site|frontend|form|landing|styles?|css|app)\b/],
  ['craft', 'looks AI generated', /\b(?:ui|ux|page|screen|site|design|layout|dashboard|component|landing|form|app)\b(?:(?!\b(?:email|message|description|readme|commit|post|text|copy|essay|docs?)\b).){0,40}\b(?:looks?|feels?)\b.{0,40}(?:\bai[- ]?(?:generated|made)\b|\blike (?:an? )?ai\b|\bai slop\b)/],
  ['craft', 'build a dashboard', /\b(?:build|create|design)\b (?:me )?(?:a |an |the |our |my )?(?:(?!grafana\b|datadog\b|kibana\b)[\w-]+ ){0,2}dashboards?\b(?! (?:[\w-]+ )?(?:api|endpoint|tests?|package|schema|service|backend|quer(?:y|ies))\b)/],
]
const knownSkills = new Set(cues.map(([skill]) => skill))
const skillByCue = new Map(cues.map(([skill, cue]) => [cue, skill]))

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function textForMatching(prompt) {
  const parts = []
  let fence
  const text = prompt.slice(0, 32000)
    .replace(/<pasted_content\b[^>]*>[\s\S]*?(?:<\/pasted_content>|$)/gi, '')
  for (const line of text.split('\n')) {
    const marker = line.match(/^[ \t]{0,3}([\x60]{3,}|~{3,})/)
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length) {
        fence = undefined
      }
    } else if (marker) {
      fence = marker[1]
    } else {
      parts.push(line)
    }
  }
  return parts.join(' ').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
}

function localTranscript(value) {
  if (typeof value !== 'string' || !path.isAbsolute(value) || /^[\\/]{2}/.test(value)) return
  if (value.includes('\0') || path.extname(value).toLowerCase() !== '.jsonl') return
  return path.normalize(value)
}

function fingerprint(source, prompt) {
  return crypto.createHash('sha256').update(JSON.stringify([source, prompt])).digest('hex')
}

function capture() {
  const event = parseJson(fs.readFileSync(0, 'utf8'))
  if (event?.hook_event_name !== 'UserPromptSubmit' || typeof event.prompt !== 'string' || !event.prompt.trim()) return

  const text = textForMatching(event.prompt)
  const command = text.match(/^[$/]([a-z][a-z0-9-]*)(?:\s|$)/)?.[1]
  const mention = knownSkills.has(command) ? command : null
  const cue = mention ? null : cues.find(([, , pattern]) => pattern.test(text))?.[1] ?? null
  const key = typeof event.session_id === 'string' && typeof event.turn_id === 'string'
    ? crypto.createHash('sha256').update(JSON.stringify([event.session_id, event.turn_id])).digest('hex')
    : null
  const record = { day: new Date().toISOString().slice(0, 10), key, cue, mention }
  if (fs.existsSync(bankFlag)) {
    const source = localTranscript(event.transcript_path)
    if (source) record.bookmark = { source, fingerprint: fingerprint(source, event.prompt) }
  }

  fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
  fs.appendFileSync(eventsFile, JSON.stringify(record) + '\n', { mode: 0o600 })
}

function* eventRecords() {
  let events
  try {
    events = fs.readFileSync(eventsFile, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  const seen = new Set()
  for (const line of events.split('\n')) {
    const record = parseJson(line)
    if (typeof record?.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.day)) continue
    if (typeof record.key === 'string' && hexDigest.test(record.key)) {
      if (seen.has(record.key)) continue
      seen.add(record.key)
    }
    yield record
  }
}

function report() {
  const stats = { turns: 0, unmatched: 0, days: {}, cues: {}, candidateSkills: {}, explicitMentions: {} }
  const count = (group, name) => { group[name] = (group[name] ?? 0) + 1 }
  for (const record of eventRecords()) {
    stats.turns++
    count(stats.days, record.day)
    if (knownSkills.has(record.mention)) {
      count(stats.explicitMentions, record.mention)
    } else if (skillByCue.has(record.cue)) {
      count(stats.cues, record.cue)
      count(stats.candidateSkills, skillByCue.get(record.cue))
    } else {
      stats.unmatched++
    }
  }
  return stats
}

function userMessage(entry) {
  let content
  if (entry?.type === 'event_msg') {
    const event = entry.payload
    if (event?.type === 'user_message' && typeof event.message === 'string') return event.message
    if (event?.type === 'item_completed' && event.item?.type === 'UserMessage') content = event.item.content
  } else if (entry?.type === 'user' && entry.message?.role === 'user' && !entry.isMeta && !entry.isSidechain) {
    content = entry.message.content
  }
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return
  return content
    .filter(part => part?.type === 'text' && typeof part.text === 'string')
    .map(part => part.text)
    .join('\n')
}

async function transcriptEvidence(source, bookmarks = []) {
  const result = { path: source, promptLines: [], unresolved: 0 }
  if (bookmarks.length === 0) result.mode = 'selected-transcript'
  const unavailable = { ...result, promptLines: [], unresolved: bookmarks.length, unavailable: true }
  const wanted = new Set(bookmarks)
  const matched = new Set()
  try {
    if (!fs.statSync(source).isFile()) return unavailable
    const lines = readline.createInterface({ input: fs.createReadStream(source), crlfDelay: Infinity })
    let lineNumber = 0
    for await (const line of lines) {
      lineNumber++
      const prompt = userMessage(parseJson(line))
      if (!prompt) continue
      if (wanted.size > 0) {
        const digest = fingerprint(source, prompt)
        if (!wanted.has(digest)) continue
        matched.add(digest)
      }
      result.promptLines.push(lineNumber)
    }
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) return unavailable
    throw error
  }
  result.unresolved = bookmarks.filter(digest => !matched.has(digest)).length
  return result
}

async function bank(argument) {
  if (argument === 'on') {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
    fs.writeFileSync(bankFlag, '', { mode: 0o600 })
    return { enabled: true }
  }
  if (argument === 'off') {
    fs.rmSync(bankFlag, { force: true })
    return { enabled: false }
  }

  const sources = new Map()
  let withoutBookmark = 0
  for (const record of eventRecords()) {
    const source = localTranscript(record.bookmark?.source)
    const digest = record.bookmark?.fingerprint
    if (!source || typeof digest !== 'string' || !hexDigest.test(digest)) {
      withoutBookmark++
      continue
    }
    if (!sources.has(source)) sources.set(source, [])
    sources.get(source).push(digest)
  }
  if (argument === undefined) {
    return {
      enabled: fs.existsSync(bankFlag),
      withoutBookmark,
      sources: Array.from(sources, ([source, bookmarks]) => ({ path: source, bookmarks: bookmarks.length })),
    }
  }

  const source = localTranscript(argument)
  if (!source) {
    process.exitCode = 2
    return { error: 'Select an absolute path to a local JSONL transcript.' }
  }
  return transcriptEvidence(source, sources.get(source))
}

const command = process.argv[2]
if (command === 'capture') {
  try {
    capture()
  } catch {
    process.stderr.write('zkit could not record prompt statistics.\n')
  }
} else if (command === 'report') {
  try {
    process.stdout.write(JSON.stringify(report(), null, 2) + '\n')
  } catch {
    process.stderr.write('zkit could not read prompt statistics.\n')
    process.exitCode = 1
  }
} else if (command === 'bank') {
  try {
    process.stdout.write(JSON.stringify(await bank(process.argv[3]), null, 2) + '\n')
  } catch {
    process.stderr.write('zkit could not access the workflow bank.\n')
    process.exitCode = 1
  }
} else {
  process.stderr.write('Usage: node prompt-stats.mjs capture|report|bank [on|off|transcript-path]\n')
  process.exitCode = 2
}
