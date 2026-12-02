import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../review-lock.mjs', import.meta.url))

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zkit-lock-'))
  t.after(() => {
    for (const name of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, name))
    fs.rmdirSync(dir)
  })
  const env = { ...process.env, ZKIT_REVIEW_LOCK_DIR: dir }
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { env, encoding: 'utf8' })
  return { dir, env, run }
}

test('only the acquiring owner can release a review runner', t => {
  const { dir, run } = setup(t)
  const first = run('claim', 'product-reviews')
  assert.equal(first.status, 0, first.stderr)
  const lock = JSON.parse(first.stdout)
  assert.equal(lock.acquired, true)
  assert.equal(JSON.parse(run('claim', 'product-reviews').stdout).acquired, false)
  assert.equal(run('release', 'product-reviews', 'another-owner').status, 1)
  assert.equal(fs.existsSync(path.join(dir, 'product-reviews.json')), true)
  const release = run('release', 'product-reviews', lock.owner)
  assert.equal(release.status, 0, release.stderr)
  assert.equal(JSON.parse(release.stdout).released, true)
  assert.equal(JSON.parse(run('release', 'product-reviews', lock.owner).stdout).released, false)
  assert.equal(JSON.parse(run('claim', 'product-reviews').stdout).acquired, true)
})

test('concurrent runner claims admit exactly one owner', async t => {
  const { env } = setup(t)
  const claim = () => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, 'claim', 'product-reviews'], { env })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    child.on('error', reject)
    child.on('close', code => {
      if (code !== 0) reject(new Error(stderr))
      else resolve(JSON.parse(stdout))
    })
  })
  const results = await Promise.all(Array.from({ length: 6 }, claim))
  assert.equal(results.filter(result => result.acquired).length, 1)
  assert.equal(results.filter(result => !result.acquired).length, 5)
})

test('path-like runner names cannot create or remove files', t => {
  const { dir, run } = setup(t)
  for (const name of ['../other', '..\\other', 'C:\\other', '', 'UPPERCASE']) {
    assert.equal(run('claim', name).status, 1)
  }
  assert.deepEqual(fs.readdirSync(dir), [])
})

test('damaged ownership records are preserved rather than treated as expired', t => {
  const { dir, run } = setup(t)
  const file = path.join(dir, 'product-reviews.json')
  fs.writeFileSync(file, '{damaged')
  assert.equal(JSON.parse(run('claim', 'product-reviews').stdout).acquired, false)
  assert.equal(run('release', 'product-reviews', 'unknown-owner').status, 1)
  assert.equal(fs.readFileSync(file, 'utf8'), '{damaged')
})
