import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../../../', import.meta.url))
const installer = path.join(source, 'install.mjs')
const read = file => fs.readFileSync(file, 'utf8')

function install(taskHome, args = []) {
  const env = { ...process.env, HOME: taskHome, USERPROFILE: taskHome }
  delete env.CLAUDE_CONFIG_DIR
  return execFileSync(process.execPath, [installer, '--source', source, '--copy-skills', ...args], {
    env,
    encoding: 'utf8',
  })
}

function verifySkill(taskHome) {
  for (const client of ['.claude', '.agents']) {
    const installed = path.join(taskHome, client, 'skills/overdrive')
    assert.ok(fs.existsSync(path.join(installed, 'SKILL.md')), `${client} receives Overdrive`)
    assert.equal(read(path.join(installed, 'SKILL.md')), read(path.join(source, 'skills/overdrive/SKILL.md')))
    const policy = read(path.join(installed, 'agents/openai.yaml'))
    assert.equal(policy, read(path.join(source, 'skills/overdrive/agents/openai.yaml')))
    assert.match(policy, /^policy:\r?\n  allow_implicit_invocation: false\s*$/m,
      'AC1: installed Codex policy disables implicit selection')
  }
}

test('AC8: full installation distributes Overdrive, its explicit invocation policy, and ambition rule', t => {
  const taskHome = fs.mkdtempSync(path.join(os.tmpdir(), 'overdrive-install-'))
  t.after(() => fs.rmSync(taskHome, { recursive: true, force: true }))
  install(taskHome)
  verifySkill(taskHome)
  assert.equal(read(path.join(taskHome, '.claude/rules/always/ambition.md')),
    read(path.join(source, 'rules/always/ambition.md')))
  assert.doesNotThrow(() => install(taskHome, ['--check']), 'second installation has no drift')
})

test('AC8: skills-only installation preserves personal instructions and rules while installing Overdrive policy', t => {
  const taskHome = fs.mkdtempSync(path.join(os.tmpdir(), 'overdrive-skills-only-'))
  t.after(() => fs.rmSync(taskHome, { recursive: true, force: true }))
  const personalRule = path.join(taskHome, '.claude/rules/always/ambition.md')
  const personalInstructions = path.join(taskHome, '.claude/CLAUDE.md')
  fs.mkdirSync(path.dirname(personalRule), { recursive: true })
  fs.writeFileSync(personalRule, 'Personal ambition guidance\n')
  fs.writeFileSync(personalInstructions, 'Personal instructions\n')
  install(taskHome, ['--skills-only'])
  verifySkill(taskHome)
  assert.equal(read(personalRule), 'Personal ambition guidance\n')
  assert.equal(read(personalInstructions), 'Personal instructions\n')
  assert.doesNotThrow(() => install(taskHome, ['--skills-only', '--check']))
})
