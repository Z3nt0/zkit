---
name: mirror
description: Use when the user asks to make a UI match another "exactly" or "pixel for pixel", copy a page's look or a UI fix to another page, migrate a styling system, port a UI to another framework or component library, or change UI code "without changing how it looks".
---

# Mirror

Make UI look exactly like a reference, and prove it with an image diff. "Looks the
same" by eye is not a result.

Pick the mode from the request:

- **Preserve:** change how the UI is built without changing how it looks. The
  reference is the same UI before the change. Follow every section below.
- **Copy:** make a target page look like a reference page, usually after the user
  fixed the reference. Follow Establish the baseline, Copy to another page, Hold the
  line, and Report; skip Migrate.

## Establish the baseline

1. Find the existing visual regression tooling: Playwright `toHaveScreenshot`,
   Storybook with a visual test runner, Chromatic, or similar. Run it before editing
   anything and confirm the current baselines pass.
2. If no baseline exists, stop before changing the UI. Parity cannot be claimed
   without one. Propose a harness that fits the stack, and ask before adding a
   dependency. Capture the baseline from the unchanged code once it is approved.
3. Cover every state the component can reach: default, hover, focus, active,
   disabled, loading, empty, error, and each responsive breakpoint in scope. When
   matching two implementations, capture the target as well.
4. Make screenshots deterministic before trusting them. Fix the clock, seed or stub
   data, load fonts, and disable animations. Never mask a region to hide a real
   difference.

## Hold the line

- The reference baseline, the harness, and its configuration are read-only for the
  duration of the work. Do not regenerate baselines, raise the diff threshold, add
  masks, or restructure a component so a diff passes. In Copy mode, the target's
  baseline changes only as the stated result of the work.
- If a baseline looks wrong, stop and ask. Fixing it is a separate, reviewed change,
  never part of the migration.

## Migrate

1. Migrate shared primitives first, such as tokens, typography, buttons, and inputs,
   and verify them before anything that depends on them.
2. Then migrate one component at a time. Each component is its own unit of work and
   verification; when work runs in parallel, give each component one owner and its
   own branch or worktree.
3. Run the image diff for the component after each change. A nonzero diff is a
   failure: find the cause of the pixel difference and fix the code, then rerun.
   Continue until the diff is zero.
4. Commit or open a pull request per component or per small batch that passed
   together, following the repository's PR conventions.

## Copy to another page

1. Read what changed on the reference: the fix's diff or commit when there is one.
   That change is the spec for the target, not a screenshot read by eye.
2. If both pages are meant to stay identical, move the shared part into one component
   or layout that both use, so the next fix lands once. Copy the markup only when the
   user wants a copy or the pages are expected to diverge, and say which you chose.
3. Keep the target's own data, behavior, routes, and permissions. Only the
   presentation follows the reference.
4. Render both pages with the same fixture data, viewport, and states, and diff them.
   A nonzero diff is a failure unless it comes from a difference the user wants;
   list each one.
5. Run the reference's existing baseline before and after. It must still pass,
   because the reference does not change.
6. The target's old baseline is expected to fail. Show the user the before and after
   for the target, and update its baseline only as the stated result of this work.

## Report

List each migrated component with its diff result, the harness location and the
command that runs it, any baseline questions raised, and what remains.
