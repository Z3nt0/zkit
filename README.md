# .ai — Global AI Engineering Instructions

- `AGENTS.md` — the always-loaded core. Keep it under 200 lines.
- `rules/*.md` — detailed guidance, path-scoped via `paths:` frontmatter. Loads only
  when the agent touches a matching file.
- `archive/` — previous versions.
- `sync.ps1` — copies both into the locations Claude Code reads.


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

Canonical personal skills live in `%USERPROFILE%\.ai\skills\<skill>`. Do not edit a
client installation independently.

| Client | Personal skill path | Invocation |
| --- | --- | --- |
| Codex | `%USERPROFILE%\.agents\skills\<skill>` | `$<skill>` or `/skills` |
| Claude Code | `%USERPROFILE%\.claude\skills\<skill>` | `/<skill>` |

Each client path is a symbolic link to the canonical skill directory. Skill changes
therefore do not require `sync.ps1`; restart the client only when it does not detect a
new skill. `sync.ps1` remains responsible for Claude's copied global instructions and
path-scoped rules.
### Workflow skills

| Workflow | Codex | Claude Code | Purpose |
| --- | --- | --- | --- |
| Create a repository | `$createproj <overview>` | `/createproj <overview>` | Approve, document, scaffold, and verify a new project |
| Understand a repository | `$understandproj <task>` | `/understandproj <task>` | Produce a read-only, evidence-backed project model |
| Review changes | `$reviewchanges <target>` | `/reviewchanges <target>` | Review one working tree, commit, range, or pull request |

Invoke these from the specific saved project, not the home directory. For
`reviewchanges`, name exactly one target. Reviews and project-understanding runs are
read-only unless a later request separately authorizes edits.

### Skill maintenance and validation

Edit only `%USERPROFILE%\.ai\skills\<skill>`. Add a failing behavioral scenario under
`.ai\tests\skills\<skill>` before changing behavior, then run its validator and fresh
skill-enabled samples. Validate Claude's canonical skills directory with:

    claude plugin validate $HOME\.ai\skills --strict --json

Finally confirm both client directories are symbolic links to the canonical directory
and that corresponding `SKILL.md` hashes match. The Claude validator does not follow
skill symlinks, which is why validation targets the canonical parent directory.
# z-agentic
