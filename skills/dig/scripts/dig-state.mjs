import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const MODELS = ['gpt-6.2-sol', 'claude-opus-5-5', 'claude-sonnet-5-5', 'gpt-6.1-terra', 'gpt-6-luna']
const FAILURE_REASONS = ['start', 'limit', 'disabled']
const MAX_SUBTOPICS = 6
const MAX_FOLLOW_UPS = 3
const MAX_FACT_CHECKS = 8
const MAX_TEXT = 10000
const CONFIDENCE = ['high', 'medium', 'low']
const VERDICTS = ['supported', 'partial', 'contradicted']
const USAGE = 'Usage: node dig-state.mjs start FILE | next | dispatch research TOPIC | dispatch factcheck [MAX] | ' +
  'record DISPATCH FILE | verdicts DISPATCH FILE | failed DISPATCH start|limit|disabled | ' +
  'analyze FILE | rewrite CLAIM FILE | summary | sources'

const directory = path.resolve(process.env.ZKIT_DIG_DIR || path.join(os.homedir(), '.z-agentic', 'dig'))
const stateFile = path.join(directory, 'state.json')
const lockFile = path.join(directory, 'state.lock')

class Rejection extends Error {}

function reject(message) {
  throw new Rejection(message)
}

function text(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.length > MAX_TEXT) reject(`${label} must be non-empty text.`)
  return value.trim()
}

function list(value, label, item) {
  if (!Array.isArray(value)) reject(`${label} must be a list.`)
  return value.map((entry, index) => item(entry, `${label}[${index}]`))
}

function optionalList(value, label, item) {
  return value === undefined ? [] : list(value, label, item)
}

function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) reject(`${label} must be an object.`)
  return value
}

function readInput(file) {
  if (typeof file !== 'string') reject(USAGE)
  let raw
  try {
    raw = fs.readFileSync(file, 'utf8')
  } catch {
    reject(`Cannot read input file ${file}.`)
  }
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    reject('Input is not valid JSON.')
  }
  return object(parsed, 'input')
}

function topic(entry, label) {
  const value = object(entry, label)
  return { title: text(value.title, `${label}.title`), angle: text(value.angle, `${label}.angle`) }
}

function sourcedClaim(entry, label) {
  const value = object(entry, label)
  return { text: text(value.text, `${label}.text`), source: text(value.source, `${label}.source`) }
}

function load() {
  if (!fs.existsSync(stateFile)) reject('No research run. Start one with a plan.')
  return JSON.parse(fs.readFileSync(stateFile, 'utf8'))
}

function save(state) {
  const temporary = `${stateFile}.${process.pid}.tmp`
  fs.writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 })
  fs.renameSync(temporary, stateFile)
}

function withLock(action) {
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
  const deadline = Date.now() + 5000
  for (;;) {
    try {
      fs.writeFileSync(lockFile, String(process.pid), { flag: 'wx', mode: 0o600 })
      break
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      if (Date.now() > deadline) reject(`Another dig step holds ${lockFile}. Remove it if no step is running.`)
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)
    }
  }
  try {
    return action()
  } finally {
    fs.rmSync(lockFile, { force: true })
  }
}

function availableModel(state) {
  return state.models.find(model => !state.failedModels.includes(model)) ?? null
}

function openDispatches(state, kind) {
  return state.dispatches.filter(entry => entry.status === 'open' && (!kind || entry.kind === kind))
}

function pendingTopics(state) {
  return state.topics.filter(entry => !entry.findings).map(entry => entry.id)
}

function uncheckedClaims(state) {
  return state.claims.filter(claim => claim.status === 'unchecked')
}

function assignedClaims(state) {
  return new Set(openDispatches(state, 'factcheck').flatMap(entry => entry.claims))
}

function reservedChecks(state) {
  return state.dispatches.filter(entry => entry.kind === 'factcheck' && entry.status !== 'failed').length
}

function budgetSpent(state) {
  return reservedChecks(state) >= MAX_FACT_CHECKS
}

function rewritable(state) {
  if (budgetSpent(state)) return []
  return state.claims.filter(claim => claim.status === 'contradicted' && claim.rewrites === 0)
}

function phase(state) {
  if (!availableModel(state) && !openDispatches(state).length) return 'stopped'
  if (state.stage !== 'factcheck') return state.stage
  if (openDispatches(state, 'factcheck').length) return 'factcheck'
  if (budgetSpent(state)) return 'summarize'
  if (uncheckedClaims(state).length || rewritable(state).length) return 'factcheck'
  return 'summarize'
}

function requirePhase(state, ...allowed) {
  const current = phase(state)
  if (!allowed.includes(current)) reject(`This step is not allowed during ${current}.`)
}

function requireModel(state) {
  const model = availableModel(state)
  if (!model) reject('Every model has failed in this run.')
  return model
}

function status(state) {
  const current = phase(state)
  const result = { phase: current }
  if (current === 'research') {
    const dispatched = new Set(openDispatches(state, 'research').map(entry => entry.topic))
    result.pending = pendingTopics(state).filter(id => !dispatched.has(id))
  }
  if (current === 'factcheck') {
    const assigned = assignedClaims(state)
    result.unchecked = uncheckedClaims(state).filter(claim => !assigned.has(claim.id)).map(claim => claim.id)
    result.rewritable = rewritable(state).map(claim => claim.id)
    result.remainingCalls = MAX_FACT_CHECKS - reservedChecks(state)
  }
  result.open = openDispatches(state).map(entry => entry.id)
  result.model = availableModel(state)
  return result
}

function addDispatch(state, fields) {
  state.dispatchCount += 1
  const entry = { id: `${state.run}-d${state.dispatchCount}`, status: 'open', model: requireModel(state), ...fields }
  state.dispatches.push(entry)
  return entry
}

function findDispatch(state, id, kind) {
  const entry = state.dispatches.find(candidate => candidate.id === id)
  if (!entry || entry.kind !== kind || entry.status !== 'open') reject(`${id} is not an open ${kind} dispatch.`)
  return entry
}

function useModel(state, model) {
  if (!state.modelsUsed.includes(model)) state.modelsUsed.push(model)
}

function start(file) {
  const input = readInput(file)
  const subtopics = list(input.subtopics, 'subtopics', topic)
  if (subtopics.length < 1 || subtopics.length > MAX_SUBTOPICS) reject(`A plan needs 1 to ${MAX_SUBTOPICS} sub-topics.`)
  const state = {
    run: crypto.randomUUID().split('-')[0],
    question: text(input.question, 'question'),
    clarifications: optionalList(input.clarifications, 'clarifications', text),
    outOfScope: optionalList(input.outOfScope, 'outOfScope', text),
    models: MODELS,
    failedModels: [],
    modelsUsed: [],
    stage: 'research',
    topics: subtopics.map((entry, index) => ({ id: `t${index + 1}`, ...entry, findings: null })),
    followUps: 0,
    claims: [],
    dispatches: [],
    dispatchCount: 0
  }
  save(state)
  return status(state)
}

function dispatchResearch(state, id) {
  requirePhase(state, 'research')
  const subtopic = state.topics.find(entry => entry.id === id)
  if (!subtopic || subtopic.findings) reject(`Sub-topic ${id} is not awaiting research.`)
  if (openDispatches(state, 'research').some(entry => entry.topic === id)) reject(`Sub-topic ${id} already has an open dispatch.`)
  const entry = addDispatch(state, { kind: 'research', topic: id })
  save(state)
  return {
    dispatch: entry.id,
    model: entry.model,
    question: state.question,
    clarifications: state.clarifications,
    subtopic: { id: subtopic.id, title: subtopic.title, angle: subtopic.angle },
    otherAngles: state.topics.filter(item => item.id !== id).map(item => item.angle),
    outOfScope: state.outOfScope,
    outputShape: { findings: [{ claim: 'string', source: 'string', confidence: CONFIDENCE.join(' | ') }] },
    budget: 1
  }
}

function dispatchFactCheck(state, max) {
  requirePhase(state, 'factcheck')
  if (budgetSpent(state)) reject('The fact-check budget is spent.')
  let limit = Infinity
  if (max !== undefined) {
    limit = Number(max)
    if (!Number.isInteger(limit) || limit < 1) reject('MAX must be a positive whole number.')
  }
  const assigned = assignedClaims(state)
  const claims = uncheckedClaims(state).filter(claim => !assigned.has(claim.id)).slice(0, limit)
  if (!claims.length) reject('No unassigned claims are awaiting a check.')
  const entry = addDispatch(state, { kind: 'factcheck', claims: claims.map(claim => claim.id) })
  save(state)
  return {
    dispatch: entry.id,
    model: entry.model,
    question: state.question,
    claims: claims.map(({ id, text: claim, source }) => ({ id, text: claim, source })),
    outputShape: { verdicts: [{ claim: 'claim id', verdict: VERDICTS.join(' | '), note: 'optional string' }] },
    remainingCalls: MAX_FACT_CHECKS - reservedChecks(state)
  }
}

function record(state, id, file) {
  const entry = findDispatch(state, id, 'research')
  const input = readInput(file)
  const findings = list(input.findings, 'findings', (item, label) => {
    const value = object(item, label)
    if (!CONFIDENCE.includes(value.confidence)) reject(`${label}.confidence must be one of ${CONFIDENCE.join(', ')}.`)
    return { claim: text(value.claim, `${label}.claim`), source: text(value.source, `${label}.source`), confidence: value.confidence }
  })
  const subtopic = state.topics.find(item => item.id === entry.topic)
  subtopic.findings = findings
  subtopic.model = entry.model
  entry.status = 'done'
  useModel(state, entry.model)
  if (!pendingTopics(state).length) state.stage = 'analyze'
  save(state)
  return status(state)
}

function analyze(state, file) {
  requirePhase(state, 'analyze')
  const input = readInput(file)
  const claims = list(input.claims, 'claims', sourcedClaim)
  const gaps = list(input.gaps, 'gaps', topic)
  if (state.followUps + gaps.length > MAX_FOLLOW_UPS) {
    reject(`Only ${MAX_FOLLOW_UPS - state.followUps} follow-up sub-topics remain in this run.`)
  }
  state.claims = claims.map((claim, index) => ({ id: `c${index + 1}`, ...claim, status: 'unchecked', rewrites: 0, note: null }))
  for (const gap of gaps) {
    state.followUps += 1
    state.topics.push({ id: `f${state.followUps}`, ...gap, findings: null })
  }
  state.stage = gaps.length ? 'research' : 'factcheck'
  save(state)
  return status(state)
}

function verdicts(state, id, file) {
  const entry = findDispatch(state, id, 'factcheck')
  const input = readInput(file)
  const seen = new Set()
  const results = list(input.verdicts, 'verdicts', (item, label) => {
    const value = object(item, label)
    if (!entry.claims.includes(value.claim) || seen.has(value.claim)) reject(`${label}.claim is not awaiting a check in ${id}.`)
    if (!VERDICTS.includes(value.verdict)) reject(`${label}.verdict must be one of ${VERDICTS.join(', ')}.`)
    seen.add(value.claim)
    const note = value.note === undefined ? null : text(value.note, `${label}.note`)
    return { claim: state.claims.find(claim => claim.id === value.claim), verdict: value.verdict, note }
  })
  if (!results.length) reject('A fact-check result needs at least one verdict.')
  for (const { claim, verdict, note } of results) {
    claim.status = verdict
    claim.note = note
    claim.model = entry.model
  }
  entry.status = 'done'
  useModel(state, entry.model)
  save(state)
  return status(state)
}

function failed(state, id, reason) {
  const entry = state.dispatches.find(candidate => candidate.id === id && candidate.status === 'open')
  if (!entry) reject(`${id} is not an open dispatch.`)
  if (!FAILURE_REASONS.includes(reason)) reject(`A failure reason must be one of ${FAILURE_REASONS.join(', ')}.`)
  entry.status = 'failed'
  entry.reason = reason
  if (!state.failedModels.includes(entry.model)) state.failedModels.push(entry.model)
  save(state)
  return status(state)
}

function rewrite(state, id, file) {
  requirePhase(state, 'factcheck')
  const claim = state.claims.find(candidate => candidate.id === id)
  if (!claim || claim.status !== 'contradicted') reject(`Claim ${id} is not contradicted.`)
  if (claim.rewrites > 0) reject(`Claim ${id} was already rewritten once.`)
  if (budgetSpent(state)) reject('No fact-check budget remains to recheck a rewrite.')
  const replacement = sourcedClaim(readInput(file), 'rewrite')
  Object.assign(claim, replacement, { status: 'unchecked', rewrites: 1, note: null })
  save(state)
  return status(state)
}

function summary(state) {
  const current = phase(state)
  const settled = current === 'factcheck' && !uncheckedClaims(state).length && !openDispatches(state).length
  if (current !== 'summarize' && current !== 'stopped' && !settled) reject(`The run cannot be summarized during ${current}.`)
  const open = []
  if (current === 'stopped') {
    for (const entry of state.topics.filter(item => !item.findings)) open.push({ text: entry.title, reason: 'not researched' })
  }
  for (const claim of state.claims) {
    if (claim.status === 'contradicted') open.push({ text: claim.text, reason: 'contradicted' })
    if (claim.status === 'unchecked') open.push({ text: claim.text, reason: 'unchecked' })
  }
  const blockedRewrite = state.claims.some(claim => claim.status === 'contradicted' && claim.rewrites === 0)
  const budgetStop = budgetSpent(state) && (uncheckedClaims(state).length > 0 || blockedRewrite)
  return {
    status: current === 'stopped' ? 'stopped' : budgetStop ? 'budget' : 'complete',
    question: state.question,
    supported: state.claims.filter(claim => claim.status === 'supported').map(claim => claim.text),
    partial: state.claims.filter(claim => claim.status === 'partial').map(claim => ({ text: claim.text, note: claim.note })),
    open,
    modelsUsed: state.modelsUsed
  }
}

function sources(state) {
  return {
    claims: state.claims.map(({ id, text: claim, source, status: verdict }) => ({ id, text: claim, source, status: verdict })),
    findings: state.topics.filter(entry => entry.findings).map(entry => ({ subtopic: entry.id, model: entry.model, findings: entry.findings }))
  }
}

function run(args) {
  const [command, first, second, ...extra] = args
  if (extra.length) reject(USAGE)
  if (command === 'start' && second === undefined) return withLock(() => start(first))
  const readOnly = {
    next: () => first === undefined && status(load()),
    summary: () => first === undefined && summary(load()),
    sources: () => first === undefined && sources(load())
  }
  if (Object.hasOwn(readOnly, command)) return readOnly[command]() || reject(USAGE)
  const mutating = {
    dispatch: () => {
      if (first === 'research' && typeof second === 'string') return dispatchResearch(load(), second)
      if (first === 'factcheck') return dispatchFactCheck(load(), second)
    },
    record: () => typeof second === 'string' && record(load(), first, second),
    verdicts: () => typeof second === 'string' && verdicts(load(), first, second),
    failed: () => typeof second === 'string' && failed(load(), first, second),
    analyze: () => typeof first === 'string' && second === undefined && analyze(load(), first),
    rewrite: () => typeof second === 'string' && rewrite(load(), first, second)
  }
  if (Object.hasOwn(mutating, command)) return withLock(() => mutating[command]() || reject(USAGE))
  reject(USAGE)
}

try {
  console.log(JSON.stringify(run(process.argv.slice(2)), null, 2))
} catch (error) {
  console.error(error instanceof Rejection ? error.message : `dig-state failed: ${error.message}`)
  process.exitCode = 1
}
