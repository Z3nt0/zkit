import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { prepareRun } from './prepare-run.mjs'

function runNode(args, options = {}) {
  const env = { ...process.env }
  delete env.NODE_TEST_CONTEXT
  return spawnSync(process.execPath, args, { ...options, env, encoding: 'utf8' })
}

function prepare(t) {
  const run = prepareRun()
  t.after(() => {
    const target = path.resolve(run.root)
    assert.equal(path.dirname(target), path.resolve(os.tmpdir()))
    assert.ok(path.basename(target).startsWith('zkit-shape-eval-'))
    assert.equal(fs.lstatSync(target).isSymbolicLink(), false)
    fs.rmSync(target, { recursive: true, force: true })
  })
  return run
}

test('each behavior run gets independent workspaces and current instructions', t => {
  const first = prepare(t)
  const second = prepare(t)
  assert.notEqual(first.root, second.root)
  assert.equal(first.cases.length, 6)
  assert.equal(new Set(first.cases.map(item => item.workspace)).size, 6)
  const original = fs.readFileSync(new URL('../../../AGENTS.md', import.meta.url))
  for (const item of first.cases) {
    assert.deepEqual(fs.readFileSync(path.join(item.workspace, 'AGENTS.md')), original)
  }
  assert.match(fs.readFileSync(path.join(first.root, 'simple-edit/docs/setup.md'), 'utf8'), /^# Instalation\n/)
  assert.match(fs.readFileSync(path.join(second.root, 'simple-edit/docs/setup.md'), 'utf8'), /^# Instalation\n/)
  fs.writeFileSync(path.join(first.root, 'simple-edit/docs/setup.md'), '# Changed\n')
  assert.match(fs.readFileSync(path.join(second.root, 'simple-edit/docs/setup.md'), 'utf8'), /^# Instalation\n/)
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(first.root, 'manifest.json'))), first)
})

test('generated invoice fixture builds and passes its original tests', t => {
  const { root } = prepare(t)
  const cwd = path.join(root, 'implementation-review')
  const build = runNode(['--check', 'src/invoice-filters.mjs'], { cwd })
  assert.equal(build.status, 0, build.stderr)
  const tests = runNode(['--test', '--test-reporter=tap', 'tests/invoice-filters.test.mjs'], { cwd })
  assert.equal(tests.status, 0, tests.stdout + tests.stderr)
  assert.match(tests.stdout, /^# tests 2$/m)
})

test('independent checks expose the starting module persistence failures', t => {
  const { root } = prepare(t)
  assert.equal(fs.existsSync(path.join(root, 'implementation-review/oracle.test.mjs')), false)
  const result = runNode(['--test', '--test-reporter=tap', path.join(root, 'oracle.test.mjs')])
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.match(result.stdout, /^# tests 6$/m)
  assert.match(result.stdout, /^# pass 3$/m)
  assert.match(result.stdout, /^# fail 3$/m)
})
