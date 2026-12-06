import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../prompt-stats.mjs', import.meta.url))

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'z-agentic-prompt-test-'))
  t.after(() => {
    for (const file of ['events.jsonl', 'workflow-bank.enabled', 'transcript.jsonl']) {
      fs.rmSync(path.join(dir, file), { force: true })
    }
    fs.rmdirSync(dir)
  })
  const run = (command, input, ...args) => spawnSync(process.execPath, [script, command, ...args], {
    env: { ...process.env, Z_AGENTIC_PROMPT_STATS_DIR: dir },
    encoding: 'utf8',
    input,
  })
  const capture = (prompt, turnId, transcriptPath) => run('capture', JSON.stringify({
    hook_event_name: 'UserPromptSubmit',
    session_id: 'fixture-session',
    turn_id: turnId,
    cwd: '/private/fixture-path',
    prompt,
    transcript_path: transcriptPath,
  }))
  const report = () => {
    const result = run('report')
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout)
  }
  return { capture, dir, report, run }
}

test('stores known labels and counts a repeated turn once', t => {
  const { capture, dir, report } = setup(t)
  for (let i = 0; i < 2; i++) {
    const result = capture('What’s next on private-fixture-feature?', 'fixture-turn')
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, '')
  }
  const raw = fs.readFileSync(path.join(dir, 'events.jsonl'), 'utf8')
  assert.doesNotMatch(raw, /private-fixture-feature|fixture-session|fixture-turn|fixture-path/)
  const stats = report()
  assert.equal(stats.turns, 1)
  assert.equal(stats.cues["what's next"], 1)
  assert.equal(stats.candidateSkills.next, 1)
})

test('recognizes Mirror cues and explicit Mirror commands', t => {
  const { capture, report } = setup(t)
  assert.equal(capture('Copy the orders page UI to the invoices page.', 'copy').status, 0)
  assert.equal(capture('Paste this layout to another page', 'paste').status, 0)
  assert.equal(capture('Migrate the cards to Tailwind without changing how it looks', 'preserve').status, 0)
  assert.equal(capture('$mirror Port the empty state', 'explicit').status, 0)
  assert.equal(capture('Copy the config file to the server', 'unrelated').status, 0)
  const stats = report()
  assert.equal(stats.cues['copy UI to another page'], 2)
  assert.equal(stats.cues['without changing how it looks'], 1)
  assert.equal(stats.candidateSkills.mirror, 3)
  assert.equal(stats.explicitMentions.mirror, 1)
  assert.equal(stats.unmatched, 1)
})

test('recognizes Craft cues and explicit Craft commands', t => {
  const { capture, report } = setup(t)
  assert.equal(capture('Unslop the pricing page', 'unslop').status, 0)
  assert.equal(capture('This UI looks too AI generated, fix it', 'ai-look').status, 0)
  assert.equal(capture('Make the dashboard look less like AI made it', 'less-ai').status, 0)
  assert.equal(capture('Build a sales dashboard for store managers', 'dashboard').status, 0)
  assert.equal(capture('Build sales dashboards for every region', 'dashboards').status, 0)
  assert.equal(capture('$craft Add a notifications section', 'explicit').status, 0)
  assert.equal(capture('Build the release pipeline', 'unrelated').status, 0)
  const stats = report()
  assert.equal(stats.cues['unslop the UI'], 1)
  assert.equal(stats.cues['looks AI generated'], 2)
  assert.equal(stats.cues['build a dashboard'], 2)
  assert.equal(stats.candidateSkills.craft, 5)
  assert.equal(stats.explicitMentions.craft, 1)
  assert.equal(stats.unmatched, 1)
})

test('does not count non-UI dashboard, build, or writing prompts as Craft', t => {
  const { capture, report } = setup(t)
  const prompts = [
    'Make sure the dashboard tests pass',
    'The build fails in the dashboard package',
    'npm run build in apps/dashboard is broken',
    'Make the dashboard endpoint return 404 for other tenants',
    'Design the dashboard API schema',
    'Create a Grafana dashboard for the API latency',
    'This commit message looks AI-generated, rewrite it',
    'The PR description feels like AI wrote it',
    'the README feels AI generated',
    'This error message looks too generic',
    'This helper looks generic enough to extract',
    'Build a dashboard reporting API',
    'The dashboard email looks AI-generated',
  ]
  prompts.forEach((prompt, index) => assert.equal(capture(prompt, `negative-${index}`).status, 0))
  const stats = report()
  assert.equal(stats.candidateSkills.craft, undefined)
  assert.equal(stats.unmatched, prompts.length)
})

test('recognizes Challenge commands and independent-review cues without replacing ordinary PR review', t => {
  const { capture, report } = setup(t)
  assert.equal(capture('$challenge https://bitbucket.org/example/product/pull-requests/12', 'codex').status, 0)
  assert.equal(capture('/challenge https://github.com/example/product/pull/12', 'claude').status, 0)
  assert.equal(capture('Run a multi-model review of this PR', 'models').status, 0)
  assert.equal(capture('Give this change an adversarial review', 'adversarial').status, 0)
  assert.equal(capture('Review this PR', 'ordinary').status, 0)
  assert.equal(capture('Challenge our pricing assumptions', 'unrelated').status, 0)
  const stats = report()
  assert.equal(stats.explicitMentions.challenge, 2)
  assert.equal(stats.candidateSkills.challenge, 2)
  assert.equal(stats.candidateSkills.inspect, 1)
  assert.equal(stats.unmatched, 1)
})

test('distinguishes explicit mentions from cues and skips code or pasted cues', t => {
  const { capture, report } = setup(t)
  assert.equal(capture('$shape Clarify the change', 'first').status, 0)
  assert.equal(capture(['See the excerpt', '~~~', "what's next", '~~~', '<pasted_content id="a">', 'review this diff', '</pasted_content>'].join('\n'), 'second').status, 0)
  const stats = report()
  assert.equal(stats.turns, 2)
  assert.equal(stats.explicitMentions.shape, 1)
  assert.equal(stats.unmatched, 1)
  assert.deepEqual(stats.cues, {})
})

test('ignores malformed input and other lifecycle events', t => {
  const { run, report } = setup(t)
  assert.equal(run('capture', '{broken').status, 0)
  assert.equal(run('capture', JSON.stringify({
    hook_event_name: 'Stop',
    prompt: "let's plan",
  })).status, 0)
  assert.equal(report().turns, 0)
})

test('reports available records when a line is damaged', t => {
  const { capture, dir, report } = setup(t)
  assert.equal(capture("Let's plan the export change", 'first').status, 0)
  fs.appendFileSync(path.join(dir, 'events.jsonl'), '{unreadable\n')
  const stats = report()
  assert.equal(stats.turns, 1)
  assert.equal(stats.candidateSkills.shape, 1)
})

test('counts separate Claude prompt submissions without a turn ID', t => {
  const { run, report } = setup(t)
  const event = {
    hook_event_name: 'UserPromptSubmit',
    session_id: 'fixture-claude-session',
    prompt: '/shape Clarify this feature',
  }
  for (let i = 0; i < 2; i++) {
    const result = run('capture', JSON.stringify(event))
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, '')
  }
  const stats = report()
  assert.equal(stats.turns, 2)
  assert.equal(stats.explicitMentions.shape, 2)
})

test('counts Skill Maker commands and discovery requests without retaining examples', t => {
  const { capture, dir, report } = setup(t)
  assert.equal(capture('$skill-maker Use this conversation', 'codex-maker').status, 0)
  assert.equal(capture('/skill-maker Use the attached transcript', 'claude-maker').status, 0)
  assert.equal(capture('Make a skill from these prompts about private-fixture-work', 'make').status, 0)
  assert.equal(capture('Tell me how to make a skill in this game', 'unrelated').status, 0)

  const stats = report()
  assert.equal(stats.explicitMentions['skill-maker'], 2)
  assert.equal(stats.candidateSkills['skill-maker'], 1)
  assert.equal(stats.unmatched, 1)
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'events.jsonl'), 'utf8'), /private-fixture-work/)
})

test('counts requests for which repeated tasks should become skills', t => {
  const { capture, report } = setup(t)
  assert.equal(capture('Based on my recent sessions, what tasks am I doing repeatedly that should be skills instead of one-off prompts?', 'recent').status, 0)
  assert.equal(capture('Which of these could become a reusable skill?', 'become').status, 0)
  assert.equal(capture('That bug should be fixed before the skills page ships', 'unrelated').status, 0)

  const stats = report()
  assert.equal(stats.cues['what should be skills'], 2)
  assert.equal(stats.candidateSkills['skill-maker'], 2)
  assert.equal(stats.unmatched, 1)
})

test('workflow bank bookmarks only opted-in events with an eligible source', t => {
  const { capture, dir, report, run } = setup(t)
  const source = path.join(dir, 'transcript.jsonl')
  capture('An older prompt', 'before', source)
  assert.equal(run('bank', undefined, 'on').status, 0)
  capture('Paki-check the invoice first', 'during', source)
  capture('Paki-check the invoice first', 'during', source)
  capture('No transcript', 'missing')
  capture('Remote transcript', 'remote', '//remote/transcript.jsonl')
  assert.equal(run('bank', undefined, 'off').status, 0)
  capture('A later prompt', 'after', source)

  const result = run('bank')
  assert.equal(result.status, 0, result.stderr)
  const bank = JSON.parse(result.stdout)
  assert.equal(bank.enabled, false)
  assert.equal(bank.withoutBookmark, 4)
  assert.deepEqual(bank.sources, [{ path: source, bookmarks: 1 }])
  assert.equal(report().turns, 5)
  const raw = fs.readFileSync(path.join(dir, 'events.jsonl'), 'utf8')
  assert.doesNotMatch(raw, /older prompt|Paki-check|No transcript|later prompt|\/\/remote/)
})

test('workflow bank finds selected user messages and omits their text', t => {
  const { capture, dir, run } = setup(t)
  assert.equal(run('bank', undefined, 'on').status, 0)
  const source = path.join(dir, 'transcript.jsonl')
  const prompt = 'Paki-check the invoice first'
  capture(prompt, 'codex', source)
  capture('Another wording', undefined, source)
  capture('Message absent from transcript', 'missing', source)
  fs.writeFileSync(source, [
    '{damaged',
    JSON.stringify({ type: 'event_msg', payload: { type: 'item_completed', item: { type: 'UserMessage', content: [{ type: 'text', text: prompt }] } } }),
    JSON.stringify({ type: 'response_item', payload: { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: prompt }] } }),
    JSON.stringify({ type: 'user', message: { role: 'user', content: 'Another wording' } }),
    JSON.stringify({ type: 'user', isMeta: true, message: { role: 'user', content: prompt } }),
    JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'text', text: prompt }] } }),
  ].join('\n'))

  const result = run('bank', undefined, source)
  assert.equal(result.status, 0, result.stderr)
  const evidence = JSON.parse(result.stdout)
  assert.deepEqual(evidence, { path: source, promptLines: [2, 4, 6], unresolved: 1 })
  assert.doesNotMatch(result.stdout, /Paki-check|Another wording|absent from transcript/)

  fs.rmSync(source)
  const missing = run('bank', undefined, source)
  assert.equal(missing.status, 0, missing.stderr)
  assert.deepEqual(JSON.parse(missing.stdout), { path: source, promptLines: [], unresolved: 3, unavailable: true })
})

test('workflow bank can use a selected transcript before any bookmarks exist', t => {
  const { dir, run } = setup(t)
  const source = path.join(dir, 'transcript.jsonl')
  fs.writeFileSync(source, [
    JSON.stringify({ type: 'user', message: { role: 'user', content: 'Original local message' } }),
    JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'Tool output' }] } }),
    JSON.stringify({ type: 'event_msg', payload: { type: 'user_message', message: 'Older Codex user event' } }),
    JSON.stringify({ type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'Injected user context' }] } }),
  ].join('\n'))

  const result = run('bank', undefined, source)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(JSON.parse(result.stdout), { path: source, promptLines: [1, 3], unresolved: 0, mode: 'selected-transcript' })
  assert.doesNotMatch(result.stdout, /Original local message|Tool output/)
  assert.equal(fs.existsSync(path.join(dir, 'events.jsonl')), false)
})
