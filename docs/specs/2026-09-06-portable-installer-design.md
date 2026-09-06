# Portable Agent Configuration Installer

- Status: Approved for review
- Date: 2026-09-06
- Repository: `Z3nt0/z-agentic` (private)
- Platform: Windows PowerShell 5.1+

## Objective

Distribute the canonical `.ai` engineering instructions and shared skills to other
Windows computers through a private GitHub repository. Installation, updates, and
removal must be deterministic, reversible, and limited to files owned by this system.

## Distribution Model

The private Git repository is cloned to `%USERPROFILE%\.ai`. GitHub CLI is the
required authentication mechanism. Installation verifies `gh auth status` before
accessing the repository and never accepts, stores, or logs a personal access token.

The default install selects the latest published GitHub release and checks out its
tag. `-Version <tag>` selects an explicit release. `-TrackMain` is an explicit
development mode that tracks `origin/main`; it is never the default.

## Components

### `install.ps1`

The installer:

1. Verifies Windows, PowerShell 5.1+, Git, GitHub CLI, and authenticated GitHub access.
2. Resolves the requested release or `main` without inventing a version.
3. Refuses to overwrite an existing unmanaged `%USERPROFILE%\.ai` directory.
4. When upgrading a recognized installation, delegates to update behavior.
5. Backs up each conflicting managed destination before replacing it.
6. Clones the repository into a temporary sibling directory and checks out the
   resolved commit before replacing the canonical installation.
7. Creates `%USERPROFILE%\.codex\AGENTS.md` as a symbolic link to `.ai\AGENTS.md`.
8. Creates Codex and Claude skill-directory symlinks for each canonical skill.
9. Runs `sync.ps1` so Claude receives a real `CLAUDE.md` and copied rules.
10. Installs one idempotent, marker-delimited drift-check block in the current-user
    PowerShell profile.
11. Writes an installation manifest and runs validation.

If symbolic-link creation is unavailable, installation stops with a clear instruction
to enable Developer Mode or run an elevated shell. It does not silently switch to
copies because that would change synchronization semantics.

### `update.ps1`

The updater requires a recognized manifest and a clean canonical Git working tree.
It resolves the requested release, explicit tag, or tracked `main`, fetches it, and
shows the transition before changing files. Local canonical edits cause a stop unless
the user explicitly chooses to preserve them outside the managed tree; `-Force` does
not discard Git changes.

After checkout, it reconciles the skill-link set, refreshes Claude copies through
`sync.ps1`, preserves unrelated client files, updates the manifest, and validates the
installation. A failure reports the last completed stage and backup location.

### `uninstall.ps1`

Uninstall reads the manifest and considers only recorded managed paths. A managed
link or copied file is removed only when its current target or hash still matches the
manifest. Modified paths are retained and reported unless `-Force` is supplied; even
then they are backed up first. The marker-delimited profile block is removed without
rewriting unrelated profile content.

The canonical `.ai` clone is retained by default so configuration and Git history are
recoverable. `-RemoveCanonical` moves it to backup rather than permanently deleting
it. Unrelated `.codex`, `.claude`, and `.agents` content is never removed.

## Ownership Manifest

`%USERPROFILE%\.ai-install.json` records:

- schema version;
- repository identity and URL;
- install mode (`release` or `main`);
- requested tag and resolved commit;
- installation timestamp;
- canonical path;
- backup root;
- managed links with expected targets;
- managed copied files with hashes;
- profile path and marker version.

The manifest contains no credentials. Scripts reject an unsupported schema version
instead of guessing migration behavior.

## Backup and Conflict Policy

Backups live under `%USERPROFILE%\.ai-backups\<UTC timestamp>\`. Paths retain their
relative user-profile layout. A backup index records original path, artifact type,
hash or link target, operation, and timestamp.

Directories or files not proven to be managed are never overwritten. Existing valid
managed links are reused. Conflicting files, incorrect links, and modified managed
copies are backed up before replacement. Broad recursive deletion is prohibited.

## Validation

`validate.ps1` is read-only and returns a non-zero exit code for any failed invariant.
It checks:

- canonical repository origin, selected mode, tag/branch, and resolved commit;
- global Codex instruction link target;
- Claude copied instruction and rule hashes through `sync.ps1 -Check`;
- all canonical skill links and `SKILL.md` hash equality for both clients;
- duplicate `%USERPROFILE%\AGENTS.md` absence;
- profile marker uniqueness and referenced script existence;
- manifest schema and managed-path containment within approved roots;
- Claude strict skill validation when Claude Code is installed.

Unavailable optional clients produce a clear skipped result. Missing required tools
or broken ownership invariants fail validation.

## Script Structure

Shared path resolution, hashing, backup, manifest, GitHub release resolution, link
management, profile-block management, and validation logic live in focused private
functions under `scripts/`. Entry-point scripts remain thin orchestration layers.
No module or dependency is introduced unless native PowerShell and installed Git/gh
cannot provide the required behavior.

## Release Workflow

1. Make and validate changes on `main`.
2. Run all installer tests in isolated temporary user-profile fixtures.
3. Create an annotated semantic-version tag such as `v1.0.0`.
4. Push the tag and publish a GitHub release.
5. On another computer, authenticate using `gh auth login`.
6. Bootstrap using a downloaded `bootstrap.ps1`, or clone the private repository and
   run `install.ps1 -Version v1.0.0`.

The README documents both bootstrap methods. Executing code downloaded from the
internet requires an explicit local review step; the documentation does not recommend
piping remote content directly into PowerShell.

## Testing

Pester tests run against temporary profile roots and local fixture repositories. They
cover clean install, rerun idempotency, release selection, `main` mode, unauthenticated
GitHub CLI, missing tools, unmanaged conflicts, backup restoration evidence, dirty
updates, added/removed skills, modified managed files, uninstall preservation, broken
links, and invalid manifests.

Integration tests may use the real installed tools but never mutate the developer's
actual profile. A manual smoke test on a disposable Windows account or VM is required
before publishing the first release.

## Out of Scope

- macOS or Linux installation;
- agents other than Codex and Claude Code;
- storing GitHub credentials;
- automatic remote repository creation;
- automatically publishing releases;
- silently deleting local changes or unrelated client configuration.
