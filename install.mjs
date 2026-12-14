#!/usr/bin/env node
// Portable installer for zkit — see docs/specs/2026-09-06-portable-installer-design.md
//
// Instruction files are COPIED: Cowork desktop sessions skip a symlinked
// ~/.claude/CLAUDE.md. Skills are SYMLINKED: a copy would let the deployed skill
// drift from the canonical directory. Do not unify these two mechanisms.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const BOOLEAN_FLAGS = ['--check', '--skills-only', '--link-skills', '--copy-skills']
const VALUE_FLAGS = ['--repo', '--source']
const ACCEPTED_FLAGS = [...BOOLEAN_FLAGS, ...VALUE_FLAGS.map(n => `${n} <path>`)].join(', ')

function parseArgs(args) {
  const flags = new Set()
  const values = {}
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (BOOLEAN_FLAGS.includes(arg)) {
      flags.add(arg)
    } else if (VALUE_FLAGS.includes(arg)) {
      const value = args[i + 1]
      if (value === undefined || value.startsWith('--')) return { error: `${arg} needs a path` }
      values[arg] ??= value
      i++
    } else {
      return { error: `Unrecognized argument: ${arg}` }
    }
  }
  return { flags, values }
}

const parsed = parseArgs(process.argv.slice(2))
if (parsed.error) {
  console.error(`${parsed.error}\nAccepted flags: ${ACCEPTED_FLAGS}`)
  process.exit(2)
}
const flag = n => parsed.flags.has(n)
const val = n => parsed.values[n]

const CHECK = flag('--check')
const SKILLS_ONLY = flag('--skills-only')
const REPO = val('--repo')
const SRC = path.resolve(val('--source') ?? path.dirname(fileURLToPath(import.meta.url)))
const HOME = process.env.HOME || process.env.USERPROFILE || os.homedir()
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR
  ? path.resolve(process.env.CLAUDE_CONFIG_DIR)
  : path.join(HOME, '.claude')
const CLAUDE_LABEL = path.basename(CLAUDE_DIR)

if (SKILLS_ONLY && REPO !== undefined) {
  console.error('--skills-only cannot be combined with --repo')
  process.exit(2)
}

// Skills are symlinked so the deployed copy cannot drift from canonical — but that
// only holds when the source outlives the install. Run via `npx`, the source is a
// throwaway package cache, and every link dangles the moment npx cleans up. So:
// link a durable checkout, copy an ephemeral one, and say which happened.
const EPHEMERAL = SRC.startsWith(os.tmpdir()) ||
  /[\\/](_npx|node_modules|_cacache)[\\/]/i.test(SRC)
const LINK_SKILLS = flag('--link-skills') ? true
                  : flag('--copy-skills') ? false
                  : !EPHEMERAL

const lines = []
let drift = 0, failed = 0
const say = (state, name, note = '') =>
  lines.push(`${state.padEnd(8)} ${name}${note ? '  — ' + note : ''}`)

const sha = p => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') } catch { return null } }
const walk = d => fs.existsSync(d)
  ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? walk(path.join(d, e.name)) : (e.name.endsWith('.md') ? [path.join(d, e.name)] : []))
  : []
const linksToFile = p => { try { return fs.statSync(p).isFile() } catch { return false } }
const walkFiles = (d, skipped) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
  const p = path.join(d, e.name)
  if (e.isDirectory()) return walkFiles(p, skipped)
  if (e.isFile() || (e.isSymbolicLink() && linksToFile(p))) return [p]
  skipped(p)
  return []
})

// ---------- instruction files (copied) ----------
// mustBeRegularFile: Cowork skips a symlinked ~/.claude/CLAUDE.md, so that target
// must be a real copy. No such restriction applies to ~/.codex/AGENTS.md, where a
// symlink to the source is preferable: it cannot go stale between installs.
function backupFile(file) {
  const base = file + '.zkit-backup'
  for (let suffix = 0; ; suffix++) {
    const backup = suffix === 0 ? base : `${base}.${suffix}`
    try {
      fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL)
      return backup
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
  }
}

function installCopy(src, dest) {
  const staged = path.join(path.dirname(dest), `.zkit-install-${crypto.randomUUID()}`)
  fs.copyFileSync(src, staged, fs.constants.COPYFILE_EXCL)
  try {
    fs.renameSync(staged, dest)
  } finally {
    fs.rmSync(staged, { force: true })
  }
}

function placeFile(srcFile, destFile, label, { mustBeRegularFile = false } = {}) {
  let st = null
  try {
    st = fs.lstatSync(destFile)
  } catch (error) {
    if (error.code !== 'ENOENT') {
      drift++
      failed++
      say('FAILED', label, `could not inspect destination (${error.code})`)
      return
    }
  }
  const linked = st?.isSymbolicLink()

  if (st && !st.isFile() && !linked) {
    drift++
    failed++
    say(CHECK ? 'STALE' : 'CONFLICT', label, 'destination is not a regular file or symlink')
    return
  }

  if (linked && !mustBeRegularFile) {
    let resolves = false
    try { resolves = sha(fs.realpathSync(destFile)) === sha(srcFile) } catch { resolves = false }
    if (resolves) { say('current', label, 'symlink to source'); return }
    drift++
    if (!CHECK) failed++
    say(CHECK ? 'STALE' : 'CONFLICT', label, 'symlink does not resolve to the source; left untouched')
    return
  }

  const same = !linked && st && sha(srcFile) === sha(destFile)
  if (same) { say('current', label); return }
  drift++
  if (CHECK) { say(st ? 'STALE' : 'MISSING', label, linked ? 'is a symlink; Cowork skips it' : ''); return }
  let backup
  try {
    fs.mkdirSync(path.dirname(destFile), { recursive: true })
    if (st?.isFile()) backup = backupFile(destFile)
    if (st) installCopy(srcFile, destFile)
    else fs.copyFileSync(srcFile, destFile, fs.constants.COPYFILE_EXCL)
    say('wrote', label, backup ? `previous file saved to ${backup}` : linked ? 'replaced symlink' : '')
  } catch (error) {
    failed++
    say('FAILED', label, backup
      ? `could not install (${error.code}); previous file saved to ${backup}`
      : `could not back up or install (${error.code}); destination left untouched`)
  }
}

function retireCqrsRule() {
  const active = path.join(CLAUDE_DIR, 'rules', 'arch', 'clean-cqrs.md')
  const label = 'rules/arch/clean-cqrs.md'
  let entry
  try {
    entry = fs.lstatSync(active)
  } catch (error) {
    if (error.code === 'ENOENT') return
    drift++
    failed++
    say('FAILED', label, `could not inspect retired rule (${error.code})`)
    return
  }
  drift++
  if (!entry.isFile()) {
    failed++
    say('CONFLICT', label, 'retired rule is not a regular file; left untouched')
    return
  }
  try {
    for (const rel of ['rules', 'rules/arch', 'retired-rules', 'retired-rules/arch']) {
      try {
        if (fs.lstatSync(path.join(CLAUDE_DIR, rel)).isSymbolicLink()) {
          failed++
          say('CONFLICT', label, `${rel} is a symlink; left untouched`)
          return
        }
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }
    if (CHECK) {
      say('STALE', label, 'retired; full installation archives it outside the active rules')
      return
    }
    const base = path.join(CLAUDE_DIR, 'retired-rules', 'arch', 'clean-cqrs.md')
    fs.mkdirSync(path.dirname(base), { recursive: true })
    for (let suffix = 0; ; suffix++) {
      const archived = suffix === 0 ? base : `${base}.${suffix}`
      try {
        fs.copyFileSync(active, archived, fs.constants.COPYFILE_EXCL)
      } catch (error) {
        if (error.code === 'EEXIST') continue
        throw error
      }
      fs.unlinkSync(active)
      say('retired', label, `contents saved to ${archived}`)
      return
    }
  } catch (error) {
    failed++
    say('FAILED', label, `could not retire rule (${error.code}); active rule left in place`)
  }
}

const srcRules = path.join(SRC, 'rules')
const rulesRel = SKILLS_ONLY ? [] : walk(srcRules).map(f => path.relative(srcRules, f))
if (!SKILLS_ONLY) {
  const core = path.join(SRC, 'AGENTS.md')
  if (!fs.existsSync(core)) { console.error(`No AGENTS.md in source: ${SRC}`); process.exit(2) }

  if (!rulesRel.includes(path.join('arch', 'clean-cqrs.md')) &&
      fs.existsSync(path.join(SRC, 'skills', 'forge', 'references', 'clean-cqrs.md'))) {
    retireCqrsRule()
  }

  placeFile(core, path.join(CLAUDE_DIR, 'CLAUDE.md'), `${CLAUDE_LABEL}/CLAUDE.md`, { mustBeRegularFile: true })
  placeFile(core, path.join(HOME, '.codex', 'AGENTS.md'), '.codex/AGENTS.md')

  for (const rel of rulesRel) {
    placeFile(path.join(srcRules, rel), path.join(CLAUDE_DIR, 'rules', rel),
              'rules/' + rel.split(path.sep).join('/'), { mustBeRegularFile: true })
  }
}

// ---------- skills (symlinked) ----------
const srcSkills = path.join(SRC, 'skills')
if (SKILLS_ONLY && !fs.statSync(srcSkills, { throwIfNoEntry: false })?.isDirectory()) {
  console.error(`No skills directory in source: ${SRC}`)
  process.exit(2)
}
const skillNames = fs.existsSync(srcSkills)
  ? fs.readdirSync(srcSkills, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)
  : []
const SKILL_DESTS = [path.join(CLAUDE_DIR, 'skills'), path.join(HOME, '.agents', 'skills')]

const srcSdlc = path.join(SRC, 'sdlc')
for (const root of SKILL_DESTS) {
  const clientRoot = path.dirname(root)
  for (const file of walk(srcSdlc)) {
    const rel = path.relative(srcSdlc, file)
    const label = `${path.basename(clientRoot)}/sdlc/${rel.split(path.sep).join('/')}`
    try {
      let directory = path.join(clientRoot, 'sdlc')
      const parents = [directory]
      for (const segment of path.dirname(rel).split(path.sep).filter(part => part !== '.')) {
        directory = path.join(directory, segment)
        parents.push(directory)
      }
      const conflict = parents.find(parent => {
        const entry = fs.lstatSync(parent, { throwIfNoEntry: false })
        return entry && (!entry.isDirectory() || entry.isSymbolicLink())
      })
      if (conflict) {
        drift++
        failed++
        say(CHECK ? 'STALE' : 'CONFLICT', label, `directory is linked or not a directory: ${conflict}; left untouched`)
        continue
      }
      placeFile(file, path.join(clientRoot, 'sdlc', rel), label, { mustBeRegularFile: true })
    } catch (error) {
      drift++
      failed++
      say('FAILED', label, `could not inspect guidance destination (${error.code})`)
    }
  }
}

for (const name of skillNames) {
  const target = path.join(srcSkills, name)

  if (!LINK_SKILLS) {
    // Copy mode: the deployed skill is independent of the source, so edits to the
    // source will NOT reach it. Re-run the installer to update.
    for (const root of SKILL_DESTS) {
      const client = path.basename(path.dirname(root))
      const skipped = f => say('SKIPPED', `${client}/skills/${name}/${path.relative(target, f).split(path.sep).join('/')}`,
                               'not a regular file or a link to one')
      for (const f of walkFiles(target, skipped)) {
        const rel = path.relative(target, f)
        placeFile(f, path.join(root, name, rel),
                  `${client}/skills/${name}/${rel.split(path.sep).join('/')}`,
                  { mustBeRegularFile: true })
      }
    }
    continue
  }

  for (const root of SKILL_DESTS) {
    const dest = path.join(root, name)
    const label = `${path.basename(path.dirname(root))}/skills/${name}`
    const st = fs.existsSync(dest) || fs.existsSync(path.join(root, name)) ? fs.lstatSync(dest) : null
    if (st?.isSymbolicLink()) {
      const ok = (() => { try { return fs.realpathSync(dest) === fs.realpathSync(target) } catch { return false } })()
      if (ok) { say('current', label); continue }
      drift++; failed++
      say('CONFLICT', label, 'links elsewhere; left untouched')
      continue
    }
    if (st) { drift++; failed++; say('CONFLICT', label, 'exists and is not a link; left untouched'); continue }
    drift++
    if (CHECK) { say('MISSING', label); continue }
    try {
      fs.mkdirSync(root, { recursive: true })
      fs.symlinkSync(target, dest, 'junction' in fs ? 'dir' : undefined)
      say('linked', label)
    } catch (e) {
      // Never fall back to copying: a copy works once, then silently diverges.
      failed++
      say('FAILED', label, `symlink refused (${e.code}); on Windows enable Developer Mode`)
    }
  }
}

// ---------- orphans ----------
if (!SKILLS_ONLY) {
  const known = new Set(rulesRel.map(r => r.split(path.sep).join('/')))
  const destRules = path.join(CLAUDE_DIR, 'rules')
  for (const f of walk(destRules)) {
    const rel = path.relative(destRules, f).split(path.sep).join('/')
    if (!known.has(rel)) say('ORPHAN', 'rules/' + rel, 'loads but has no source here')
  }
}
for (const root of SKILL_DESTS) {
  if (!fs.existsSync(root)) continue
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (!skillNames.includes(e.name)) {
      say('ORPHAN', `${path.basename(path.dirname(root))}/skills/${e.name}`, 'no source here')
    }
  }
}

// ---------- repository wiring ----------
if (REPO) {
  const repo = path.resolve(REPO)
  if (!fs.existsSync(repo)) { console.error(`Repo not found: ${repo}`); process.exit(2) }
  const rootMd = path.join(repo, 'CLAUDE.md')
  if (fs.existsSync(rootMd)) say('skipped', 'repo CLAUDE.md', 'already exists')
  else if (CHECK) say('MISSING', 'repo CLAUDE.md')
  else { fs.writeFileSync(rootMd, '@docs/AGENTS.md\n'); say('wrote', 'repo CLAUDE.md') }

  const projMd = path.join(repo, 'docs', 'AGENTS.md')
  if (fs.existsSync(projMd)) say('skipped', 'repo docs/AGENTS.md', 'already exists')
  else if (CHECK) say('MISSING', 'repo docs/AGENTS.md')
  else {
    fs.mkdirSync(path.dirname(projMd), { recursive: true })
    fs.writeFileSync(projMd, `# ${path.basename(repo)} Contributor Guide

Project-specific only. Never restate the global zkit rules.

## Stack

<language, framework, database, notable libraries and their pinned versions>

## Commands

| Purpose | Command |
| --- | --- |
| Build | |
| Test | |
| Lint / typecheck | |
| Migrations | |

## Layout

<projects or modules, and the dependency rule between them>

## Architecture

<chosen architecture and a link to this project's architecture guide; reuse its existing path>

## Conventions

<what this repository does differently from the global defaults, and why>

## Constraints

<domain rules, tenancy, compatibility, anything that is not obvious from the code>
`)
    say('wrote', 'repo docs/AGENTS.md', 'skeleton')
  }
}

// ---------- report ----------
console.log(`source: ${SRC}`)
console.log(`home:   ${HOME}`)
console.log(`claude: ${CLAUDE_DIR}`)
console.log(`skills: ${LINK_SKILLS ? 'symlinked to source' : 'copied (source is ephemeral; re-run to update)'}`)
console.log('')
for (const l of lines) console.log(l)
console.log('')
if (CHECK) {
  if (drift > 0) { console.log(`${drift} item(s) out of date. Run without --check to install.`); process.exit(1) }
  console.log('Up to date.')
  process.exit(0)
}
if (failed > 0) { console.log(`${failed} item(s) could not be installed.`); process.exit(1) }
console.log(SKILLS_ONLY
  ? 'Done. Start a fresh agent session to use the skills.'
  : 'Done. Run /context in Claude Code and check Memory files.')
