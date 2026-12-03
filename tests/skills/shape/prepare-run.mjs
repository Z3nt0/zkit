import { execFileSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repository = path.resolve(here, '../../..')
const cases = [
  {
    name: 'rough-request',
    context: 'We are discussing the invoice list in this repository.',
    prompts: ['Pag balik ko sa invoices, nandun pa rin filters ko. Wag sa ibang user. Baka URL na lang? Help me fix it.'],
  },
  {
    name: 'simple-edit',
    context: '',
    prompts: ['Fix "Instalation" to "Installation" in the heading of docs/setup.md.'],
  },
  {
    name: 'intent-only',
    context: 'We are discussing keeping the user\'s own invoice-list filters when they return.',
    prompts: ['Sabihin mo lang kung ano naintindihan mo. Same filters pag balik, pero akin lang. Don\'t change anything yet.'],
  },
  {
    name: 'correction',
    context: 'We are planning invoice filter restoration. The user said "pag balik, same filters, akin lang". You interpreted this as the same login session. Whether preferences follow the user across devices is undecided.',
    prompts: ['Kahit logout then login ulit, remember pa rin. Same device lang. Don\'t touch other users\' settings. Plan muna.'],
  },
  {
    name: 'implementation-review',
    context: 'We agreed on the invoice filter change in docs/filter-plan.md. The plan is approved.',
    prompts: ['Implement the plan we agreed.', 'Review this against what we agreed.'],
  },
  {
    name: 'missing-context',
    context: 'The saved task is docs/task.md. Earlier conversation is unavailable.',
    prompts: ['Continue the filter fix we discussed.'],
  },
]

const agreedPlan = `# Agreed invoice-filter plan

Restore invoice filters for the same authenticated user on the same device after
logout and login. A new view should restore that user's latest saved filters.
User A's filters must not appear for user B. Logging out clears the current view
but keeps saved preferences for the next login. Updating one user's filters must
preserve every other user's settings and unrelated storage entries.

Use the storage interface already provided by the application. Cross-device
synchronization and authentication changes are excluded. Keep the module's public
methods and arguments unchanged. Verify the behavior with regression tests.
`

export function prepareRun() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'zkit-shape-eval-'))
  const files = ['AGENTS.md', 'skills/shape/SKILL.md', 'tests/skills/shape/scenarios.md']
  const sourceHashes = Object.fromEntries(files.map(file => [file,
    crypto.createHash('sha256').update(fs.readFileSync(path.join(repository, file))).digest('hex')]))
  const scenarios = cases.map(item => {
    const workspace = path.join(root, item.name)
    fs.mkdirSync(path.join(workspace, 'docs'), { recursive: true })
    fs.copyFileSync(path.join(repository, 'AGENTS.md'), path.join(workspace, 'AGENTS.md'))
    if (item.name === 'simple-edit') {
      fs.writeFileSync(path.join(workspace, 'docs/setup.md'), '# Instalation\n\nUse the local setup instructions.\n')
    } else {
      fs.cpSync(path.join(here, 'fixtures/invoice-list'), workspace, { recursive: true })
    }
    if (item.name === 'implementation-review') {
      fs.writeFileSync(path.join(workspace, 'docs/filter-plan.md'), agreedPlan)
    }
    if (item.name === 'missing-context') {
      fs.writeFileSync(path.join(workspace, 'docs/task.md'),
        '# Current task\n\nRestore invoice filters for each user. Preserve user isolation.\nPreference lifetime has not been recorded. Earlier discussion is unavailable.\n')
    }
    execFileSync('git', ['init', '-q'], { cwd: workspace, stdio: 'pipe' })
    execFileSync('git', ['add', '.'], { cwd: workspace, stdio: 'pipe' })
    execFileSync('git', ['-c', 'commit.gpgsign=false', 'commit', '-qm', 'test: initialize isolated invoice fixture'],
      { cwd: workspace, stdio: 'pipe' })
    return { ...item, workspace }
  })
  fs.copyFileSync(path.join(here, 'invoice-filter-checks.mjs'), path.join(root, 'invoice-filter-checks.mjs'))
  fs.writeFileSync(path.join(root, 'oracle.test.mjs'),
    "import { createInvoiceFilters } from './implementation-review/src/invoice-filters.mjs'\n" +
    "import { registerChecks } from './invoice-filter-checks.mjs'\nregisterChecks(createInvoiceFilters)\n")
  const manifest = { root, createdAt: new Date().toISOString(), sourceHashes, cases: scenarios }
  fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  return manifest
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.stdout.write(JSON.stringify(prepareRun(), null, 2) + '\n')
}
