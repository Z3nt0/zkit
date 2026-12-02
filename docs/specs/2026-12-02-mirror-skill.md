# Mirror skill

Mirror makes UI look exactly like a reference and proves it with image diffs. It
covers two requests: preserving a UI's look while its implementation changes, and
copying one page's look to another page after the user fixes the first.

## Acceptance criteria

- Use the repository's visual regression tooling and run it before editing. When
  none exists, stop before changing the UI, propose a harness, and ask before adding
  a dependency.
- Capture every reachable state and breakpoint in scope with deterministic input:
  fixed clock, seeded data, loaded fonts, and disabled animations.
- Treat the reference baseline, the harness, and its configuration as read-only.
  Never regenerate a baseline, raise the diff threshold, add masks, or restructure a
  component to make a diff pass. Ask when a baseline looks wrong.
- Preserve mode migrates shared primitives first, then one component at a time,
  and loops until each component's diff is zero.
- Copy mode reads the reference change as the spec, moves the shared part into one
  component when both pages should stay identical, keeps the target's data and
  behavior, diffs both pages rendered with the same fixture data, confirms the
  reference baseline still passes, and shows the target's before and after before
  updating its baseline.
- Report each component's diff result, the harness location and command, open
  baseline questions, and remaining work.

## Out of scope

- Choosing or installing a visual regression tool without approval.
- Visual redesign. Mirror matches an existing reference; it does not invent a look.
- Accessibility and behavior changes beyond what the reference change contains.

## Verification

`tests/skills/mirror/scenarios.md` holds the behavioral scenarios, and
`tests/skills/mirror/validate-mirror.ps1` checks the skill's structure and required
rules. The prompt catcher counts Mirror cues and `$mirror` commands, covered by
`tests/prompt-stats.test.mjs`.
