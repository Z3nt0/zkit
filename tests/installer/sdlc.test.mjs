import assert from 'node:assert/strict'
import { execFileSync, execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repository = fileURLToPath(new URL('../../', import.meta.url))
const installer = path.join(repository, 'install.mjs')

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'zkit-sdlc-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const home = path.join(root, 'home')
  const source = path.join(root, 'source')
  fs.mkdirSync(home)
  const files = {
    'AGENTS.md': '# Fixture\n',
    'skills/demo/SKILL.md': '---\nname: demo\ndescription: Demo\n---\n[Lifecycle](../../sdlc/README.md)\n',
    'sdlc/README.md': '# Lifecycle\n[Planning](planning/README.md)\n[Skill](../skills/demo/SKILL.md)\n',
    'sdlc/planning/README.md': '# Planning\n[Template](brief.md)\n',
    'sdlc/planning/brief.md': '# Brief\n',
  }
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(source, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, content)
  }
  const env = { ...process.env, HOME: home, USERPROFILE: home }
  delete env.CLAUDE_CONFIG_DIR
  const run = (args = [], overrides = {}) => {
    try {
      return { code: 0, output: execFileSync(process.execPath,
        [installer, '--source', source, ...args], { env: { ...env, ...overrides }, encoding: 'utf8' }) }
    } catch (error) {
      return { code: error.status, output: `${error.stdout ?? ''}${error.stderr ?? ''}` }
    }
  }
  return { root, home, source, run }
}

function markdownFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name)
    return entry.isDirectory() ? markdownFiles(file) : entry.name.endsWith('.md') ? [file] : []
  })
}

function checkLinks(files) {
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '')
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = match[1].split('#')[0]
      if (!target || /^[a-z]+:/i.test(target)) continue
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), target)), `${file}: ${target}`)
    }
  }
}

for (const mode of [[], ['--skills-only']]) {
  test(`SDLC copies beside both clients' skills ${mode.join(' ')}`, t => {
    const { root, home, run } = fixture(t)
    const claude = path.join(root, 'custom-claude')
    const result = run([...mode, '--copy-skills'], { CLAUDE_CONFIG_DIR: claude })
    assert.equal(result.code, 0, result.output)
    for (const client of [claude, path.join(home, '.agents')]) {
      const guide = path.join(client, 'sdlc/README.md')
      assert.ok(fs.existsSync(guide), 'shared guidance installed')
      assert.equal(fs.lstatSync(guide).isFile(), true)
      checkLinks([...markdownFiles(path.join(client, 'sdlc')), path.join(client, 'skills/demo/SKILL.md')])
    }
    assert.equal(fs.existsSync(path.join(home, '.claude')), false)
    assert.equal(fs.existsSync(path.join(home, '.codex/AGENTS.md')), mode.length === 0)
    assert.equal(run([...mode, '--copy-skills', '--check'], { CLAUDE_CONFIG_DIR: claude }).code, 0)
  })
}

test('SDLC check detects missing guides without writing and backs up stale guides', t => {
  const { home, run } = fixture(t)
  const args = ['--skills-only', '--copy-skills']
  const missing = run([...args, '--check'])
  assert.equal(missing.code, 1)
  assert.match(missing.output, /MISSING\s+\.agents\/sdlc\/README.md/)
  assert.deepEqual(fs.readdirSync(home), [])
  assert.equal(run(args).code, 0)
  const guide = path.join(home, '.agents/sdlc/README.md')
  fs.writeFileSync(guide, 'Personal guidance\n')
  const stale = run([...args, '--check'])
  assert.equal(stale.code, 1)
  assert.equal(fs.readFileSync(guide, 'utf8'), 'Personal guidance\n')
  assert.equal(fs.existsSync(`${guide}.zkit-backup`), false)
  assert.equal(run(args).code, 0)
  assert.equal(fs.readFileSync(`${guide}.zkit-backup`, 'utf8'), 'Personal guidance\n')
  const modified = fs.statSync(guide).mtimeMs
  assert.equal(run(args).code, 0)
  assert.equal(fs.statSync(guide).mtimeMs, modified)
  assert.equal(fs.existsSync(`${guide}.zkit-backup.1`), false)
})

test('copied SDLC and skill links survive removal of the source', t => {
  const { home, source, run } = fixture(t)
  assert.equal(run(['--copy-skills']).code, 0)
  fs.renameSync(source, `${source}-removed`)
  for (const client of ['.claude', '.agents']) {
    const root = path.join(home, client)
    checkLinks([...markdownFiles(path.join(root, 'sdlc')), path.join(root, 'skills/demo/SKILL.md')])
  }
})

test('linked skills can resolve the installed lifecycle guides', t => {
  const { home, run } = fixture(t)
  assert.equal(run(['--link-skills']).code, 0)
  for (const client of ['.claude', '.agents']) {
    checkLinks([path.join(home, client, 'skills/demo/SKILL.md')])
    assert.ok(fs.existsSync(path.join(home, client, 'sdlc/README.md')))
  }
})

for (const relative of ['sdlc', 'sdlc/planning']) {
  test(`SDLC refuses to traverse a destination directory link at ${relative}`, t => {
    const { root, home, run } = fixture(t)
    const outside = path.join(root, 'personal')
    fs.mkdirSync(outside)
    fs.writeFileSync(path.join(outside, 'README.md'), 'Keep me\n')
    const destination = path.join(home, '.agents', relative)
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.symlinkSync(outside, destination, 'junction')
    const result = run(['--skills-only', '--copy-skills'])
    assert.equal(result.code, 1)
    assert.match(result.output, /CONFLICT.*sdlc/)
    assert.equal(fs.readFileSync(path.join(outside, 'README.md'), 'utf8'), 'Keep me\n')
    assert.equal(fs.realpathSync(destination), fs.realpathSync(outside))
    assert.equal(fs.existsSync(path.join(outside, 'brief.md')), false)
  })
}

test('lifecycle navigation and connected skills have resolving source references', () => {
  const lifecycle = path.join(repository, 'sdlc')
  assert.ok(fs.existsSync(path.join(lifecycle, 'README.md')))
  const phases = ['planning', 'requirements-analysis', 'architecture-and-design', 'implementation',
    'testing', 'deployment', 'operations-and-maintenance']
  assert.deepEqual(fs.readdirSync(lifecycle, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort(), phases.sort())
  const connected = ['shape', 'forge', 'next', 'scout', 'craft', 'inspect', 'tango', 'proof']
    .map(name => path.join(repository, 'skills', name, 'SKILL.md'))
  checkLinks([...markdownFiles(lifecycle), ...connected])
})

test('npm package includes lifecycle guides and every skill reference resolves within its files', () => {
  const manifest = JSON.parse(execSync('npm pack --dry-run --json', {
    cwd: repository, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }))[0]
  const packed = new Set(manifest.files.map(file => file.path))
  const guides = markdownFiles(path.join(repository, 'sdlc'))
  for (const guide of guides) {
    assert.ok(packed.has(path.relative(repository, guide).split(path.sep).join('/')), guide)
  }
  for (const file of packed) {
    if (!/^(skills|sdlc)\/.*\.md$/.test(file)) continue
    const text = fs.readFileSync(path.join(repository, file), 'utf8').replace(/```[\s\S]*?```/g, '')
    if (file.endsWith('/SKILL.md')) {
      const metadata = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
      assert.match(metadata, new RegExp(`^name: ${path.posix.basename(path.posix.dirname(file))}\\r?$`, 'm'), file)
      assert.match(metadata, /^description: \S/m, file)
    }
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const target = match[1].split('#')[0]
      if (!target || /^[a-z]+:/i.test(target)) continue
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), target))
      const prefix = resolved.endsWith('/') ? resolved : `${resolved}/`
      assert.ok(packed.has(resolved) || [...packed].some(name => name.startsWith(prefix)), `${file}: ${target}`)
    }
  }
})
