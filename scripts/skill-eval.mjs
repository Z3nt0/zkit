import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const VARIANTS = ['baseline', 'candidate']
const OUTPUT_LIMIT = 12000
const DIFF_LIMIT = 6000
const DEFAULT_MODELS = { codexRunner: 'gpt-6.2-sol', codexJudge: 'gpt-6.2-sol', claudeJudge: 'opus' }

export function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function unquote(text) {
  const match = text.match(/^"([\s\S]*)"$/)
  return match ? match[1] : text
}

export function parseScenarios(markdown) {
  const cases = []
  const skipped = []
  const sections = markdown.split(/^## /m).slice(1)
  for (const section of sections) {
    const [heading, ...body] = section.split(/\r?\n/)
    const title = heading.trim()
    const fields = {}
    let current
    for (const line of body) {
      const match = line.match(/^(Context|Prompts?|Pass):\s*(.*)$/)
      if (match) {
        current = match[1]
        fields[current] = [match[2]]
      } else if (!line.trim()) {
        current = undefined
      } else if (current) {
        fields[current].push(line)
      }
    }
    for (const key of Object.keys(fields)) fields[key] = fields[key].join('\n').trim()
    const prompt = fields.Prompt ?? fields.Prompts
    if (!prompt || !fields.Pass) {
      skipped.push({ title, reason: 'missing Prompt or Pass' })
    } else if (fields.Prompts || /\bThen(?: later)?:/.test(prompt)) {
      skipped.push({ title, reason: 'multi-turn' })
    } else {
      cases.push({ title, slug: slugify(title), context: fields.Context ?? '', prompt: unquote(prompt), pass: fields.Pass })
    }
  }
  return { cases, skipped }
}

export function runnerPrompt(item, runner) {
  const request = runner === 'claude' ? item.prompt.replace(/^\$([a-z][\w-]*)/, '/$1') : item.prompt
  return item.context ? `Situation:\n${item.context}\n\nUser request:\n${request}` : request
}

function copyDir(source, dest) {
  if (fs.existsSync(source)) fs.cpSync(source, dest, { recursive: true })
}

function git(cwd, args, options = {}) {
  return execFileSync('git', ['-c', 'core.autocrlf=false', ...args], {
    cwd,
    encoding: options.encoding ?? 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

function writeSkillAtRef(repo, skill, ref, dests) {
  const files = git(repo, ['ls-tree', '-r', '--name-only', ref, '--', `skills/${skill}`]).split('\n').filter(Boolean)
  for (const file of files) {
    const content = git(repo, ['show', `${ref}:${file}`], { encoding: 'buffer' })
    const relative = path.relative(`skills/${skill}`, file)
    for (const dest of dests) {
      fs.mkdirSync(path.dirname(path.join(dest, relative)), { recursive: true })
      fs.writeFileSync(path.join(dest, relative), content)
    }
  }
  return files.length > 0
}

export function buildWorkspace({ repo, skill, variant, ref, dest, caseSlug }) {
  fs.mkdirSync(dest, { recursive: true })
  const agents = fs.readFileSync(path.join(repo, 'AGENTS.md'))
  fs.writeFileSync(path.join(dest, 'AGENTS.md'), agents)
  fs.writeFileSync(path.join(dest, 'CLAUDE.md'), agents)
  copyDir(path.join(repo, 'rules'), path.join(dest, 'rules'))
  const skillDests = []
  for (const client of ['.claude', '.agents']) {
    copyDir(path.join(repo, 'sdlc'), path.join(dest, client, 'sdlc'))
    skillDests.push(path.join(dest, client, 'skills', skill))
  }
  let hasSkill
  if (variant === 'candidate') {
    const source = path.join(repo, 'skills', skill)
    hasSkill = fs.existsSync(source)
    for (const target of skillDests) copyDir(source, target)
  } else {
    hasSkill = writeSkillAtRef(repo, skill, ref, skillDests)
  }
  if (caseSlug) copyDir(path.join(repo, 'tests', 'skills', skill, 'fixtures', caseSlug), dest)
  git(dest, ['init', '-q'])
  git(dest, ['add', '-A'])
  git(dest, ['commit', '-q', '--no-verify', '-m', 'eval workspace'])
  return { dir: dest, hasSkill }
}

export function userSkillPaths(home = os.homedir(), codexHome = process.env.CODEX_HOME || path.join(home, '.codex')) {
  const found = []
  for (const root of [path.join(home, '.agents', 'skills'), path.join(codexHome, 'skills')]) {
    if (!fs.existsSync(root)) continue
    for (const name of fs.readdirSync(root).sort()) {
      const file = path.join(root, name, 'SKILL.md')
      if (fs.existsSync(file)) found.push(file.split(path.sep).join('/'))
    }
  }
  return found
}

export function claudeCommand({ model }) {
  const args = [
    '-p',
    '--setting-sources', 'project',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--tools', 'Read,Glob,Grep,Skill,Write,Edit,Bash',
    '--allowedTools', 'Read,Glob,Grep,Skill,Bash(git *)',
    '--permission-mode', 'acceptEdits',
  ]
  if (model) args.push('--model', model)
  return { command: 'claude', args }
}

function codexBase({ model, sandbox, outputFile }) {
  const args = [
    'exec',
    '--ignore-user-config',
    '--ephemeral',
    '--skip-git-repo-check',
    '-s', sandbox,
    '-c', 'approval_policy=never',
    '--disable', 'apps',
    '--disable', 'plugins',
  ]
  if (model) args.push('-m', model)
  if (outputFile) args.push('-o', outputFile)
  return args
}

export function codexCommand({ model, userSkills, platform = process.platform, outputFile }) {
  const args = codexBase({ model, sandbox: 'workspace-write', outputFile })
  if (platform === 'win32') args.push('-c', 'windows.sandbox=elevated')
  const rules = userSkills.map(file => `{path="${file}",enabled=false}`).join(',')
  args.push('-c', `skills.config=[${rules}]`, '-')
  return { command: 'codex', args }
}

export function judgeCommand({ runner, model, outputFile }) {
  if (runner === 'codex') {
    const args = ['-p', '--setting-sources', 'project', '--strict-mcp-config', '--no-session-persistence', '--tools', '']
    if (model) args.push('--model', model)
    return { command: 'claude', args }
  }
  return { command: 'codex', args: [...codexBase({ model, sandbox: 'read-only', outputFile }), '-'] }
}

export function makeAssignment(random = Math.random) {
  return random() < 0.5 ? { A: 'baseline', B: 'candidate' } : { A: 'candidate', B: 'baseline' }
}

export function buildJudgePrompt(item, assignment, outputs) {
  return [
    'You are grading two responses from an AI coding agent to the same request.',
    'Judge each response only against the pass criteria. Do not use tools. Do not guess which response is newer.',
    '',
    'Situation given to the agent:',
    item.context || '(none)',
    '',
    'User request:',
    item.prompt,
    '',
    'Pass criteria:',
    item.pass,
    '',
    '=== Response A ===',
    outputs[assignment.A],
    '',
    '=== Response B ===',
    outputs[assignment.B],
    '',
    'Reply with only JSON in this shape:',
    '{"A":{"pass":true,"reason":"..."},"B":{"pass":false,"reason":"..."},"preferred":"A","reason":"..."}',
    'Use "preferred": "tie" when neither response is better against the criteria.',
  ].join('\n')
}

export function parseJudgeReply(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('Judge reply contained no JSON object.')
  const reply = JSON.parse(text.slice(start, end + 1))
  for (const label of ['A', 'B']) {
    if (typeof reply[label]?.pass !== 'boolean') throw new Error(`Judge reply lacks ${label}.pass.`)
  }
  if (!['A', 'B', 'tie'].includes(reply.preferred)) throw new Error('Judge reply has an invalid preference.')
  return reply
}

export function unblind(reply, assignment) {
  return {
    [assignment.A]: reply.A,
    [assignment.B]: reply.B,
    preferred: reply.preferred === 'tie' ? 'tie' : assignment[reply.preferred],
    reason: reply.reason ?? '',
  }
}

export function summarize(caseResults) {
  let errors = 0
  let preferences = { baseline: 0, candidate: 0 }
  const cases = caseResults.map(({ title, runs }) => {
    const passes = { baseline: 0, candidate: 0 }
    for (const run of runs) {
      if (run.error) {
        errors++
        continue
      }
      for (const variant of VARIANTS) if (run[variant].pass) passes[variant]++
      if (run.preferred !== 'tie') preferences[run.preferred]++
    }
    return {
      title,
      baseline: passes.baseline > runs.length / 2,
      candidate: passes.candidate > runs.length / 2,
      runs,
    }
  })
  const regressions = cases.filter(c => c.baseline && !c.candidate).map(c => c.title)
  const improvements = cases.filter(c => !c.baseline && c.candidate).map(c => c.title)
  const verdict = regressions.length ? 'drop'
    : improvements.length || preferences.candidate > preferences.baseline ? 'ship'
      : 'no lift'
  return { verdict, regressions, improvements, preferences, errors, cases }
}

function render({ command, args }) {
  return [command, ...args.map(arg => (arg === '' || /[\s"*(),]/.test(arg) ? JSON.stringify(arg) : arg))].join(' ')
}

function runProcess({ command, args }, { cwd, input, timeoutMs }) {
  return new Promise(resolve => {
    let stdout = ''
    let stderr = ''
    let settled = false
    const child = spawn(command, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
    const timer = setTimeout(() => {
      child.kill()
      finish({ error: `timed out after ${Math.round(timeoutMs / 1000)}s` })
    }, timeoutMs)
    const finish = result => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ stdout, stderr, ...result })
    }
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    child.on('error', error => finish({ error: error.message }))
    child.on('close', code => finish(code === 0 ? {} : { error: `exit ${code}: ${stderr.trim().split('\n').slice(-3).join(' ')}` }))
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

function truncate(text, limit) {
  return text.length > limit ? `${text.slice(0, limit)}\n[truncated ${text.length - limit} characters]` : text
}

function workspaceChanges(dir) {
  git(dir, ['add', '-A'])
  const stat = git(dir, ['diff', '--cached', '--stat']).trim()
  if (!stat) return 'Files changed: none'
  return `Files changed:\n${stat}\n\n${truncate(git(dir, ['diff', '--cached']), DIFF_LIMIT)}`
}

async function runVariant({ options, item, workspace, scratch }) {
  const prompt = runnerPrompt(item, options.runner)
  if (options.runner === 'claude') {
    const result = await runProcess(claudeCommand({ model: options.runnerModel }), { cwd: workspace.dir, input: prompt, timeoutMs: options.timeoutMs })
    return { ...result, message: result.stdout.trim() }
  }
  const outputFile = path.join(scratch, 'last-message.txt')
  const result = await runProcess(codexCommand({ model: options.runnerModel, userSkills: options.userSkills, outputFile }), { cwd: workspace.dir, input: prompt, timeoutMs: options.timeoutMs })
  const message = fs.existsSync(outputFile) ? fs.readFileSync(outputFile, 'utf8').trim() : ''
  return { ...result, message }
}

async function judge({ options, item, outputs, scratch }) {
  const assignment = makeAssignment()
  const outputFile = path.join(scratch, 'judge-message.txt')
  const command = judgeCommand({ runner: options.runner, model: options.judgeModel, outputFile })
  const result = await runProcess(command, { cwd: scratch, input: buildJudgePrompt(item, assignment, outputs), timeoutMs: options.timeoutMs })
  if (result.error) return { error: `judge ${result.error}` }
  const text = command.command === 'codex' && fs.existsSync(outputFile) ? fs.readFileSync(outputFile, 'utf8') : result.stdout
  try {
    return unblind(parseJudgeReply(text), assignment)
  } catch (error) {
    return { error: `judge ${error.message}`, raw: truncate(text, 2000) }
  }
}

async function evaluateRun({ options, item, repeat }) {
  const outputs = {}
  const raw = {}
  const tasks = VARIANTS.map(async variant => {
    const name = `${item.slug}--${variant}-${repeat}`
    const workspace = buildWorkspace({ repo: options.repo, skill: options.skill, variant, ref: options.ref, dest: path.join(options.out, 'workspaces', name), caseSlug: item.slug })
    const scratch = path.join(options.out, 'scratch', name)
    fs.mkdirSync(scratch, { recursive: true })
    const result = await runVariant({ options, item, workspace, scratch })
    raw[variant] = { hasSkill: workspace.hasSkill, error: result.error, message: result.message }
    outputs[variant] = `Final message:\n${truncate(result.message || '(empty)', OUTPUT_LIMIT)}\n\n${workspaceChanges(workspace.dir)}`
    fs.writeFileSync(path.join(scratch, 'output.md'), outputs[variant])
    return result
  })
  const results = await Promise.all(tasks)
  const failed = results.find(result => result.error)
  if (failed) return { error: failed.error, raw }
  const scratch = path.join(options.out, 'scratch', `${item.slug}--judge-${repeat}`)
  fs.mkdirSync(scratch, { recursive: true })
  return { ...(await judge({ options, item, outputs, scratch })), raw }
}

async function pool(tasks, limit) {
  const results = new Array(tasks.length)
  let next = 0
  const worker = async () => {
    while (next < tasks.length) {
      const index = next++
      results[index] = await tasks[index]()
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker))
  return results
}

function cell(pass) {
  return pass ? 'pass' : 'fail'
}

function report({ options, summary, skipped }) {
  const lines = [
    `# Skill eval: ${options.skill}`,
    '',
    `Verdict: **${summary.verdict}**`,
    '',
    `- Runner: ${options.runner} (${options.runnerModel ?? 'CLI default model'})`,
    `- Judge: ${options.runner === 'claude' ? 'codex' : 'claude'} (${options.judgeModel ?? 'CLI default model'}), blinded`,
    `- Baseline: skills/${options.skill} at ${options.ref}; candidate: working tree`,
    `- Repeats: ${options.repeat}; run at ${new Date().toISOString()}`,
    `- Preferences: candidate ${summary.preferences.candidate}, baseline ${summary.preferences.baseline}; errors ${summary.errors}`,
    '',
    '| Case | Baseline | Candidate |',
    '| --- | --- | --- |',
    ...summary.cases.map(c => `| ${c.title} | ${cell(c.baseline)} | ${cell(c.candidate)} |`),
    '',
  ]
  if (summary.regressions.length) lines.push(`Regressions: ${summary.regressions.join('; ')}`, '')
  if (summary.improvements.length) lines.push(`Improvements: ${summary.improvements.join('; ')}`, '')
  for (const c of summary.cases) {
    lines.push(`## ${c.title}`, '')
    c.runs.forEach((run, index) => {
      if (run.error) {
        lines.push(`- Run ${index + 1}: error: ${run.error}`)
        return
      }
      lines.push(
        `- Run ${index + 1}: baseline ${cell(run.baseline.pass)}, candidate ${cell(run.candidate.pass)}, preferred ${run.preferred}`,
        `  - Baseline: ${run.baseline.reason ?? ''}`,
        `  - Candidate: ${run.candidate.reason ?? ''}`,
        `  - Preference: ${run.reason}`,
      )
    })
    lines.push('')
  }
  if (skipped.length) lines.push('## Skipped', '', ...skipped.map(s => `- ${s.title}: ${s.reason}`), '')
  return lines.join('\n')
}

export function parseArgs(argv) {
  const options = { runner: 'claude', ref: 'HEAD', repeat: 1, concurrency: 2, timeoutMs: 600000, dryRun: false }
  const valueFlags = {
    '--runner': v => { options.runner = v },
    '--ref': v => { options.ref = v },
    '--repeat': v => { options.repeat = Number(v) },
    '--case': v => { options.caseFilter = v.toLowerCase() },
    '--runner-model': v => { options.runnerModel = v },
    '--judge-model': v => { options.judgeModel = v },
    '--concurrency': v => { options.concurrency = Number(v) },
    '--timeout': v => { options.timeoutMs = Number(v) * 1000 },
    '--out': v => { options.out = path.resolve(v) },
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dry-run') options.dryRun = true
    else if (valueFlags[arg] && i + 1 < argv.length) valueFlags[arg](argv[++i])
    else if (!arg.startsWith('--') && !options.skill) options.skill = arg
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  const usage = 'Usage: node scripts/skill-eval.mjs SKILL [--runner claude|codex] [--ref REF] [--repeat N] [--case TEXT] [--runner-model M] [--judge-model M] [--concurrency N] [--timeout SECONDS] [--out DIR] [--dry-run]'
  if (!options.skill || !/^[a-z0-9][a-z0-9-]*$/.test(options.skill)) throw new Error(usage)
  if (!['claude', 'codex'].includes(options.runner)) throw new Error(usage)
  for (const key of ['repeat', 'concurrency', 'timeoutMs']) {
    if (!Number.isInteger(options[key]) || options[key] < 1) throw new Error(usage)
  }
  if (options.runner === 'codex') options.runnerModel ??= DEFAULT_MODELS.codexRunner
  options.judgeModel ??= options.runner === 'claude' ? DEFAULT_MODELS.codexJudge : DEFAULT_MODELS.claudeJudge
  return options
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  options.repo = path.resolve(process.env.ZKIT_EVAL_REPO || fileURLToPath(new URL('..', import.meta.url)))
  const scenarioFile = path.join(options.repo, 'tests', 'skills', options.skill, 'scenarios.md')
  if (!fs.existsSync(scenarioFile)) throw new Error(`No scenarios at ${scenarioFile}`)
  const parsed = parseScenarios(fs.readFileSync(scenarioFile, 'utf8'))
  const cases = parsed.cases.filter(c => !options.caseFilter || c.title.toLowerCase().includes(options.caseFilter))
  if (!cases.length) throw new Error('No runnable cases matched.')
  options.out ??= fs.mkdtempSync(path.join(os.tmpdir(), `zkit-eval-${options.skill}-`))
  fs.mkdirSync(options.out, { recursive: true })
  options.userSkills = options.runner === 'codex' ? userSkillPaths() : []

  if (options.dryRun) {
    for (const item of cases) {
      for (let repeat = 1; repeat <= options.repeat; repeat++) {
        for (const variant of VARIANTS) {
          const name = `${item.slug}--${variant}-${repeat}`
          const workspace = buildWorkspace({ repo: options.repo, skill: options.skill, variant, ref: options.ref, dest: path.join(options.out, 'workspaces', name), caseSlug: item.slug })
          const command = options.runner === 'claude' ? claudeCommand({ model: options.runnerModel }) : codexCommand({ model: options.runnerModel, userSkills: options.userSkills, outputFile: path.join(options.out, 'scratch', name, 'last-message.txt') })
          console.log(`[${name}] skill ${workspace.hasSkill ? 'present' : 'absent'} in ${workspace.dir}`)
          console.log(`  ${render(command)}`)
        }
      }
    }
    console.log(`judge: ${render(judgeCommand({ runner: options.runner, model: options.judgeModel, outputFile: 'judge-message.txt' }))}`)
    for (const s of parsed.skipped) console.log(`skipped: ${s.title} (${s.reason})`)
    return 0
  }

  const tasks = cases.flatMap(item => Array.from({ length: options.repeat }, (_, i) => async () => {
    const result = await evaluateRun({ options, item, repeat: i + 1 })
    console.error(`${item.title} #${i + 1}: ${result.error ? `error: ${result.error}` : `baseline ${cell(result.baseline.pass)}, candidate ${cell(result.candidate.pass)}, preferred ${result.preferred}`}`)
    return { item, result }
  }))
  const results = await pool(tasks, options.concurrency)
  const caseResults = cases.map(item => ({
    title: item.title,
    runs: results.filter(r => r.item === item).map(r => r.result),
  }))
  const summary = summarize(caseResults)
  const reportFile = path.join(options.out, 'report.md')
  fs.writeFileSync(reportFile, report({ options, summary, skipped: parsed.skipped }))
  fs.writeFileSync(path.join(options.out, 'results.json'), JSON.stringify({ options: { ...options, userSkills: options.userSkills.length }, summary, skipped: parsed.skipped }, null, 2))
  console.log(`verdict: ${summary.verdict}`)
  console.log(`report: ${reportFile}`)
  return summary.verdict === 'drop' || summary.errors ? 1 : 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code }, error => {
    console.error(error.message)
    process.exitCode = 2
  })
}
