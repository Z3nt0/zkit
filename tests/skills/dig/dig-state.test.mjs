import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../../../skills/dig/scripts/dig-state.mjs', import.meta.url))
const MODELS = ['gpt-6.2-sol', 'claude-opus-5-5', 'claude-sonnet-5-5', 'gpt-6.1-terra', 'gpt-6-luna']

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zkit-dig-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const env = { ...process.env, ZKIT_DIG_DIR: path.join(dir, 'state') }
  let inputs = 0
  const input = value => {
    const file = path.join(dir, `input-${++inputs}.json`)
    fs.writeFileSync(file, JSON.stringify(value))
    return file
  }
  const stateBytes = () => {
    const file = path.join(env.ZKIT_DIG_DIR, 'state.json')
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
  }
  const ok = (...args) => {
    const result = spawnSync(process.execPath, [script, ...args], { env, encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout)
  }
  const rejected = (...args) => {
    const before = stateBytes()
    const result = spawnSync(process.execPath, [script, ...args], { env, encoding: 'utf8' })
    assert.notEqual(result.status, 0, `expected rejection of ${args.join(' ')}`)
    assert.equal(stateBytes(), before, 'a rejected step must leave the state unchanged')
    return result.stderr
  }
  return { input, ok, rejected }
}

const plan = (count = 2) => ({
  question: 'Which job queue fits a small Node service?',
  clarifications: ['Must run without Redis'],
  outOfScope: ['Hosted queue services'],
  subtopics: Array.from({ length: count }, (_, i) => ({ title: `topic ${i + 1}`, angle: `angle ${i + 1}` }))
})

const finding = (claim, source = 'https://example.org/doc') => ({ claim, source, confidence: 'high' })

function research(h, topic, claim = `finding for ${topic}`) {
  const { dispatch } = h.ok('dispatch', 'research', topic)
  return h.ok('record', dispatch, h.input({ findings: [finding(claim)] }))
}

function researchAll(h) {
  for (const topic of h.ok('next').pending) research(h, topic)
}

function toFactCheck(h, claims) {
  h.ok('start', h.input(plan()))
  researchAll(h)
  h.ok('analyze', h.input({ claims: claims.map(text => ({ text, source: `https://example.org/${text.length}` })), gaps: [] }))
}

function check(h, verdicts) {
  const { dispatch } = h.ok('dispatch', 'factcheck', String(verdicts.length))
  return h.ok('verdicts', dispatch, h.input({ verdicts }))
}

test('plan accepts 1 to 6 sub-topics and rejects more or fewer', t => {
  const h = setup(t)
  h.rejected('start', h.input(plan(0)))
  h.rejected('start', h.input(plan(7)))
  const started = h.ok('start', h.input(plan(6)))
  assert.equal(started.phase, 'research')
  assert.deepEqual(started.pending, ['t1', 't2', 't3', 't4', 't5', 't6'])
})

test('starting a plan again replaces the earlier run so sub-topics can be refined', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(3)))
  research(h, 't1', 'old')
  const refined = h.ok('start', h.input(plan(2)))
  assert.deepEqual(refined.pending, ['t1', 't2'])
  assert.deepEqual(h.ok('sources').findings, [])
})

test('a research dispatch carries the full brief, its budget, and the assigned model', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(3)))
  const brief = h.ok('dispatch', 'research', 't2')
  assert.equal(typeof brief.dispatch, 'string')
  assert.equal(brief.question, 'Which job queue fits a small Node service?')
  assert.deepEqual(brief.clarifications, ['Must run without Redis'])
  assert.deepEqual(brief.subtopic, { id: 't2', title: 'topic 2', angle: 'angle 2' })
  assert.deepEqual(brief.otherAngles, ['angle 1', 'angle 3'])
  assert.deepEqual(brief.outOfScope, ['Hosted queue services'])
  assert.deepEqual(brief.outputShape, { findings: [{ claim: 'string', source: 'string', confidence: 'high | medium | low' }] })
  assert.equal(brief.budget, 1)
  assert.equal(brief.model, 'gpt-6.2-sol')
})

test('steps out of order are rejected without changing the state', t => {
  const h = setup(t)
  h.rejected('next')
  h.ok('start', h.input(plan(2)))
  h.rejected('analyze', h.input({ claims: [], gaps: [] }))
  h.rejected('dispatch', 'factcheck')
  h.rejected('summary')
  h.rejected('dispatch', 'research', 't9')
  h.rejected('explode')
})

test('a sub-topic has one open dispatch and accepts exactly one result', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const { dispatch } = h.ok('dispatch', 'research', 't1')
  h.rejected('dispatch', 'research', 't1')
  h.ok('record', dispatch, h.input({ findings: [finding('x')] }))
  h.rejected('record', dispatch, h.input({ findings: [finding('again')] }))
  h.rejected('dispatch', 'research', 't1')
})

test('results that do not match the required shape are rejected', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const { dispatch } = h.ok('dispatch', 'research', 't1')
  h.rejected('record', dispatch, h.input({ finding: [] }))
  h.rejected('record', dispatch, h.input({ findings: [{ claim: 'no source', confidence: 'high' }] }))
  h.rejected('record', dispatch, h.input({ findings: [{ claim: 'x', source: 'y', confidence: 'certain' }] }))
  h.rejected('record', 'd9', h.input({ findings: [] }))
  h.rejected('start', path.join(os.tmpdir(), 'zkit-dig-missing-input.json'))
  assert.equal(h.ok('record', dispatch, h.input({ findings: [] })).phase, 'research')
})

test('analyze waits for every sub-topic, then moves to fact-check when there are no gaps', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  research(h, 't1')
  h.rejected('analyze', h.input({ claims: [], gaps: [] }))
  research(h, 't2')
  assert.equal(h.ok('next').phase, 'analyze')
  h.rejected('analyze', h.input({ gaps: [] }))
  const analyzed = h.ok('analyze', h.input({ claims: [{ text: 'claim a', source: 'https://example.org/a' }], gaps: [] }))
  assert.equal(analyzed.phase, 'factcheck')
})

test('the gap loop allows at most 3 follow-ups in a run', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(1)))
  researchAll(h)
  const gap = n => ({ title: `gap ${n}`, angle: `gap angle ${n}` })
  const first = h.ok('analyze', h.input({ claims: [], gaps: [gap(1), gap(2)] }))
  assert.equal(first.phase, 'research')
  assert.deepEqual(first.pending, ['f1', 'f2'])
  researchAll(h)
  h.rejected('analyze', h.input({ claims: [], gaps: [gap(3), gap(4)] }))
  const second = h.ok('analyze', h.input({ claims: [], gaps: [gap(3)] }))
  assert.deepEqual(second.pending, ['f3'])
  researchAll(h)
  h.rejected('analyze', h.input({ claims: [], gaps: [gap(5)] }))
  const done = h.ok('analyze', h.input({ claims: [{ text: 'merged claim', source: 'https://example.org/m' }], gaps: [] }))
  assert.equal(done.phase, 'factcheck')
})

test('a fact-check dispatch lists its claims with sources and reserves one call', t => {
  const h = setup(t)
  toFactCheck(h, ['claim one', 'claim two'])
  const brief = h.ok('dispatch', 'factcheck')
  assert.deepEqual(brief.claims.map(c => c.id), ['c1', 'c2'])
  assert.ok(brief.claims.every(c => c.source.startsWith('https://')))
  assert.equal(brief.remainingCalls, 7)
  assert.equal(brief.model, 'gpt-6.2-sol')
})

test('parallel fact-check dispatches never share claims or exceed 8 calls', t => {
  const h = setup(t)
  toFactCheck(h, Array.from({ length: 10 }, (_, i) => `claim ${i + 1}`))
  const dispatches = Array.from({ length: 8 }, () => h.ok('dispatch', 'factcheck', '1'))
  assert.deepEqual(dispatches.map(d => d.claims[0].id), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'])
  h.rejected('dispatch', 'factcheck', '1')
  for (const d of dispatches) {
    h.rejected('verdicts', d.dispatch, h.input({ verdicts: [{ claim: 'c10', verdict: 'supported' }] }))
    h.ok('verdicts', d.dispatch, h.input({ verdicts: [{ claim: d.claims[0].id, verdict: 'supported' }] }))
  }
  assert.equal(h.ok('next').phase, 'summarize')
  const summary = h.ok('summary')
  assert.equal(summary.status, 'budget')
  assert.equal(summary.supported.length, 8)
  assert.deepEqual(summary.open.map(o => o.reason), ['unchecked', 'unchecked'])
})

test('verdicts must name claims in their dispatch with a known verdict', t => {
  const h = setup(t)
  toFactCheck(h, ['claim one'])
  const { dispatch } = h.ok('dispatch', 'factcheck')
  h.rejected('verdicts', dispatch, h.input({ verdicts: [{ claim: 'c9', verdict: 'supported' }] }))
  h.rejected('verdicts', dispatch, h.input({ verdicts: [{ claim: 'c1', verdict: 'probably' }] }))
  h.rejected('verdicts', dispatch, h.input({ verdict: [] }))
  h.ok('verdicts', dispatch, h.input({ verdicts: [{ claim: 'c1', verdict: 'supported' }] }))
  h.rejected('verdicts', dispatch, h.input({ verdicts: [{ claim: 'c1', verdict: 'partial' }] }))
})

test('a contradicted claim gets one rewrite and is dropped if contradicted again', t => {
  const h = setup(t)
  toFactCheck(h, ['wrong claim'])
  check(h, [{ claim: 'c1', verdict: 'contradicted' }])
  h.ok('rewrite', 'c1', h.input({ text: 'corrected claim', source: 'https://example.org/fixed' }))
  assert.equal(h.ok('next').phase, 'factcheck')
  check(h, [{ claim: 'c1', verdict: 'contradicted' }])
  h.rejected('rewrite', 'c1', h.input({ text: 'third try', source: 'https://example.org/again' }))
  const summary = h.ok('summary')
  assert.equal(summary.status, 'complete')
  assert.deepEqual(summary.supported, [])
  assert.deepEqual(summary.open.map(o => o.reason), ['contradicted'])
})

test('a spent budget that blocks a rewrite is reported as a budget stop', t => {
  const h = setup(t)
  toFactCheck(h, Array.from({ length: 8 }, (_, i) => `claim ${i + 1}`))
  for (let i = 1; i <= 7; i++) check(h, [{ claim: `c${i}`, verdict: 'supported' }])
  check(h, [{ claim: 'c8', verdict: 'contradicted' }])
  h.rejected('rewrite', 'c8', h.input({ text: 'fixed', source: 'https://example.org/x' }))
  assert.equal(h.ok('next').phase, 'summarize')
  assert.equal(h.ok('summary').status, 'budget')
})

test('the summary keeps supported and hedged partial claims and never includes sources', t => {
  const h = setup(t)
  toFactCheck(h, ['solid claim', 'shaky claim', 'false claim'])
  check(h, [
    { claim: 'c1', verdict: 'supported' },
    { claim: 'c2', verdict: 'partial', note: 'only for v2' },
    { claim: 'c3', verdict: 'contradicted' }
  ])
  assert.equal(h.ok('next').phase, 'factcheck')
  const summary = h.ok('summary')
  assert.equal(summary.status, 'complete')
  assert.deepEqual(summary.supported, ['solid claim'])
  assert.deepEqual(summary.partial, [{ text: 'shaky claim', note: 'only for v2' }])
  assert.deepEqual(summary.open, [{ text: 'false claim', reason: 'contradicted' }])
  assert.doesNotMatch(JSON.stringify(summary), /https?:\/\/|source/i)
  const sources = h.ok('sources')
  assert.equal(sources.claims.find(c => c.id === 'c1').source, 'https://example.org/11')
})

test('a failed dispatch needs a reason, moves down the model order, and returns its work', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const first = h.ok('dispatch', 'research', 't1')
  assert.equal(first.model, MODELS[0])
  h.rejected('failed', first.dispatch, 'weak-answer')
  h.ok('failed', first.dispatch, 'limit')
  h.rejected('record', first.dispatch, h.input({ findings: [finding('late')] }))
  const retry = h.ok('dispatch', 'research', 't1')
  assert.equal(retry.model, MODELS[1])
  h.ok('failed', retry.dispatch, 'start')
  assert.equal(h.ok('dispatch', 'research', 't2').model, MODELS[2])
})

test('a task started before its model failed still records under that model', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const a = h.ok('dispatch', 'research', 't1')
  const b = h.ok('dispatch', 'research', 't2')
  h.ok('failed', a.dispatch, 'limit')
  h.ok('record', b.dispatch, h.input({ findings: [finding('valid')] }))
  assert.equal(h.ok('sources').findings.find(f => f.subtopic === 't2').model, MODELS[0])
})

test('fact-check failures release the reserved call', t => {
  const h = setup(t)
  toFactCheck(h, ['claim one'])
  const first = h.ok('dispatch', 'factcheck')
  assert.equal(first.remainingCalls, 7)
  h.ok('failed', first.dispatch, 'disabled')
  const retry = h.ok('dispatch', 'factcheck')
  assert.equal(retry.remainingCalls, 7)
  assert.equal(retry.model, MODELS[1])
})

test('when every model has failed the run stops and reports what is open', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  research(h, 't1', 'kept')
  for (let i = 0; i < MODELS.length; i++) {
    const { dispatch } = h.ok('dispatch', 'research', 't2')
    h.ok('failed', dispatch, 'limit')
  }
  assert.equal(h.ok('next').phase, 'stopped')
  h.rejected('dispatch', 'research', 't2')
  const summary = h.ok('summary')
  assert.equal(summary.status, 'stopped')
  assert.deepEqual(summary.open, [{ text: 'topic 2', reason: 'not researched' }])
})

test('the summary reports which models produced results', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  research(h, 't1', 'a')
  const failing = h.ok('dispatch', 'research', 't2')
  h.ok('failed', failing.dispatch, 'limit')
  research(h, 't2', 'b')
  h.ok('analyze', h.input({ claims: [{ text: 'claim', source: 'https://example.org/c' }], gaps: [] }))
  check(h, [{ claim: 'c1', verdict: 'supported' }])
  assert.deepEqual(h.ok('summary').modelsUsed, ['gpt-6.2-sol', 'claude-opus-5-5'])
})

test('results and failures from a replaced run are rejected by the new run', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const stale = h.ok('dispatch', 'research', 't1')
  h.ok('start', h.input(plan(2)))
  const current = h.ok('dispatch', 'research', 't1')
  assert.notEqual(current.dispatch, stale.dispatch)
  h.rejected('record', stale.dispatch, h.input({ findings: [finding('late')] }))
  h.rejected('failed', stale.dispatch, 'limit')
  h.ok('record', current.dispatch, h.input({ findings: [finding('fresh')] }))
})

test('next lists only work that can be dispatched now and the open dispatches', t => {
  const h = setup(t)
  h.ok('start', h.input(plan(2)))
  const research = h.ok('dispatch', 'research', 't1')
  const during = h.ok('next')
  assert.deepEqual(during.pending, ['t2'])
  assert.deepEqual(during.open, [research.dispatch])
  h.ok('record', research.dispatch, h.input({ findings: [finding('a')] }))
  const second = h.ok('dispatch', 'research', 't2')
  assert.deepEqual(h.ok('next').pending, [])
  h.ok('record', second.dispatch, h.input({ findings: [finding('b')] }))
  h.ok('analyze', h.input({ claims: [{ text: 'one', source: 's1' }, { text: 'two', source: 's2' }], gaps: [] }))
  const check = h.ok('dispatch', 'factcheck', '1')
  const checking = h.ok('next')
  assert.deepEqual(checking.unchecked, ['c2'])
  assert.deepEqual(checking.open, [check.dispatch])
})
