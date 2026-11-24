# .ai — Global AI Engineering Instructions

- `AGENTS.md` — the always-loaded core. Keep it under 200 lines.
- `rules/*.md` — detailed guidance, path-scoped via `paths:` frontmatter. Loads only
  when the agent touches a matching file.
- `archive/` — previous versions.
- `sync.ps1` — copies both into the locations Claude Code reads.


## Distribution (GitHub Packages)

Published as `@z3nt0/ai-rules` to GitHub Packages. `publishConfig.registry` pins the
destination so a bare `npm publish` cannot reach npmjs.com.

**Visibility does not inherit from the repository.** A package scoped to a personal
account is **private on first publish**, and it stays private until someone changes
it by hand in the package's settings. A private repository does not make the package
private, and a public one does not make it public — the two are independent.

**Making a package public is irreversible.** It cannot be made private again. Verify
visibility on the package page after the first publish rather than assuming it.

Only `install.mjs`, `AGENTS.md`, `rules/`, `skills/` and this README ship.
`docs/`, `tests/` and `archive/` are excluded by both the `files` allowlist and
`.npmignore` — they reference internal repositories and must never reach a registry.
Check before publishing:

    npm pack --dry-run

### Publishing

One-time auth (a classic PAT with `write:packages`, or the web flow):

    npm login --scope=@z3nt0 --auth-type=web --registry=https://npm.pkg.github.com

Then:

    npm version patch      # or minor / major
    npm publish

### Installing on a new machine

GitHub Packages is authenticated even for reads, so a token is needed first. Put it
in `~/.npmrc` — never in the repository:

    @z3nt0:registry=https://npm.pkg.github.com
    //npm.pkg.github.com/:_authToken=<token with read:packages>

Then:

    npx @z3nt0/ai-rules

The installer detects that its source is an npm cache and **copies** skills rather
than symlinking them, since the cache is deleted afterwards and links would dangle.
Re-run it to pick up a new version.

### Working locally

In this checkout the source is durable, so skills are symlinked and edits take effect
immediately:

    npm run check          # report drift, write nothing
    npm run install:local  # deploy
    npm test               # 16 acceptance tests

### Without a token

`npx github:Z3nt0/z-agentic` installs straight from the repository using existing git
credentials, with no registry token. Useful on a machine where setting up `~/.npmrc`
is not worth it.

## How rules/ is organised

Folders group rules by **what decides whether they apply**, not by topic:

| Folder | Trigger |
| --- | --- |
| `always/` | nothing — no `paths:`, loads every session |
| `lang/` | file extension |
| `arch/` | project shape (globs match structural directories) |
| `fw/` | framework surface |
| `concern/` | subject matter |

A new rule goes in the folder matching its trigger, not its subject. A rule about
auth in React belongs in `concern/`, because what makes it load is the subject, not
the framework.

Keep `AGENTS.md` under 200 lines. When it is full, move a section into `rules/`
rather than letting it grow — the always-on budget is what governs adherence.

## Wiring

Claude Code reads `CLAUDE.md`, not `AGENTS.md`.

Do NOT wire this with a symlink. Cowork desktop sessions deliberately skip a
`~/.claude/CLAUDE.md` that is a symlink or hard link, and skip user-scope `@imports`
that resolve outside the session working directory. A symlink works in the CLI and
silently does nothing in Cowork. Copy instead, and re-run `sync.ps1` after edits.

### Global (all projects)

    pwsh -File sync.ps1

Copies `AGENTS.md` to `%USERPROFILE%\.claude\CLAUDE.md` and `rules\*.md` to
`%USERPROFILE%\.claude\rules\`.

### Per repository

    pwsh -File sync.ps1 -Repo C:\path\to\repo

Copies to `<repo>\.claude\CLAUDE.md` and `<repo>\.claude\rules\`. Project rules live
inside the working directory, so they load in every context including Cowork. This
is the most reliable option.

### Checking for drift

Because `sync.ps1` copies, the destination goes stale the moment you edit this folder
without re-running it. To detect that without writing anything:

    pwsh -File sync.ps1 -Check

It reports each file as ok, STALE, or MISSING, warns about orphaned rule files left
in the destination with no source here, and exits 1 if anything is out of date --
suitable for a shell startup check or a scheduled task.

### Catching drift automatically

`profile-snippet.ps1` holds a block for your PowerShell profile. It runs `-Check` at
shell start, stays silent when the deployed copy matches, and prints one line when it
does not:

    notepad $PROFILE     # paste the contents of profile-snippet.ps1

## Verifying it loaded

In a Claude Code session:

- `/context` — check the list under **Memory files**. If the file is not listed, the
  agent cannot see it.
- `/memory` — browse and edit the memory file locations.

`/memory` showing a path does not mean the file loaded. `/context` is the proof.

## Maintenance

- Anything that applies to every file goes in `AGENTS.md`.
- Anything that applies to one stack, layer, or file type goes in `rules/` with a
  `paths:` glob.
- If `AGENTS.md` passes ~200 lines, something in it belongs in `rules/`.
- Rules must be concrete enough to verify. "Use `decimal` for money" is a rule.
  "High cohesion" is a value, and agents cannot check it.

## Codex and repository placement

Codex loads `%USERPROFILE%\.codex\AGENTS.md` plus repository `AGENTS.md` files. It
does not use Claude's `paths:` frontmatter as a native path-scoping mechanism.

- Keep universal correctness and security invariants in the root `AGENTS.md`.
- Keep reusable detailed engineering policy in `rules/` as the canonical reference.
  Codex should read the applicable rule when a task depends on it; Claude deploys
  these files into `.claude\rules\` for automatic path-scoped loading.
- Do not create Codex skills for architecture, language style, database, security,
  infrastructure, or framework policy. These are standards, not optional workflows.
- Use existing Codex skills for operational workflows such as documentation lookup,
  brainstorming, planning, test-driven development, systematic debugging, review,
  and verification. Do not duplicate those workflows in `.ai`.
- Repository `AGENTS.md` files contain only project-specific architecture, commands,
  conventions, constraints, and domain rules. They must not copy these global rules.
- Do not place a second global `AGENTS.md` at `%USERPROFILE%\AGENTS.md`; when Codex
  starts from the home directory it loads that as project guidance and duplicates the
  global prompt.

Start Codex from the saved repository/project rather than `%USERPROFILE%`. This gives
instruction discovery a real Git root and prevents unrelated home-directory context
from being treated as a project.

## Shared skills

The four workflows use the [Agent Skills format](https://agentskills.io/specification).
Their canonical source is `skills/<skill>/` in this checkout, normally `~/.ai/skills/`.
The installer exposes each skill through two personal skill directories.

| Local harness | Personal skill path used by this installer | Check discovery |
| --- | --- | --- |
| Codex, including T3 Code's Codex provider | `~/.agents/skills/<skill>` | Open `/skills` |
| Claude Code | `~/.claude/skills/<skill>` | Look for `/<skill>` in the slash-command menu |
| OpenCode | `~/.agents/skills/<skill>` | Run `opencode debug skill` |
| GitHub Copilot CLI | `~/.agents/skills/<skill>` | Run `/skills list` in Copilot |
| Gemini CLI | `~/.agents/skills/<skill>` | Run `/skills list` in Gemini |

These paths apply to local sessions on the same machine. Gemini CLI's shared path
is [documented by Gemini CLI](https://geminicli.com/docs/cli/skills/).

`npm run install:local` links a durable checkout into both directories. Edit the
canonical skill and reload the harness if it still shows the old version. An `npx`
install from a package cache copies the files, so rerun that install to pick up edits.
`sync.ps1` handles Claude's global instructions and rules. Shared skill discovery
uses the skill folders above.

### Workflow skills

| Workflow | Codex and T3 skill mention | Claude Code slash command | Purpose |
| --- | --- | --- | --- |
| Create a repository | `$forge <brief>` | `/forge <brief>` | Confirm the project brief, framework, architecture, and scaffold plan before creating a repo |
| Understand a repository | `$scout <task>` | `/scout <task>` | Produce a read-only, evidence-backed project model |
| Review changes | `$inspect <target>` | `/inspect <target>` | Review one working tree, commit, range, or pull request |
| Implement and review | `$tango <task>` | `/tango <task>` in T3 | Have the current T3 provider implement and a second provider independently review |

Start the workflow in the relevant project directory. For `inspect`, name one
target. `scout` and `inspect` are read-only. `tango` requires T3 cross-provider
delegation. Codex and Claude review each other's work by default.

The new names replace `createproj`, `understandproj`, and `reviewchanges`.
On other machines, install the new version and review the installer's orphan
report for old skill directories. A local install can then be refreshed with
**Restart agent session** in T3.

### Skill maintenance and validation

Edit only `%USERPROFILE%\.ai\skills\<skill>`. Add a failing behavioral scenario under
`.ai\tests\skills\<skill>` before changing behavior, then run its validator and fresh
skill-enabled samples. Validate Claude's canonical skills directory with:

    claude plugin validate $HOME\.ai\skills --strict --json

For a linked install, confirm that both installed paths resolve to the canonical
skill directory. For a copied install, compare the deployed files with the source.
Run the relevant discovery check above after installing or moving a skill.
