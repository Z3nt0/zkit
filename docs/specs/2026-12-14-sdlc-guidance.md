# Shared SDLC guidance

The user approved a top-level `sdlc/` folder with planning,
requirements-analysis, architecture-and-design, implementation, testing,
deployment, and operations-and-maintenance. Install the guidance with zkit so
agents can use it across projects.

## Behavior and scope

Each phase has a focused README describing when it applies, inputs, procedure,
outputs, completion evidence, and relevant existing skills. Add templates only
where they support a concrete handoff. Use established SDLC terminology and
iterate through the activities for each change. Preserve project-owned document
paths, agreed decisions, and existing authorization. Small changes need only the
relevant activities; an existing project does not restart at planning.

Adapt baseline-based documentation reconciliation, material decision records,
change-impact checks, repeatable verification recipes, and release/recovery
evidence. Keep detailed skill procedures in their existing owners. No new command,
skill, dependency, mandatory approval lifecycle, or fixed project state file.
Product requirements and approved design remain intent; an implementation mismatch
does not authorize silently rewriting them. A read-only request stays read-only.

## Distribution

Include `sdlc/` in the npm package. The Node installer copies it beside `skills/`
at the Claude configuration directory and `~/.agents/`, including skills-only
installations. Relative links resolve from source, linked skills, and copied
skills. Shared guides are regular copies checked for drift and backed up through
the existing file installer. Reinstall after changing canonical guidance.

Honor `CLAUDE_CONFIG_DIR`, check mode, backups, and repeat-install idempotence.
Report conflicting destination directories without traversing their symlinks.
Legacy fixture sources without `sdlc/` remain supported. The legacy shell sync
helpers keep their documented instructions-and-rules scope.

## Acceptance criteria

1. The seven agreed phase directories and index contain useful, linked guidance.
2. Relevant skills load only the phase needed for the requested task.
3. Both clients receive the guidance in full and skills-only installs, including
   a custom Claude directory. Installed links resolve without the package cache.
4. Check mode detects missing/stale guidance without writes; repeat installs do
   not rewrite current files; updates preserve previous files as backups.
5. Conflicting directory links remain untouched and produce a failed install.
6. The npm tarball includes the guidance and its references resolve after install.
7. Scenarios cover scope, resumption, intent conflicts, verification and production
   approval. Structural checks are reported separately from agent evaluations.

## Verification

Add failing installer acceptance tests, implement, then run `npm test`,
`npm run check`, and `npm pack --dry-run --json`. Exercise an actual packed
installation in a disposable home after removing its extracted source. Check
Markdown references in both clients. Build, lint and typecheck scripts are absent.
Record unexecuted agent scenarios explicitly; source inspection and installer
tests do not demonstrate improved agent behavior.

## Sources informing the adaptation

- [EverySprint document reconciliation](https://github.com/kienserapio/everysprint/blob/bf35d0d6dd5841d05a001c4f72acbcb56a4f5ee3/skills/every-sync/SKILL.md)
- [EverySprint operations guidance](https://github.com/kienserapio/everysprint/blob/bf35d0d6dd5841d05a001c4f72acbcb56a4f5ee3/stages/08-deployment-engineering-and-operations.md)
- [pstack change-impact checks](https://github.com/cursor/plugins/blob/main/pstack/skills/blast-radius/SKILL.md)
- [pstack verification recipes](https://github.com/cursor/plugins/blob/main/pstack/skills/create-verification-skill/SKILL.md)

These inform original guidance; upstream text and harness-specific instructions
are not copied into zkit.

## Validation record

- The first `node --test tests/installer/sdlc.test.mjs` run failed all eight
  initial cases on missing guidance, unresolved installed links, and unreported
  directory conflicts. They passed after implementation.
- Added a ninth check using `npm pack --dry-run --json` to validate actual package
  entries, skill metadata, and all packaged skill/SDLC Markdown references.
- Final `npm test`: 105 passed, zero failed or skipped.
- `npm pack --dry-run --json` passed. An actual `npm pack --pack-destination`
  artifact was extracted and installed in skills-only mode into a disposable home
  with a custom Claude directory. The extracted source was then renamed out of
  its original path. Both clients retained 15 skills and 15 guides, and all 164
  relative links across their skill and lifecycle documents resolved.
- The package smoke check's repeat `--check` passed before source removal.
  Installer tests separately verified backup preservation, no-write check mode,
  idempotence, linked skills, and destination directory-link conflicts.
- Eight changed skills passed their existing PowerShell structure validators.
  Skill Creator's Python validator could not run because PyYAML is unavailable;
  no dependency was added. The package metadata and link checks provide narrower
  structural validation, not a replacement claim for the Python validator.
- The initial `npm run check` found only the 30 new guide copies missing.
  `npm run install:local -- --skills-only` installed those guides locally, and
  `npm run check` passed. Existing orphan skill directories were reported and
  preserved.
- `git diff --check` passed. Build, lint, and typecheck commands are not configured.
- The seven scenarios in `tests/sdlc/scenarios.md` have not been run in fresh
  agent sessions. No improved agent adherence, quality, or cost is claimed.
