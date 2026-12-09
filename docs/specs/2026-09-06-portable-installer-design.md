# Spec: Portable Installer for `.ai`

- **Date:** 2026-09-06
- **Status:** Draft — two open decisions, see Open Decisions
- **Owner:** Anthony Jay Marquez
- **Related:** `docs/specs/2026-09-06-cross-agent-workflow-skills-design.md` defines
  the skills this installer deploys. That document owns skill content and canonical
  layout; this one owns getting all of `.ai` onto a machine.

## Problem

`.ai` holds the global instruction set (`AGENTS.md`, `rules/`) and will hold the
canonical skills (`skills/`). Deployment today is `sync.ps1`, which handles the
instruction files only, targets Claude Code only, and runs on Windows only.

Three gaps follow:

- **Machine.** A new machine has no single command that goes from nothing to wired.
- **Agent.** Claude Code and Codex read different paths with different mechanics, and
  only Claude Code is installed for.
- **OS.** `sync.ps1` uses `$env:USERPROFILE` and assumes Windows path handling.

## Goals

1. One command takes a machine from nothing to a fully wired instruction set and
   skill set, for both clients.
2. Runs on Windows, macOS, and Linux.
3. Reports what it did, and can report without doing anything.
4. Optionally wires a target repository.

## Non-Goals

- Authoring or editing rules or skills. The installer places files; it does not write
  their content.
- Managing MCP servers, connectors, or agent settings.
- Machine-to-machine sync. Delivery may give this for free; it is not a requirement.
- Uninstall. Orphan reporting is required; deletion is not.

## Constraints

Properties of the target clients, not choices. Getting one wrong makes the install
silently ineffective, which is the failure this spec exists to prevent.

### Claude instruction files must be copied

- Claude Code reads `~/.claude/CLAUDE.md`. **It must be a regular file.** Cowork
  desktop sessions skip a `~/.claude/CLAUDE.md` that is a symlink or hard link, and
  skip a symlinked `~/.claude/rules/` directory or rule file pointing outside the
  working directory.
- Claude Code also skips user-scope `@imports` resolving outside the session working
  directory, so the installed core cannot be a stub importing `.ai`.
- Therefore Claude instruction files are **copied**, and an existing linked
  `~/.claude/CLAUDE.md` is replaced with a regular file.

### Codex instruction files may be linked

The restriction above is Cowork's, and applies to Claude Code's paths only. No
equivalent restriction is known for `~/.codex/AGENTS.md`, where a symlink to the
source is **preferable**: it cannot go stale between installs.

The installer therefore applies symlink policy per target, not globally:

- `~/.codex/AGENTS.md` as a symlink resolving to the source is **current**. It is not
  replaced.
- A symlink there resolving to anything else is a **conflict**, reported and left
  untouched rather than overwritten.

Treating every symlink as wrong is a defect; it was found by running `--check`
against a real machine where this target was already, correctly, a link.

### Skills are symlinked

- Both clients support symlinked personal skill directories. The canonical directory
  is edited; client directories hold no copied content.
- Therefore skills are **linked**, not copied.

**This asymmetry is deliberate.** Instruction files are copied because Cowork refuses
links; skills are linked because a copy would let the deployed skill drift from the
canonical one. Anyone unifying the two mechanisms will break one of them.

### Paths

| Payload | Claude Code | Codex |
| --- | --- | --- |
| Global instructions | `~/.claude/CLAUDE.md` (copy) | `~/.codex/AGENTS.md` (copy) |
| Rules | `~/.claude/rules/**` (copy, recursive) | read on demand; no auto-load |
| Skills | `~/.claude/skills/<name>` (link) | `~/.agents/skills/<name>` (link) |

- `CLAUDE_CONFIG_DIR` relocates Claude Code's user configuration. When it is set
  and non-empty, every Claude Code path in the table resolves under that directory
  instead of `~/.claude`: `CLAUDE.md`, `rules/**`, and `skills/<name>`. Installing to
  `~/.claude` while a session reads another directory is the silently ineffective
  install this spec exists to prevent. A relative value resolves against the
  working directory. Codex paths (`~/.codex`, `~/.agents`) are unaffected.
- Claude Code honours `paths:` frontmatter. **Codex does not** — rule files are read
  only if the agent chooses to read them, so `~/.codex/AGENTS.md` must state where
  the rules are and that they are to be read when relevant.
- Codex treats its start directory as the project root. A file at `~/AGENTS.md` is
  loaded as project guidance and duplicates the global prompt. The installer must
  never create one.

### Windows symlinks

Creating a symlink on Windows requires Administrator or Developer Mode. When link
creation fails the installer **must report and stop for that skill**. It must not
fall back to copying: a copied skill still works on first run, then silently diverges
from the canonical directory the moment either is edited. A loud failure is correct;
a working copy is the dangerous outcome.

### Repository wiring

- Claude Code loads `CLAUDE.md` at a repository root or `.claude/CLAUDE.md`. A file
  under `docs/` loads only on demand when the agent reads something in `docs/`.
- A root `CLAUDE.md` containing `@docs/AGENTS.md` resolves inside the working
  directory and is not skipped.

## Behaviour

### `install` (default)

1. Resolve the source from the script's own location.
2. **Instruction files** — compare each source file to its destination by content
   hash; write only what differs; create parent directories; replace a linked
   `~/.claude/CLAUDE.md` with a regular file.
   Before replacing an existing regular file, save its original bytes next to it
   as a `.zkit-backup` file. Use a numbered suffix when a backup already exists.
   Report the backup path and leave the destination intact if backing up fails.
   Replacing an allowed symlink leaves its target untouched.
3. **Skills** — for each `skills/<name>`, ensure a symlink at both client paths
   targeting the canonical directory. If a destination exists and is not a link to
   that target, stop and report the conflict without overwriting.
4. Never create `~/AGENTS.md`.
5. Report every payload as written, current, missing-then-written, conflicted, or
   failed.
6. Report destination rule files and skill links with no counterpart in the source,
   without deleting them.

The targeted [CQRS retirement migration](2026-12-09-project-architecture.md)
archives that known retired rule outside the active rules tree while preserving
its bytes. Unrelated orphans still follow the report-only behavior above.

### `--check`

All comparisons, no writes. Exit 0 when everything matches, 1 when anything differs.
Suitable for a shell profile.

### `--skills-only`

Install the skills into both clients using the normal copy or link behavior.
This mode takes its source from `skills/` and leaves global instructions and rules
alone. With `--check`, it reports only skill status and makes no writes.
`--repo` requests project instruction files, so combining the flags exits with
code 2 before any writes.

### `--repo <path>`

1. Verify the path exists and is a repository.
2. Create a root `CLAUDE.md` containing `@docs/AGENTS.md` if none exists.
3. Write a `docs/AGENTS.md` skeleton if absent: stack, commands, module layout,
   deviations from global rules.
4. Never overwrite an existing project file. Report and skip.

## Acceptance Criteria

Each is observable. A test names the criterion it covers.

1. On a machine with no `~/.claude`, `~/.codex`, or `~/.agents`, one command produces
   `~/.claude/CLAUDE.md`, the full `~/.claude/rules/` tree, `~/.codex/AGENTS.md`, and
   a skill link under both `~/.claude/skills/` and `~/.agents/skills/`.
2. `~/.claude/CLAUDE.md` is a regular file. An existing symlink there is replaced by
   a regular file.
2b. A `~/.codex/AGENTS.md` symlink resolving to the source is reported current and is
   not replaced.
2c. A `~/.codex/AGENTS.md` symlink resolving elsewhere is reported as a conflict and
   left untouched.
3. Rule directory structure is reproduced: `rules/lang/csharp.md` arrives at
   `~/.claude/rules/lang/csharp.md`.
4. Each deployed skill path is a symbolic link whose target is the canonical
   directory, and `SKILL.md` hashes identically through all three paths.
5. When symlink creation fails, the installer reports the failure and exits non-zero.
   No copied skill directory is created.
6. `~/AGENTS.md` does not exist after any invocation.
7. Running twice writes nothing the second time and reports everything as current.
8. Editing one source file and re-running writes exactly that file.
9. `--check` writes nothing; exits 1 when anything differs, 0 when nothing does.
10. A rule file or skill link in a destination with no source counterpart is reported
    as an orphan and is not deleted.
11. A skill destination that exists and is not a link to the canonical directory is
    reported as a conflict and left untouched.
12. The same command sequence succeeds on Windows, macOS, and Linux, producing
    equivalent destination trees.
13. `--repo` on a repository with no root `CLAUDE.md` creates one containing
    `@docs/AGENTS.md`.
14. `--repo` on a repository that already has a root `CLAUDE.md` or `docs/AGENTS.md`
    modifies neither and reports both as skipped.
15. Every run prints a summary naming each payload and its outcome.
18. The installer preserves the previous contents of replaced instruction files,
    rules, and copied skills. An update preserves earlier backups. A fresh install,
    identical repeat install, and `--check` create no backups.
19. Replacing an instruction symlink or hard-linked file leaves the original
    target or other hard link intact.
20. `--skills-only` installs skills in both clients from a source with just
    `skills/` and leaves global instructions and rule files untouched, including
    on a bare machine.
21. `--skills-only --check` exits 1 for missing skills and 0 when skills are
    current, ignores instruction and rule drift, and makes no writes.
22. Combining `--skills-only` and `--repo` exits 2 and makes no writes to the home
    directory or repository.
23. In skills-only mode, a source without a `skills/` directory exits 2.
24. With `CLAUDE_CONFIG_DIR` set, `CLAUDE.md`, the rules tree, and Claude skill links
    are installed under that directory, nothing is written under `~/.claude`, Codex
    destinations stay under the home directory, `--check` and orphan reporting use
    the same directory, and the report names the Claude directory.
25. An empty `CLAUDE_CONFIG_DIR` behaves as if unset.
26. Copying a skill copies every file in its directory, including scripts and other
    non-Markdown assets, so a copied skill works the same as a linked one. A symlink
    to a regular file is copied as that file's contents. Any other link is reported
    as skipped.
27. An unrecognized argument, such as `--help` or a misspelled `--chek`, exits 2,
    names the argument and the accepted flags, and makes no writes. So does
    `--repo` or `--source` without a value.

## Open Decisions

**D1 — Delivery.** Undecided; the acceptance criteria hold either way.

- *Git repository.* `.ai` becomes a repo; install is clone plus one command. Gives
  history and machine-to-machine sync for free. Must be private: `docs/specs/`,
  `docs/plans/`, and future test results are not public material. Note the existing
  constraint recorded in `docs/plans/2026-09-06-createproj-skill.md`: the home
  directory is already a broad repository with unrelated state, and `.ai` must not be
  committed from there. Initialising `.ai` as its own repository resolves that, and
  is the substance of this decision.
- *Self-contained script.* One file, carrying or fetching the payload. Lowest
  friction to run once; no history, and updating means re-fetching.

Decide before implementation: it determines whether the installer needs a fetch step.

**D2 — Runtime.** Cross-OS rules out PowerShell 5.1.

- *PowerShell 7* runs on all three platforms and preserves most of `sync.ps1`. It is
  already the assumed runtime in the `createproj` plan and its validator.
- *Node* is present in both clients' ecosystems.
- *POSIX `sh` plus a `.ps1` twin* doubles the surface and the bugs.

Prefer a single implementation. PowerShell 7 is the incumbent; the decision is
whether to keep it.

## Risks

- **Codex gets weaker guarantees than Claude Code.** Without `paths:` support, rules
  are advisory. The installer cannot fix this; `~/.codex/AGENTS.md` must compensate by
  naming the rules and when to read them.
- **Copy-based instruction install drifts.** Mitigated by `--check` in a shell
  profile, not eliminated.
- **Orphans keep loading.** A rule deleted from the source stays live in the
  destination until removed by hand. Reported, not resolved.
- **A partial run leaves a mixed state.** Ordering is unspecified; a mid-run failure
  leaves some payloads new and some old.
- **Windows symlink privilege.** A machine without Developer Mode cannot deploy
  skills at all. This is a hard dependency of the linked-skills design, inherited
  from the cross-agent spec rather than introduced here.

## Out of Scope

Uninstall, machine-to-machine conflict resolution, per-agent rule subsets, and any
graphical interface.
