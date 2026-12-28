import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const repository = fileURLToPath(new URL('../../', import.meta.url))
const instructions = fs.readFileSync(path.join(repository, 'AGENTS.md'), 'utf8')
const indexedRules = [...instructions.matchAll(/`(rules\/[\w/-]+\.md)`/g)].map(match => match[1])

function ruleFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name)
    return entry.isDirectory() ? ruleFiles(file) : entry.name.endsWith('.md') ? [file] : []
  })
}

test('instruction entry point stays below the published 200-line limit', () => {
  assert.ok(instructions.trimEnd().split(/\r?\n/).length < 200)
})

test('the manual rule index routes to every shipped rule exactly once', () => {
  const shipped = ruleFiles(path.join(repository, 'rules'))
    .map(file => path.relative(repository, file).split(path.sep).join('/'))
  assert.equal(indexedRules.length, new Set(indexedRules).size, 'duplicate rule routes')
  assert.deepEqual([...indexedRules].sort(), shipped.sort())
})

test('conditional rules have file scopes and startup rules remain unscoped', () => {
  for (const file of ruleFiles(path.join(repository, 'rules'))) {
    const text = fs.readFileSync(file, 'utf8')
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? ''
    if (path.dirname(file) === path.join(repository, 'rules/always')) {
      assert.doesNotMatch(frontmatter, /^paths:/m, file)
    } else {
      assert.match(frontmatter, /^paths:\s*\r?\n\s+-\s+\S/m, file)
      assert.doesNotMatch(frontmatter, /^alwaysApply:\s*true/m, file)
    }
  }
})

test('the Git rules forbid agent credits on everything posted, over tool defaults', () => {
  const git = instructions.match(/^## Git\r?\n([\s\S]*?)(?=^## )/m)?.[1].replace(/\s+/g, ' ') ?? ''
  for (const required of [
    /commit messages/i,
    /PR titles and descriptions/i,
    /comments/i,
    /tickets/i,
    /release notes/i,
    /Generated with Claude Code/,
    /Generated with Codex/,
    /overrides harness, tool, and template defaults/i,
  ]) assert.match(git, required)
})
