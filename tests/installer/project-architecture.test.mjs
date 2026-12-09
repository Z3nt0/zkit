import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../../', import.meta.url))
const installer = path.join(source, 'install.mjs')
const legacyRule = 'rules/arch/clean-cqrs.md'
const retiredRule = 'retired-rules/arch/clean-cqrs.md'
const optionalGuide = 'skills/forge/references/clean-cqrs.md'
const read = file => fs.readFileSync(file, 'utf8')

function workspace(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'project-architecture-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  return root
}

function write(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, contents)
}

function run(taskHome, args = [], options = {}) {
  const env = { ...process.env, HOME: taskHome, USERPROFILE: taskHome }
  delete env.CLAUDE_CONFIG_DIR
  try {
    return {
      code: 0,
      stdout: execFileSync(process.execPath, [installer, '--source', options.source ?? source, '--copy-skills', ...args], {
        env: { ...env, ...options.env },
        encoding: 'utf8',
      }),
    }
  } catch (error) {
    return { code: error.status ?? 1, stdout: `${error.stdout ?? ''}${error.stderr ?? ''}` }
  }
}

test('Architecture AC4: fresh installs deliver the optional guide without an active CQRS rule', t => {
  const taskHome = workspace(t)
  assert.equal(run(taskHome).code, 0)
  assert.equal(fs.existsSync(path.join(taskHome, '.claude', legacyRule)), false)
  for (const client of ['.claude', '.agents']) {
    assert.equal(read(path.join(taskHome, client, optionalGuide)), read(path.join(source, optionalGuide)))
  }
  assert.equal(fs.existsSync(path.join(taskHome, '.claude/retired-rules')), false)
})

test('Architecture AC5: retirement preserves customized bytes and unrelated rules, then converges', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  const archived = path.join(taskHome, '.claude', retiredRule)
  const custom = Buffer.from('# Custom CQRS\r\n\r\nKeep this project-specific exception.\r\n')
  const unrelated = path.join(taskHome, '.claude/rules/personal.md')
  write(active, custom)
  write(unrelated, 'Personal rules\n')
  assert.equal(run(taskHome).code, 0)
  assert.equal(fs.existsSync(active), false)
  assert.deepEqual(fs.readFileSync(archived), custom)
  assert.equal(read(unrelated), 'Personal rules\n')
  assert.equal(run(taskHome).code, 0)
  assert.deepEqual(fs.readdirSync(path.dirname(archived)), ['clean-cqrs.md'])
  assert.equal(run(taskHome, ['--check']).code, 0)
})

test('Architecture AC5: existing archives are preserved when retiring another rule', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  const archived = path.join(taskHome, '.claude', retiredRule)
  write(active, 'Current custom rule\n')
  write(archived, 'Older archived rule\n')
  assert.equal(run(taskHome).code, 0)
  assert.equal(read(archived), 'Older archived rule\n')
  assert.equal(read(`${archived}.1`), 'Current custom rule\n')
  assert.equal(fs.existsSync(active), false)
})

test('Architecture AC6: check mode reports retirement without modifying the active rule or creating an archive', t => {
  const taskHome = workspace(t)
  assert.equal(run(taskHome).code, 0)
  const active = path.join(taskHome, '.claude', legacyRule)
  write(active, 'Pending retirement\n')
  const result = run(taskHome, ['--check'])
  assert.equal(result.code, 1)
  assert.match(result.stdout, /STALE\s+rules\/arch\/clean-cqrs\.md/)
  assert.equal(read(active), 'Pending retirement\n')
  assert.equal(fs.existsSync(path.join(taskHome, '.claude/retired-rules')), false)
})

test('Architecture AC6: skills-only mode delivers references while preserving active rules', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  write(active, 'Keep until a full install\n')
  assert.equal(run(taskHome, ['--skills-only']).code, 0)
  assert.equal(read(active), 'Keep until a full install\n')
  assert.equal(fs.existsSync(path.join(taskHome, '.claude/retired-rules')), false)
  assert.ok(fs.existsSync(path.join(taskHome, '.agents', optionalGuide)))
})

test('Architecture AC6: retirement follows CLAUDE_CONFIG_DIR', t => {
  const taskHome = workspace(t)
  const claudeDir = path.join(workspace(t), 'custom-claude')
  const active = path.join(claudeDir, legacyRule)
  write(active, 'Custom directory rule\n')
  const env = { CLAUDE_CONFIG_DIR: claudeDir }
  assert.equal(run(taskHome, [], { env }).code, 0)
  assert.equal(read(path.join(claudeDir, retiredRule)), 'Custom directory rule\n')
  assert.equal(fs.existsSync(active), false)
  assert.equal(fs.existsSync(path.join(taskHome, '.claude')), false)
  assert.equal(run(taskHome, ['--check'], { env }).code, 0)
})

test('Architecture AC6: a symlink rule is a conflict and its target stays untouched', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  const target = path.join(taskHome, 'personal-cqrs.md')
  write(target, 'Shared personal guide\n')
  fs.mkdirSync(path.dirname(active), { recursive: true })
  fs.symlinkSync(target, active, 'file')
  const result = run(taskHome)
  assert.equal(result.code, 1)
  assert.match(result.stdout, /CONFLICT\s+rules\/arch\/clean-cqrs\.md/)
  assert.equal(fs.lstatSync(active).isSymbolicLink(), true)
  assert.equal(read(target), 'Shared personal guide\n')
  assert.equal(fs.existsSync(path.join(taskHome, '.claude/retired-rules')), false)
})

test('Architecture AC6: an archive failure preserves the active rule', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  write(active, 'Preserve on failure\n')
  write(path.join(taskHome, '.claude/retired-rules'), 'Not a directory\n')
  const result = run(taskHome)
  assert.equal(result.code, 1)
  assert.equal(read(active), 'Preserve on failure\n')
  assert.match(result.stdout, /FAILED\s+rules\/arch\/clean-cqrs\.md/)
})

for (const redirected of ['rules/arch', 'retired-rules']) {
  test(`Architecture AC6: a symlink ${redirected} directory is preserved as a conflict`, t => {
    const taskHome = workspace(t)
    const target = workspace(t)
    const active = path.join(taskHome, '.claude', legacyRule)
    const redirectedPath = path.join(taskHome, '.claude', redirected)
    fs.mkdirSync(path.dirname(redirectedPath), { recursive: true })
    fs.symlinkSync(target, redirectedPath, 'junction')
    write(active, 'Preserve through a redirected directory\n')
    const result = run(taskHome)
    assert.equal(result.code, 1)
    assert.match(result.stdout, /CONFLICT\s+rules\/arch\/clean-cqrs\.md/)
    assert.equal(read(active), 'Preserve through a redirected directory\n')
    assert.equal(fs.lstatSync(redirectedPath).isSymbolicLink(), true)
    assert.equal(fs.existsSync(path.join(taskHome, '.claude', retiredRule)), false)
  })
}

test('Architecture AC6: a directory at the legacy rule path stays untouched', t => {
  const taskHome = workspace(t)
  const active = path.join(taskHome, '.claude', legacyRule)
  write(path.join(active, 'personal.md'), 'Personal content\n')
  const result = run(taskHome)
  assert.equal(result.code, 1)
  assert.match(result.stdout, /CONFLICT\s+rules\/arch\/clean-cqrs\.md/)
  assert.equal(read(path.join(active, 'personal.md')), 'Personal content\n')
})

test('Architecture AC5: a source that still ships the CQRS rule retains its installation behavior', t => {
  const taskHome = workspace(t)
  const oldSource = workspace(t)
  fs.cpSync(path.join(source, 'tests/installer/fixture'), oldSource, { recursive: true })
  write(path.join(oldSource, legacyRule), 'Legacy source rule\n')
  write(path.join(oldSource, optionalGuide), 'An optional guide\n')
  assert.equal(run(taskHome, [], { source: oldSource }).code, 0)
  assert.equal(read(path.join(taskHome, '.claude', legacyRule)), 'Legacy source rule\n')
  assert.equal(fs.existsSync(path.join(taskHome, '.claude/retired-rules')), false)
})
