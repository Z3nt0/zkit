// Acceptance tests for install.mjs. Criterion numbers refer to
// docs/specs/2026-09-06-portable-installer-design.md.
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.resolve(here, 'fixture')
const INSTALLER = path.resolve(here, '..', '..', 'install.mjs')
const architectureFixture = path.join(SRC, 'rules/always/architecture.md')
const originalArchitecture = fs.readFileSync(architectureFixture)

after(() => {
  assert.deepEqual(fs.readFileSync(architectureFixture), originalArchitecture,
    'installer acceptance tests must preserve the checked-in fixture bytes')
})

function freshHome() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'aihome-'))
  return home
}
function homeEnv(home, extra = {}) {
  const env = { ...process.env, HOME: home, USERPROFILE: home }
  delete env.CLAUDE_CONFIG_DIR
  return { ...env, ...extra }
}
function run(home, args = [], opts = {}) {
  try {
    const stdout = execFileSync(process.execPath, [INSTALLER, '--source', opts.source ?? SRC, ...args], {
      env: homeEnv(home, opts.env),
      encoding: 'utf8',
    })
    return { code: 0, stdout }
  } catch (e) {
    if (opts.allowFail) return { code: e.status ?? 1, stdout: (e.stdout || '') + (e.stderr || '') }
    throw e
  }
}
const exists = p => fs.existsSync(p)
const isLink = p => { try { return fs.lstatSync(p).isSymbolicLink() } catch { return false } }
const read = p => fs.readFileSync(p, 'utf8')

test('AC1: bare machine gets instructions, rules, and skill links', () => {
  const home = freshHome()
  run(home)
  assert.ok(exists(path.join(home, '.claude/CLAUDE.md')), 'claude core')
  assert.ok(exists(path.join(home, '.codex/AGENTS.md')), 'codex core')
  assert.ok(exists(path.join(home, '.claude/rules/lang/csharp.md')), 'rules')
  assert.ok(exists(path.join(home, '.claude/skills/demoskill')), 'claude skill')
  assert.ok(exists(path.join(home, '.agents/skills/demoskill')), 'codex skill')
})

test('AC2: CLAUDE.md is a regular file, and replaces an existing symlink', () => {
  const home = freshHome()
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true })
  fs.symlinkSync(path.join(SRC, 'AGENTS.md'), path.join(home, '.claude/CLAUDE.md'))
  run(home)
  const p = path.join(home, '.claude/CLAUDE.md')
  assert.equal(isLink(p), false, 'must not remain a symlink')
  assert.ok(fs.lstatSync(p).isFile())
})

test('AC3: rule directory structure is reproduced', () => {
  const home = freshHome()
  run(home)
  assert.equal(read(path.join(home, '.claude/rules/lang/csharp.md')),
               read(path.join(SRC, 'rules/lang/csharp.md')))
})

test('AC4: skills are symlinks to the canonical directory', () => {
  const home = freshHome()
  run(home)
  for (const p of ['.claude/skills/demoskill', '.agents/skills/demoskill']) {
    const full = path.join(home, p)
    assert.ok(isLink(full), `${p} must be a symlink`)
    assert.equal(fs.realpathSync(full), fs.realpathSync(path.join(SRC, 'skills/demoskill')))
  }
})

test('AC6: never creates ~/AGENTS.md', () => {
  const home = freshHome()
  run(home)
  assert.equal(exists(path.join(home, 'AGENTS.md')), false)
})

test('AC7: second run writes nothing and reports current', () => {
  const home = freshHome()
  run(home)
  const out = run(home).stdout
  assert.equal(/\bwrote\b/.test(out), false, 'no writes expected on second run')
  assert.ok(/current/.test(out))
})

test('AC8: editing one source file rewrites exactly that file', () => {
  const home = freshHome()
  const source = freshHome()
  fs.cpSync(SRC, source, { recursive: true })
  run(home, ['--link-skills'], { source })
  const target = path.join(home, '.claude/rules/always/architecture.md')
  const before = fs.statSync(path.join(home, '.claude/rules/lang/csharp.md')).mtimeMs
  fs.writeFileSync(path.join(source, 'rules/always/architecture.md'), '# Architecture\n\nEdited.\n')
  const out = run(home, ['--link-skills'], { source }).stdout
  assert.ok(read(target).includes('Edited'))
  assert.equal(fs.statSync(path.join(home, '.claude/rules/lang/csharp.md')).mtimeMs, before)
  assert.equal((out.match(/wrote/g) || []).length, 1, 'exactly one write')
})

test('AC9: --check writes nothing, exits 1 on drift and 0 when clean', () => {
  const home = freshHome()
  const r1 = run(home, ['--check'], { allowFail: true })
  assert.equal(r1.code, 1, 'drift must exit 1')
  assert.equal(exists(path.join(home, '.claude/CLAUDE.md')), false, '--check must not write')
  run(home)
  assert.equal(run(home, ['--check'], { allowFail: true }).code, 0)
})

test('AC10: orphans are reported and not deleted', () => {
  const home = freshHome()
  run(home)
  const orphan = path.join(home, '.claude/rules/always/gone.md')
  fs.writeFileSync(orphan, '# stale\n')
  const out = run(home).stdout
  assert.ok(/orphan/i.test(out), 'must report orphan')
  assert.ok(exists(orphan), 'must not delete orphan')
})

test('AC11: a non-link skill destination is a conflict, left untouched', () => {
  const home = freshHome()
  const dest = path.join(home, '.claude/skills/demoskill')
  fs.mkdirSync(dest, { recursive: true })
  fs.writeFileSync(path.join(dest, 'SKILL.md'), '# mine\n')
  const r = run(home, [], { allowFail: true })
  assert.ok(/conflict/i.test(r.stdout), 'must report conflict')
  assert.equal(read(path.join(dest, 'SKILL.md')), '# mine\n', 'must not overwrite')
})

test('AC13/14: --repo wires a root CLAUDE.md and never overwrites', () => {
  const home = freshHome()
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'repo-'))
  fs.mkdirSync(path.join(repo, '.git'), { recursive: true })
  run(home, ['--repo', repo])
  assert.equal(read(path.join(repo, 'CLAUDE.md')).trim(), '@docs/AGENTS.md')
  assert.ok(exists(path.join(repo, 'docs/AGENTS.md')), 'skeleton written')
  fs.writeFileSync(path.join(repo, 'CLAUDE.md'), 'MINE\n')
  const out = run(home, ['--repo', repo]).stdout
  assert.equal(read(path.join(repo, 'CLAUDE.md')), 'MINE\n')
  assert.ok(/skip/i.test(out))
})

test('AC15: every run prints a summary line per payload', () => {
  const home = freshHome()
  const out = run(home).stdout
  for (const s of ['CLAUDE.md', 'rules/lang/csharp.md', 'demoskill']) {
    assert.ok(out.includes(s), `summary must name ${s}`)
  }
})

test('AC2b: a .codex/AGENTS.md symlink resolving to the source is current, not stale', () => {
  const home = freshHome()
  fs.mkdirSync(path.join(home, '.codex'), { recursive: true })
  fs.symlinkSync(path.join(SRC, 'AGENTS.md'), path.join(home, '.codex/AGENTS.md'))
  const out = run(home).stdout
  assert.match(out, /current .*\.codex\/AGENTS\.md/, 'symlink to source must be current')
  assert.ok(isLink(path.join(home, '.codex/AGENTS.md')), 'must not be replaced')
})

test('AC2c: a .codex/AGENTS.md symlink pointing elsewhere is a conflict, left untouched', () => {
  const home = freshHome()
  const other = path.join(home, 'other.md')
  fs.writeFileSync(other, '# not the source\n')
  fs.mkdirSync(path.join(home, '.codex'), { recursive: true })
  fs.symlinkSync(other, path.join(home, '.codex/AGENTS.md'))
  const r = run(home, [], { allowFail: true })
  assert.match(r.stdout, /CONFLICT/, 'must report conflict')
  assert.equal(fs.realpathSync(path.join(home, '.codex/AGENTS.md')), fs.realpathSync(other))
})

test('AC16: --copy-skills survives removal of the source', () => {
  const home = freshHome()
  const tmpSrc = fs.mkdtempSync(path.join(os.tmpdir(), 'src-'))
  fs.cpSync(SRC, tmpSrc, { recursive: true })
  execFileSync(process.execPath, [INSTALLER, '--source', tmpSrc, '--copy-skills'],
    { env: homeEnv(home), encoding: 'utf8' })
  const deployed = path.join(home, '.claude/skills/demoskill/SKILL.md')
  assert.ok(exists(deployed))
  assert.equal(isLink(path.join(home, '.claude/skills/demoskill')), false, 'must be a real directory')
  fs.rmSync(tmpSrc, { recursive: true, force: true })
  assert.ok(read(deployed).includes('Demo'), 'must survive source removal')
})

test('AC17: an ephemeral source copies skills by default, no flag needed', () => {
  const home = freshHome()
  const tmpSrc = fs.mkdtempSync(path.join(os.tmpdir(), 'npxlike-'))
  fs.cpSync(SRC, tmpSrc, { recursive: true })
  const out = execFileSync(process.execPath, [INSTALLER, '--source', tmpSrc],
    { env: homeEnv(home), encoding: 'utf8' })
  assert.match(out, /skills: copied/, 'must detect ephemeral source')
  assert.equal(isLink(path.join(home, '.claude/skills/demoskill')), false)
})

test('AC18: backups preserve existing files and previous backups across installs', () => {
  const home = freshHome()
  const targets = [
    '.claude/CLAUDE.md',
    '.codex/AGENTS.md',
    '.claude/rules/lang/csharp.md',
    '.agents/skills/demoskill/SKILL.md',
  ]
  run(home, ['--copy-skills'])

  for (const relative of targets) {
    const dest = path.join(home, relative)
    assert.equal(exists(dest + '.zkit-backup'), false)
    fs.writeFileSync(dest, 'Personal instructions\r\n')
  }

  assert.equal(run(home, ['--copy-skills', '--check'], { allowFail: true }).code, 1)
  for (const relative of targets) {
    const dest = path.join(home, relative)
    assert.equal(read(dest), 'Personal instructions\r\n')
    assert.equal(exists(dest + '.zkit-backup'), false)
  }

  const { stdout } = run(home, ['--copy-skills'])
  for (const relative of targets) {
    const dest = path.join(home, relative)
    assert.ok(stdout.includes(dest + '.zkit-backup'))
    assert.deepEqual(fs.readFileSync(dest + '.zkit-backup'), Buffer.from('Personal instructions\r\n'))
    assert.notEqual(read(dest), 'Personal instructions\r\n')
  }

  const claude = path.join(home, targets[0])
  fs.writeFileSync(claude, 'My next draft\n')
  run(home, ['--copy-skills'])
  run(home, ['--copy-skills'])
  assert.equal(read(claude + '.zkit-backup'), 'Personal instructions\r\n')
  assert.equal(read(claude + '.zkit-backup.1'), 'My next draft\n')
  assert.equal(exists(claude + '.zkit-backup.2'), false)
})

test('AC19: replacing instructions preserves shared link targets', () => {
  const home = freshHome()
  const personal = path.join(home, 'personal.md')
  const claude = path.join(home, '.claude/CLAUDE.md')
  const codex = path.join(home, '.codex/AGENTS.md')
  fs.writeFileSync(personal, 'Shared personal instructions\n')
  fs.mkdirSync(path.dirname(claude))
  fs.mkdirSync(path.dirname(codex))
  fs.symlinkSync(personal, claude)
  fs.linkSync(personal, codex)

  run(home, ['--copy-skills'])
  assert.equal(read(personal), 'Shared personal instructions\n')
  assert.equal(isLink(claude), false)
  assert.equal(read(claude), read(path.join(SRC, 'AGENTS.md')))
  assert.equal(read(codex), read(path.join(SRC, 'AGENTS.md')))
  assert.equal(read(codex + '.zkit-backup'), 'Shared personal instructions\n')
})

test('AC20: --skills-only installs both skills from a standalone source', () => {
  const home = freshHome()
  const source = freshHome()
  fs.cpSync(path.join(SRC, 'skills'), path.join(source, 'skills'), { recursive: true })

  run(home, ['--skills-only', '--copy-skills'], { source })

  for (const client of ['.claude', '.agents']) {
    const skill = path.join(client, 'skills/demoskill/SKILL.md')
    assert.equal(read(path.join(home, skill)), read(path.join(SRC, 'skills/demoskill/SKILL.md')))
  }
  assert.deepEqual(fs.readdirSync(path.join(home, '.claude')), ['skills'])
  assert.equal(exists(path.join(home, '.codex')), false)
})

test('AC21: --skills-only skips existing instructions and checks only skill drift', () => {
  const home = freshHome()
  const instructions = [
    '.claude/CLAUDE.md',
    '.codex/AGENTS.md',
    '.claude/rules/lang/csharp.md',
    '.claude/rules/personal.md',
  ]
  const original = 'Personal instructions\r\n'
  for (const relative of instructions) {
    const file = path.join(home, relative)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, original)
  }

  const args = ['--skills-only', '--link-skills']
  const missing = run(home, [...args, '--check'], { allowFail: true })
  assert.equal(missing.code, 1)
  assert.match(missing.stdout, /MISSING .*\.claude\/skills\/demoskill/)
  assert.equal(exists(path.join(home, '.claude/skills')), false)
  assert.equal(exists(path.join(home, '.agents')), false)

  run(home, args)
  assert.ok(isLink(path.join(home, '.claude/skills/demoskill')))
  assert.ok(isLink(path.join(home, '.agents/skills/demoskill')))
  const current = run(home, [...args, '--check'])
  for (const relative of instructions) {
    const file = path.join(home, relative)
    assert.equal(read(file), original)
    assert.equal(exists(file + '.zkit-backup'), false)
    assert.equal(missing.stdout.includes(path.basename(relative)), false)
    assert.equal(current.stdout.includes(path.basename(relative)), false)
  }
  assert.equal(run(home, ['--check'], { allowFail: true }).code, 1)
})

test('AC22: --skills-only rejects repository wiring before writing any files', () => {
  const home = freshHome()
  const repo = freshHome()
  const result = run(home, ['--skills-only', '--repo', repo], { allowFail: true })

  assert.equal(result.code, 2)
  assert.match(result.stdout, /--skills-only cannot be combined with --repo/)
  assert.deepEqual(fs.readdirSync(home), [])
  assert.deepEqual(fs.readdirSync(repo), [])
})

for (const args of [['--help'], ['--chek'], ['--check', 'extra'], ['--repo'], ['--source']]) {
  test(`AC27: ${args.join(' ')} is rejected before writing any files`, () => {
    const home = freshHome()
    const result = run(home, args, { allowFail: true })

    assert.equal(result.code, 2)
    assert.match(result.stdout, /--check/)
    assert.deepEqual(fs.readdirSync(home), [])
  })
}

test('AC23: --skills-only reports a source without a skills directory', () => {
  const home = freshHome()
  const source = freshHome()
  const result = run(home, ['--skills-only', '--check'], { source, allowFail: true })

  assert.equal(result.code, 2)
  assert.match(result.stdout, /No skills directory in source/)
  assert.deepEqual(fs.readdirSync(home), [])
})

test('AC24: CLAUDE_CONFIG_DIR relocates every Claude Code destination', () => {
  const home = freshHome()
  const claudeDir = path.join(freshHome(), '.claude-second')
  const env = { CLAUDE_CONFIG_DIR: claudeDir }

  const first = run(home, [], { env }).stdout
  assert.ok(first.includes(`claude: ${claudeDir}`), 'report must name the Claude directory')
  assert.ok(fs.lstatSync(path.join(claudeDir, 'CLAUDE.md')).isFile(), 'claude core')
  assert.equal(read(path.join(claudeDir, 'rules/lang/csharp.md')),
               read(path.join(SRC, 'rules/lang/csharp.md')))
  assert.equal(fs.realpathSync(path.join(claudeDir, 'skills/demoskill')),
               fs.realpathSync(path.join(SRC, 'skills/demoskill')))
  assert.equal(exists(path.join(home, '.claude')), false, 'must not write ~/.claude')
  assert.ok(exists(path.join(home, '.codex/AGENTS.md')), 'codex core stays in home')
  assert.ok(exists(path.join(home, '.agents/skills/demoskill')), 'codex skill stays in home')

  assert.equal(run(home, ['--check'], { env, allowFail: true }).code, 0, 'check uses the same directory')
  assert.equal(run(home, ['--check'], { allowFail: true }).code, 1, '~/.claude remains uninstalled')

  const orphan = path.join(claudeDir, 'rules/always/gone.md')
  fs.writeFileSync(orphan, '# stale\n')
  assert.match(run(home, [], { env }).stdout, /ORPHAN\s+rules\/always\/gone\.md/)
})

test('AC25: an empty CLAUDE_CONFIG_DIR behaves as if unset', () => {
  const home = freshHome()
  run(home, [], { env: { CLAUDE_CONFIG_DIR: '' } })
  assert.ok(exists(path.join(home, '.claude/CLAUDE.md')))
})

test('AC26: copying a skill includes its scripts and other non-Markdown files', () => {
  const home = freshHome()
  const source = fs.mkdtempSync(path.join(os.tmpdir(), 'src-'))
  fs.cpSync(SRC, source, { recursive: true })
  const script = path.join(source, 'skills/demoskill/scripts/helper.mjs')
  fs.mkdirSync(path.dirname(script), { recursive: true })
  fs.writeFileSync(script, 'console.log("helper")\n')
  run(home, ['--copy-skills'], { source })
  for (const client of ['.claude', '.agents']) {
    const deployed = path.join(home, client, 'skills/demoskill/scripts/helper.mjs')
    assert.equal(read(deployed), 'console.log("helper")\n', `${client} must receive the script`)
  }
  fs.rmSync(source, { recursive: true, force: true })
})

test('AC26: a copied skill turns file links into files and reports other links as skipped', () => {
  const home = freshHome()
  const source = fs.mkdtempSync(path.join(os.tmpdir(), 'src-'))
  fs.cpSync(SRC, source, { recursive: true })
  const skill = path.join(source, 'skills/demoskill')
  const shared = path.join(source, 'shared-reference.md')
  fs.writeFileSync(shared, '# Shared\n')
  fs.symlinkSync(shared, path.join(skill, 'reference.md'), 'file')
  fs.symlinkSync(path.join(source, 'missing.md'), path.join(skill, 'broken.md'), 'file')
  const { stdout } = run(home, ['--copy-skills'], { source })
  const deployed = path.join(home, '.claude/skills/demoskill/reference.md')
  assert.equal(read(deployed), '# Shared\n')
  assert.equal(isLink(deployed), false, 'a linked file must arrive as a regular file')
  assert.match(stdout, /SKIPPED\s+\.claude\/skills\/demoskill\/broken\.md/)
  assert.equal(exists(path.join(home, '.claude/skills/demoskill/broken.md')), false)
  fs.rmSync(source, { recursive: true, force: true })
})
