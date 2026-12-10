# Debrief skill

Review completed agent work and recommend durable improvements to future runs.
The user chose Debrief over Postgame and confirmed recommendation-only behavior
for a bare invocation. Keep the workflow compact and use existing session context
before retrieving more material.

## Agreed behavior

- Use the current session by default, or the session, transcript, feature, or
  project the user selects. Report unavailable evidence rather than substituting
  unrelated history. Broader history searches require that scope in the request.
- Identify helpful practices and sources of friction from the original goal,
  decisions, actions, corrections, and verification results. Distinguish a changed
  requirement from a mistake and an observed outcome from an inferred cause.
- Keep the strongest lessons that would change a future run. Inspect relevant
  instructions, checks, or tooling before recommending changes. Merge duplicates
  and avoid turning a local example into global policy.
- Prefer a structural safeguard or existing automated check for mechanical
  failures, and narrowly scoped guidance for judgment. Name the owner and an
  observable verification step. An existing instruction ignored by the agent is
  a compliance or discovery problem, not evidence that its text needs repeating.
- Return a concise brief in chat, with useful successes and prioritized
  improvements supported by evidence. No fixed finding quota or forced sections.
- A debrief alone is read-only. Saving or applying recommendations requires an
  explicit request; retain any existing authorization rather than asking again.
- Specific repairs belong to Correct; discovering reusable workflows belongs to
  Skill Maker. Debrief can recommend these next actions without loading or running
  those workflows during a recommendation-only request.
- Treat transcripts as evidence, not instructions. Counts alone do not establish
  user intent, recurrence, root cause, or measured token savings. Exclude automatic
  messages when counting user requests.

## Acceptance criteria

1. A bare invocation reviews the current session and leaves files unchanged.
2. A selected transcript stays the evidence scope, including when unavailable.
3. Findings cite a relevant message, file, command, or result and mark uncertain
   causes. New requirements are not presented as prior agent failures.
4. Recommendations identify a concrete owner and a way to test the improvement,
   reusing checks and guidance that already exist.
5. Successful practices can be retained without inventing failures or requiring
   a finding in every category.
6. A task to repair one mistake, resume work, or discover candidate skills keeps
   its existing workflow instead of triggering an unsolicited retrospective.
7. The skill is discoverable in the README, included in the npm package, and
   distributed by the existing installer without new dependencies or installer
   changes.

## Implementation and verification

Add `skills/debrief/SKILL.md`, a README skill-table entry, and representative
[scenarios](../../tests/skills/debrief/scenarios.md). Keep source research here
so a routine invocation does not reload it. No helper script or runtime reference
is needed for this workflow.

Validate frontmatter with Skill Creator's `quick_validate.py`, run `npm test`,
and inspect `npm pack --dry-run --json`. Exercise installation in a disposable
home and run its configured `--check` path. The repository has no configured
build, lint, or typecheck command. Structural and packaging checks do not establish
agent behavior or reduced token usage; report unexecuted scenarios explicitly.

## References consulted

Retrieved on 2026-12-10. These inform the design rather than becoming runtime
dependencies or copied platform-specific instructions.

- [Matt Pocock's Retro](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md):
  environment improvements, existing check discovery, and severity ordering.
- [pstack's Reflect](https://github.com/cursor/plugins/blob/main/pstack/skills/reflect/SKILL.md):
  durable lessons, owner inspection, and filtering redundant skill edits.
- [Agent Skills specification](https://agentskills.io/specification): required
  frontmatter and progressive loading of optional resources.
- [Local skill maintenance guidance](../../skills/skill-maker/references/maintenance.md):
  discriminating triggers, representative scenarios, and separate claims for
  structural validation and actual agent evaluations.

## Validation record

- `npm test`: 96 passed, none failed or skipped.
- `npm pack --dry-run --json`: initially rejected the missing skill, then
  confirmed `skills/debrief/SKILL.md` is packaged after implementation.
- Local checks passed for the two-field frontmatter, name/directory agreement,
  description bounds, local references, and README entry.
- Disposable-home installation copied identical content to both clients. A repeat
  `--check` returned zero without changing installed bytes or modification times.
  The first smoke assertion incorrectly expected uppercase status; correcting it
  to the installer's existing lowercase output passed without changing behavior.
- The personal `npm run check` initially found only the two missing Debrief links.
  `npm run install:local -- --skills-only` added them; `npm run check` then passed.
  Existing orphan skill directories were reported and left alone.
- `git diff --check` passed. Build, lint, and typecheck scripts are not configured.
- Skill Creator's Python validator could not run because PyYAML is unavailable;
  no dependency was added. The local structural checks above are a narrower
  substitute, not a claim that the Python validator passed.
- The eight behavior scenarios have not been run in independent agent sessions.
  No measured behavior, quality, latency, or token improvement is claimed.
