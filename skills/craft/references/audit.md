# Audit method

Find what makes an existing UI generic, broken, or hard to use, and report it
before changing anything.

## Scope

1. Agree on the pages or components in scope. Default to what the user named.
2. Render and exercise each one in the actual target runtime and relevant sizes,
   following the [platform checks](platforms.md), in light and dark themes when
   supported, and in each reachable state. Keep the screenshots
   outside the repository or in a git-ignored path; they are the evidence.
3. Without suitable target tooling, audit from the code only. Mark every finding
   unverified, omit screenshot paths, and do not describe how the page looks.

## Check

Walk each screen against these areas, and cite a slop rule ID from the
[slop catalogue](slop.md) when one applies:

- Task fit: use the brief and representative content to walk the primary job.
  Check whether hierarchy and interactions help it; a polished screen can still
  obstruct the task. Apply Craft's editorial review and state missing user evidence.
- Accessibility: contrast, accessible names, focus order and visibility, keyboard
  operation where applicable, platform semantics, text scaling, and reduced motion.
- Hierarchy: one focal point and one primary action per view.
- Layout and spacing: grid alignment and a single spacing and type scale.
- States: loading, empty, error, partial, and success all exist and read well.
- Adaptation: no overflow, clipped text, or unusable targets at supported viewport,
  device, or window sizes; safe areas and keyboard behavior work where applicable.
- Themes: both themes designed, not inverted.
- Copy: plain, specific, consistent, and in sentence case.
- Slop: every tell in the catalogue.

## Severity

- **P0:** blocks a task or excludes users, such as a missing label on a required
  control or a broken mobile layout.
- **P1:** degrades a core task or misleads, such as a missing error state or a chart
  that misstates the data.
- **P2:** visible quality problem, such as off-scale spacing or generic copy.
- **P3:** polish.

## Report

List findings from P0 down. Each finding has its severity, `file:line`, the slop
rule ID or area, what the user sees, the screenshot path, and the proposed fix.

Capture, check, and report before any edit, so the before screenshots show the
original UI. An audit request changes nothing and waits for the user to choose what
to fix. A request to unslop or fix reports the findings first, then fixes them in
the same turn, following the Build steps. After fixing, capture the same views
again, show before and after for each fixed finding, and run the project's checks
on the final version.
