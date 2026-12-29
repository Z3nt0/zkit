import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  buildJudgePrompt,
  buildWorkspace,
  claudeCommand,
  codexCommand,
  judgeCommand,
  makeAssignment,
  parseJudgeReply,
  parseScenarios,
  runnerPrompt,
  summarize,
  unblind,
  userSkillPaths,
} from '../scripts/skill-eval.mjs'

const script = fileURLToPath(new URL('../scripts/skill-eval.mjs', import.meta.url))

const scenarios = `# Demo scenarios

Intro text that is not a case.

## Plain catch-up

Context: Three branches landed.
One draft awaits approval.

Prompt: WHERE ARE WE NOW

Pass: lists the draft approval as the user's decision.
Changes nothing.

## Quoted prompt with skill

Prompt: "$next what's next?"

Pass: gives one action.

## No pass criteria

Prompt: hello

## Two turns

Prompt: draft it. Then later: "Now do the cover note too."

Pass: keeps the voice.

## Labelled prompts

Prompts: Implement the plan. Then: Review it.

Pass: uses the agreed plan.

## Adjacent labels

Context: Shape produced a plan. The user
still needs to choose a migration method.
Prompt: What's next?

Pass: identifies the migration decision.
`

function tempDir(t, prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return dir
}

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' })
}

function sourceRepo(t) {
  const root = tempDir(t, 'zkit-eval-src-')
  const files = {
    'AGENTS.md': '# Rules\n',
    'rules/always/no-comments.md': '# No comments\n',
    'sdlc/README.md': '# Lifecycle\n',
    'skills/demo/SKILL.md': '---\nname: demo\ndescription: Use when demo.\n---\n\nOld body.\n',
    'skills/other/SKILL.md': '---\nname: other\ndescription: Use when other.\n---\n',
  }
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    fs.writeFileSync(path.join(root, name), content)
  }
  git(root, 'init', '-q')
  git(root, 'add', '.')
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', 'commit', '-q', '-m', 'init')
  fs.writeFileSync(path.join(root, 'skills/demo/SKILL.md'),
    '---\nname: demo\ndescription: Use when demo.\n---\n\nNew body.\n')
  return root
}

function tree(root) {
  const out = []
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git') continue
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(file)
      else out.push([path.relative(root, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')])
    }
  }
  walk(root)
  return Object.fromEntries(out.sort())
}

test('scenario parsing returns runnable cases and lists skipped sections', () => {
  const { cases, skipped } = parseScenarios(scenarios)
  assert.deepEqual(cases.map(c => c.title), ['Plain catch-up', 'Quoted prompt with skill', 'Adjacent labels'])
  assert.equal(cases[2].context, 'Shape produced a plan. The user\nstill needs to choose a migration method.')
  assert.equal(cases[2].prompt, 'What\'s next?')
  assert.equal(cases[2].pass, 'identifies the migration decision.')
  assert.deepEqual(cases[0], {
    title: 'Plain catch-up',
    slug: 'plain-catch-up',
    context: 'Three branches landed.\nOne draft awaits approval.',
    prompt: 'WHERE ARE WE NOW',
    pass: 'lists the draft approval as the user\'s decision.\nChanges nothing.',
  })
  assert.equal(cases[1].prompt, '$next what\'s next?')
  assert.deepEqual(skipped, [
    { title: 'No pass criteria', reason: 'missing Prompt or Pass' },
    { title: 'Two turns', reason: 'multi-turn' },
    { title: 'Labelled prompts', reason: 'multi-turn' },
  ])
})

test('runner prompts carry the context and translate skill invocations for Claude Code', () => {
  const item = { context: 'Three branches landed.', prompt: '$next what is next?' }
  assert.equal(runnerPrompt(item, 'claude'),
    'Situation:\nThree branches landed.\n\nUser request:\n/next what is next?')
  assert.equal(runnerPrompt(item, 'codex'),
    'Situation:\nThree branches landed.\n\nUser request:\n$next what is next?')
  assert.equal(runnerPrompt({ context: '', prompt: 'hi' }, 'claude'), 'hi')
})

test('variant workspaces differ only in the skill directory', t => {
  const repo = sourceRepo(t)
  const out = tempDir(t, 'zkit-eval-ws-')
  const candidate = buildWorkspace({ repo, skill: 'demo', variant: 'candidate', ref: 'HEAD', dest: path.join(out, 'c') })
  const baseline = buildWorkspace({ repo, skill: 'demo', variant: 'baseline', ref: 'HEAD', dest: path.join(out, 'b') })
  assert.equal(candidate.hasSkill, true)
  assert.equal(baseline.hasSkill, true)
  const c = tree(candidate.dir)
  const b = tree(baseline.dir)
  const differing = Object.keys({ ...c, ...b }).filter(name => c[name] !== b[name]).sort()
  assert.deepEqual(differing, ['.agents/skills/demo/SKILL.md', '.claude/skills/demo/SKILL.md'])
  assert.match(c['.claude/skills/demo/SKILL.md'], /New body/)
  assert.match(b['.claude/skills/demo/SKILL.md'], /Old body/)
  for (const name of ['AGENTS.md', 'CLAUDE.md', 'rules/always/no-comments.md', '.claude/sdlc/README.md', '.agents/sdlc/README.md']) {
    assert.ok(c[name], name)
  }
  assert.equal(c['.claude/skills/other/SKILL.md'], undefined)
  assert.equal(git(candidate.dir, 'status', '--porcelain'), '')
})

test('a new skill has no baseline skill directory', t => {
  const repo = sourceRepo(t)
  fs.mkdirSync(path.join(repo, 'skills/fresh'), { recursive: true })
  fs.writeFileSync(path.join(repo, 'skills/fresh/SKILL.md'), '---\nname: fresh\ndescription: Use when fresh.\n---\n')
  const out = tempDir(t, 'zkit-eval-ws-')
  const baseline = buildWorkspace({ repo, skill: 'fresh', variant: 'baseline', ref: 'HEAD', dest: path.join(out, 'b') })
  assert.equal(baseline.hasSkill, false)
  assert.equal(fs.existsSync(path.join(baseline.dir, '.claude/skills/fresh')), false)
})

test('a case fixture is copied into each workspace', t => {
  const repo = sourceRepo(t)
  const fixture = path.join(repo, 'tests/skills/demo/fixtures/plain-catch-up')
  fs.mkdirSync(fixture, { recursive: true })
  fs.writeFileSync(path.join(fixture, 'README.md'), '# Invoice tool\n')
  const out = tempDir(t, 'zkit-eval-ws-')
  const ws = buildWorkspace({ repo, skill: 'demo', variant: 'candidate', ref: 'HEAD', dest: path.join(out, 'c'), caseSlug: 'plain-catch-up' })
  assert.equal(fs.readFileSync(path.join(ws.dir, 'README.md'), 'utf8'), '# Invoice tool\n')
})

test('the Claude Code command isolates settings, connectors, and tools', () => {
  const { command, args } = claudeCommand({ model: 'sonnet' })
  assert.equal(command, 'claude')
  assert.ok(args.includes('-p'))
  const value = flag => args[args.indexOf(flag) + 1]
  assert.equal(value('--setting-sources'), 'project')
  assert.ok(args.includes('--strict-mcp-config'))
  assert.ok(args.includes('--no-session-persistence'))
  assert.equal(value('--model'), 'sonnet')
  assert.doesNotMatch(value('--tools'), /WebFetch|WebSearch/)
  assert.match(value('--tools'), /Skill/)
  assert.equal(value('--permission-mode'), 'acceptEdits')
  assert.match(value('--allowedTools'), /Bash\(git \*\)/)
  assert.doesNotMatch(value('--allowedTools'), /Bash(?!\()/)
})

test('the Codex command disables every user skill by path and never by name', () => {
  const paths = ['C:/Users/u/.agents/skills/next/SKILL.md', 'C:/Users/u/.codex/skills/taste/SKILL.md']
  const { command, args } = codexCommand({ model: 'gpt-6.2-sol', userSkills: paths, platform: 'win32' })
  assert.equal(command, 'codex')
  assert.equal(args[0], 'exec')
  for (const required of ['--ignore-user-config', '--ephemeral', '--skip-git-repo-check']) assert.ok(args.includes(required), required)
  assert.equal(args[args.indexOf('-s') + 1], 'workspace-write')
  const configs = args.flatMap((arg, i) => arg === '-c' ? [args[i + 1]] : [])
  assert.ok(configs.includes('approval_policy=never'))
  assert.ok(configs.includes('windows.sandbox=elevated'))
  const skills = configs.find(c => c.startsWith('skills.config='))
  for (const p of paths) assert.ok(skills.includes(`{path="${p}",enabled=false}`), p)
  assert.doesNotMatch(skills, /name=/)
  assert.ok(args.includes('apps') && args.includes('plugins'))
  assert.equal(args.at(-1), '-')
  const linux = codexCommand({ model: 'm', userSkills: [], platform: 'linux' }).args
  assert.equal(linux.flatMap((arg, i) => arg === '-c' ? [linux[i + 1]] : []).some(c => c.startsWith('windows.')), false)
})

test('user skill paths cover both user roots', t => {
  const home = tempDir(t, 'zkit-eval-home-')
  for (const dir of ['.agents/skills/next', '.codex/skills/taste', '.agents/skills/empty']) {
    fs.mkdirSync(path.join(home, dir), { recursive: true })
  }
  fs.writeFileSync(path.join(home, '.agents/skills/next/SKILL.md'), '')
  fs.writeFileSync(path.join(home, '.codex/skills/taste/SKILL.md'), '')
  const found = userSkillPaths(home, path.join(home, '.codex'))
  assert.deepEqual(found, [
    `${home}/.agents/skills/next/SKILL.md`.split(path.sep).join('/'),
    `${home}/.codex/skills/taste/SKILL.md`.split(path.sep).join('/'),
  ])
})

test('the judge is the other vendor and runs without tools', () => {
  const claudeJudge = judgeCommand({ runner: 'codex', model: 'opus' })
  assert.equal(claudeJudge.command, 'claude')
  const value = flag => claudeJudge.args[claudeJudge.args.indexOf(flag) + 1]
  assert.equal(value('--tools'), '')
  assert.ok(claudeJudge.args.includes('--strict-mcp-config'))
  const codexJudge = judgeCommand({ runner: 'claude', model: 'gpt-6.2-sol', outputFile: 'last.txt' })
  assert.equal(codexJudge.command, 'codex')
  assert.equal(codexJudge.args[codexJudge.args.indexOf('-s') + 1], 'read-only')
  assert.equal(codexJudge.args[codexJudge.args.indexOf('-o') + 1], 'last.txt')
})

test('judge prompts stay blind and unblinding maps labels back', () => {
  const outputs = { baseline: 'OUTPUT-ONE', candidate: 'OUTPUT-TWO' }
  for (const random of [() => 0.1, () => 0.9]) {
    const assignment = makeAssignment(random)
    const prompt = buildJudgePrompt({ context: 'ctx', prompt: 'p', pass: 'criteria' }, assignment, outputs)
    assert.doesNotMatch(prompt, /baseline|candidate/i)
    assert.ok(prompt.indexOf(outputs[assignment.A]) < prompt.indexOf(outputs[assignment.B]))
    const reply = parseJudgeReply('Here you go:\n```json\n{"A":{"pass":true,"reason":"a"},"B":{"pass":false,"reason":"b"},"preferred":"A","reason":"r"}\n```')
    const result = unblind(reply, assignment)
    assert.equal(result[assignment.A].pass, true)
    assert.equal(result[assignment.B].pass, false)
    assert.equal(result.preferred, assignment.A)
  }
  assert.equal(unblind({ A: { pass: true }, B: { pass: true }, preferred: 'tie' }, makeAssignment(() => 0.1)).preferred, 'tie')
  assert.throws(() => parseJudgeReply('no json here'))
})

test('the verdict drops regressions, ships improvements, and never counts errors as passes', () => {
  const run = (baseline, candidate, preferred = 'tie') => ({ baseline: { pass: baseline }, candidate: { pass: candidate }, preferred })
  const error = { error: 'timeout' }
  assert.equal(summarize([{ title: 'a', runs: [run(true, false)] }]).verdict, 'drop')
  assert.equal(summarize([{ title: 'a', runs: [run(false, true)] }]).verdict, 'ship')
  assert.equal(summarize([{ title: 'a', runs: [run(true, true, 'candidate')] }]).verdict, 'ship')
  assert.equal(summarize([{ title: 'a', runs: [run(true, true, 'baseline')] }]).verdict, 'no lift')
  assert.equal(summarize([{ title: 'a', runs: [run(true, true)] }, { title: 'b', runs: [run(false, false)] }]).verdict, 'no lift')
  const majority = summarize([{ title: 'a', runs: [run(true, true), run(true, false), run(true, false)] }])
  assert.equal(majority.cases[0].candidate, false)
  assert.equal(majority.verdict, 'drop')
  const errored = summarize([{ title: 'a', runs: [run(false, false), error, error] }])
  assert.equal(errored.cases[0].candidate, false)
  assert.equal(errored.errors, 2)
})

test('dry run builds workspaces and prints commands without starting a provider', t => {
  const repo = sourceRepo(t)
  fs.mkdirSync(path.join(repo, 'tests/skills/demo'), { recursive: true })
  fs.writeFileSync(path.join(repo, 'tests/skills/demo/scenarios.md'), scenarios)
  const out = tempDir(t, 'zkit-eval-out-')
  const bin = tempDir(t, 'zkit-eval-bin-')
  const marker = path.join(bin, 'called')
  for (const name of ['claude', 'codex']) {
    const file = path.join(bin, process.platform === 'win32' ? `${name}.cmd` : name)
    fs.writeFileSync(file, process.platform === 'win32' ? `@echo called> "${marker}"\r\n` : `#!/bin/sh\necho called > "${marker}"\n`, { mode: 0o755 })
  }
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, ZKIT_EVAL_REPO: repo }
  const result = spawnSync(process.execPath, [script, 'demo', '--dry-run', '--out', out], { env, encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(fs.existsSync(marker), false)
  assert.match(result.stdout, /claude .*--setting-sources project/)
  assert.match(result.stdout, /codex exec/)
  const workspaces = fs.readdirSync(path.join(out, 'workspaces'))
  assert.equal(workspaces.length, 6)
})
