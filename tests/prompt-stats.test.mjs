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
    fs.rmSync(path.join(dir, 'events.jsonl'), { force: true })
    fs.rmdirSync(dir)
  })
  const run = (command, input) => spawnSync(process.execPath, [script, command], {
    env: { ...process.env, Z_AGENTIC_PROMPT_STATS_DIR: dir },
    encoding: 'utf8',
    input,
  })
  const capture = (prompt, turnId) => run('capture', JSON.stringify({
    hook_event_name: 'UserPromptSubmit',
    session_id: 'fixture-session',
    turn_id: turnId,
    cwd: '/private/fixture-path',
    prompt,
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
