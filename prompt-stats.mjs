import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const directory = process.env.Z_AGENTIC_PROMPT_STATS_DIR ||
  path.join(os.homedir(), '.z-agentic', 'prompt-stats')
const eventsFile = path.join(directory, 'events.jsonl')

const cues = [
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

  fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
  fs.appendFileSync(eventsFile, JSON.stringify(record) + '\n', { mode: 0o600 })
}

function report() {
  const stats = { turns: 0, unmatched: 0, days: {}, cues: {}, candidateSkills: {}, explicitMentions: {} }
  let events
  try {
    events = fs.readFileSync(eventsFile, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return stats
    throw error
  }
  const seen = new Set()
  const count = (group, name) => { group[name] = (group[name] ?? 0) + 1 }
  for (const line of events.split('\n')) {
    const record = parseJson(line)
    if (typeof record?.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.day)) continue
    if (typeof record.key === 'string' && /^[0-9a-f]{64}$/.test(record.key)) {
      if (seen.has(record.key)) continue
      seen.add(record.key)
    }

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
} else {
  process.stderr.write('Usage: node prompt-stats.mjs capture|report\n')
  process.exitCode = 2
}
