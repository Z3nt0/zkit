# Craft skill

Craft builds, prototypes, and audits web UI so the result does not look generic or
machine-made. It works in any web stack and component library, and it proves its work
by rendering the UI and looking at it.

## Background

Agents default to the same interface: purple gradients, identical card grids, an icon
beside every heading, vague copy, and no empty or error states. They also report UI
work as done without seeing it render. Library-owner skills such as the official
shadcn skill cover component conventions but not design judgment, and no upstream
skill covers dashboards well. Craft owns the workflow and the behavior, and defers to
the library-owner skill or documentation for component APIs.

The behavior draws on ideas from pstack (experience first, exhaust the design space,
subtract before you add, prove it works, unslop) and on a survey of public UI skill
repositories. The skill states them in its own words.

## Decisions

- Scope is any web UI: React and Next.js, Vue, Svelte, Angular, Blazor, and plain
  HTML and CSS, with any component library or none. Native mobile and desktop UI are
  out of scope.
- Craft orchestrates rather than vendors. It uses an installed library-owner skill
  for component rules, otherwise the library's documentation for the pinned version.
- Anti-slop is the core. One catalogue of tells, each with a stable ID and an
  "instead" rule, applies while building and while auditing. A design system or the
  user may override a visual, structural, or copy tell, never an accessibility or
  data-accuracy rule.
- An existing design system or established pattern always sets the direction. With
  no precedent, Craft renders two or three throwaway variants and waits for the user
  to pick one.
- Proof means rendering in a real browser and looking at the screenshots. Craft adds
  no dependency for this. Without a browser tool, it reports the UI as unverified.

## Acceptance criteria

- **Discover.** Detect the framework, component library, tokens or theme, existing
  components, and neighboring screens before editing. Use an installed library-owner
  skill or the library's documentation for component APIs. Reuse an existing
  component first, then the library's stock component, then write a custom one.
- **Direction.** Match the existing design system or pattern when there is one. When
  there is no precedent, build two or three labeled variants behind one switcher in
  a scratch directory outside the repository or in a git-ignored path, capture and
  inspect each, recommend one, and wait for the user's pick. Say plainly that the
  prototype is throwaway.
- **Prototype only.** A request for a prototype uses the existing system when there
  is one, ends at the user's pick, and changes no production code unless the user
  also asked to build. Without a browser tool, the variants are marked visually
  unverified.
- **Build.** Remove only what the change makes dead, and list other removal
  candidates for the user instead of deleting them. Every added control earns its
  place. Build every state the view can reach: loading, empty, error, partial, and
  success, driven by typed mock data. Use semantic elements and design tokens. In
  a new app, define only the tokens the chosen direction needs. Ask before any step
  that adds a package. Check the result against the slop catalogue before showing it.
- **Dashboards.** Start from the questions the dashboard answers, then the metrics,
  then the layout. Give every number a unit, a period, and a comparison. Choose
  chart types by rule with the project's installed chart library, and ask before
  adding one. Handle partial, stale, and empty data. Keep shareable filters in the
  URL and sensitive values out of it.
  Format money from integer minor units at render. Bucket periods on the server in
  the reporting timezone and show it, and convert point-in-time UTC timestamps to
  the viewer's timezone at render.
- **Audit and unslop.** Each finding has a P0 to P3 severity, a `file:line`, the
  slop rule ID when one applies, and screenshot evidence. Capturing and inspecting
  never edits the UI. An audit request reports and waits. An unslop or fix request
  reports first, then fixes in the same turn and renders again to show before and
  after. Without a browser tool, findings come
  from the code and are marked unverified.
- **Proof.** Always run the project's build, lint, and tests on the final version,
  after the last edit. Before reporting UI
  work as done, render it in a real browser at a mobile and a desktop width, in
  light and dark themes when the app supports both, through each state in scope,
  and look at the screenshots. A small change captures the states and widths it
  affects. When a screenshot is blank, unstyled, or stale, check the capture before
  changing the UI. Without a browser tool, report the UI as unverified. Screenshots
  and prototypes stay outside the repository or in a git-ignored path.
- **Handoffs.** Matching a reference exactly or preserving a look through a
  migration goes to Mirror. Verifying a deployed journey goes to Proof.

## Out of scope

- Native mobile and desktop UI.
- Replacing or migrating an existing design system or theme.
- Pixel-parity work, which belongs to Mirror.
- Installing upstream skills, chart libraries, or test tooling without approval.
- Copying upstream skill text into zkit.

## Verification

Use the [behavioral scenarios](../../tests/skills/craft/scenarios.md) and the
[skill validator](../../tests/skills/craft/validate-craft.ps1). The prompt catcher
counts Craft cues and `$craft` commands, covered by `tests/prompt-stats.test.mjs`.
