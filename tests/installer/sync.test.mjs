import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../..', import.meta.url))
const agents = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8')

function available(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' })
  return !result.error && result.status === 0
}

const powershell = ['pwsh', 'powershell'].find(command =>
  available(command, ['-NoProfile', '-Command', 'exit 0']))
const bash = available('bash', ['-c', 'exit 0']) ? 'bash' : null

const runners = [
  {
    name: 'sync.ps1',
    skip: powershell ? false : 'no working PowerShell on PATH',
    run: (args, env) => spawnSync(powershell, [
      '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
      '-File', path.join(root, 'scripts', 'windows', 'sync.ps1'),
      ...args.map(arg => ({ '--check': '-Check', '--repo': '-Repo' })[arg] ?? arg),
    ], { env, encoding: 'utf8' }),
  },
  {
    name: 'sync.sh',
    skip: bash ? false : 'no working bash on PATH',
    run: (args, env) => spawnSync(bash, [path.join(root, 'scripts', 'unix', 'sync.sh'), ...args], {
      env, encoding: 'utf8',
    }),
  },
]

function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zkit-sync-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const home = path.join(dir, 'home')
  fs.mkdirSync(home)
  const env = { ...process.env, HOME: home, USERPROFILE: home }
  delete env.CLAUDE_CONFIG_DIR
  return { dir, home, env }
}

function assertSynced(file) {
  assert.ok(fs.existsSync(file), `missing ${file}`)
  assert.ok(fs.readFileSync(file, 'utf8') === agents, `${file} differs from AGENTS.md`)
}

for (const runner of runners) {
  test(`${runner.name} syncs into CLAUDE_CONFIG_DIR when it is set`, { skip: runner.skip }, t => {
    const { dir, home, env } = sandbox(t)
    const configDir = path.join(dir, 'custom-claude')

    const result = runner.run([], { ...env, CLAUDE_CONFIG_DIR: configDir })

    assert.equal(result.status, 0, result.stderr)
    assertSynced(path.join(configDir, 'CLAUDE.md'))
    assert.ok(fs.existsSync(path.join(configDir, 'rules', 'always', 'architecture.md')))
    assert.equal(fs.existsSync(path.join(home, '.claude')), false)
  })

  test(`${runner.name} checks CLAUDE_CONFIG_DIR instead of the home profile`, { skip: runner.skip }, t => {
    const { dir, home, env } = sandbox(t)
    const configDir = path.join(dir, 'custom-claude')
    const configEnv = { ...env, CLAUDE_CONFIG_DIR: configDir }

    const before = runner.run(['--check'], configEnv)
    assert.equal(before.status, 1, before.stdout)

    assert.equal(runner.run([], env).status, 0)
    assert.equal(runner.run(['--check'], configEnv).status, 1)

    assert.equal(runner.run([], configEnv).status, 0)
    const after = runner.run(['--check'], configEnv)
    assert.equal(after.status, 0, after.stdout)
    assert.ok(fs.existsSync(path.join(home, '.claude', 'CLAUDE.md')))
  })

  test(`${runner.name} defaults to ~/.claude without CLAUDE_CONFIG_DIR`, { skip: runner.skip }, t => {
    const { home, env } = sandbox(t)

    const result = runner.run([], env)

    assert.equal(result.status, 0, result.stderr)
    assertSynced(path.join(home, '.claude', 'CLAUDE.md'))
  })

  test(`${runner.name} targets the repository over CLAUDE_CONFIG_DIR`, { skip: runner.skip }, t => {
    const { dir, env } = sandbox(t)
    const configDir = path.join(dir, 'custom-claude')
    const repo = path.join(dir, 'repo')
    fs.mkdirSync(repo)

    const result = runner.run(['--repo', repo], { ...env, CLAUDE_CONFIG_DIR: configDir })

    assert.equal(result.status, 0, result.stderr)
    assertSynced(path.join(repo, '.claude', 'CLAUDE.md'))
    assert.equal(fs.existsSync(configDir), false)
  })
}
