# Craft skill

Craft builds, prototypes, and audits UI for web, native mobile, and desktop apps.
It follows the target platform, framework, and component system and verifies work
by exercising and inspecting the actual rendered interface.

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

- Scope includes web, native mobile, desktop, and hybrid UI, with any component
  library or none. Discover the actual rendering target before choosing controls,
  accessibility semantics, layout rules, or verification tools.
- Craft orchestrates rather than vendors. It uses an installed library-owner skill
  for component rules, otherwise the library's documentation for the pinned version.
- Anti-slop is the core. One catalogue of tells, each with a stable ID and an
  "instead" rule, applies while building and while auditing. A design system or the
  user may override a visual, structural, or copy tell, never an accessibility or
  data-accuracy rule.
- An existing design system or established pattern always sets the direction. With
  no precedent, Craft renders two or three throwaway variants and waits for the user
  to pick one.
- Verification uses the target runtime: a browser for web, a device/simulator/emulator
  for native mobile, and the running app for desktop. Craft adds no dependency for
  this. Missing target tooling leaves the affected UI unverified; a browser sketch
  does not verify a native interface.

## Acceptance criteria

- **Discover.** Detect the framework, component library, tokens or theme, existing
  components, and neighboring screens before editing. Use an installed library-owner
  skill or the library's documentation for component APIs. Reuse an existing
  component first, then the library's stock component, then write a custom one.
  Identify the platform and use its controls, input methods, accessibility APIs,
  navigation, and sizing conventions. Load the relevant platform guidance only.
  The shared React/Next rule must not infer web or Next.js capabilities from a
  `.tsx` file in a native project.
- **Direction.** Match the existing design system or pattern when there is one. When
  there is no precedent, build two or three labeled variants behind one switcher in
  a scratch directory outside the repository or in a git-ignored path, capture and
  inspect each, recommend one, and wait for the user's pick. Say plainly that the
  prototype is throwaway.
- **Design intent.** Before choosing a layout, express the intended user's job,
  the information or action that deserves priority, and the interaction trade-off
  in concrete terms from the brief, domain content, and existing system. A point
  of view includes visual character expressed through concrete choices in density,
  type, imagery, or motion, not a set of aesthetic adjectives. Reuse
  established decisions without introducing another approval gate for routine work.
- **Quality beyond completion.** Passing checks and polished screenshots do not
  establish that the interface helps its user. After building, walk the primary
  task with representative content against the stated intent. Edit hierarchy,
  copy, interactions, and added clutter where they obstruct that task. Recheck
  affected states after edits and report task-fit judgments separately from
  functional and visual verification. Leave unresolved human design decisions
  explicit rather than declaring subjective quality proven.
- **Exploration.** When exploration is requested or a new interaction has no
  precedent, consider a materially different interaction if it can improve the
  user's task. Explain the benefit and trade-off. Novelty does not authorize new
  features, inaccessible controls, changed requirements, or redesign of an
  established pattern. Exact-match work continues to use Mirror.
- **Prototype only.** A request for a prototype uses the existing system when there
  is one, ends at the user's pick, and changes no production code unless the user
  also asked to build. Without suitable rendering tools, the variants are marked
  visually unverified. Conceptual sketches cannot validate native interactions.
- **Build.** Remove only what the change makes dead, and list other removal
  candidates for the user instead of deleting them. Every added control earns its
  place. Build every state the view can reach: loading, empty, error, partial, and
  success, driven by typed mock data. Use platform semantics and design tokens. In
  a new app, define only the tokens the chosen direction needs. Ask before any step
  that adds a package. Check the result against the slop catalogue before showing it.
- **Dashboards.** Start from the questions the dashboard answers, then the metrics,
  then the layout. Give every number a unit, a period, and a comparison. Choose
  chart types by rule with the project's installed chart library, and ask before
  adding one. Handle partial, stale, and empty data. Keep shareable filters in the
  URL for web or existing navigation/state mechanisms for native apps; keep
  sensitive values out of shareable URLs and deep links.
  Format money from integer minor units at render. Bucket periods on the server in
  the reporting timezone and show it, and convert point-in-time UTC timestamps to
  the viewer's timezone at render.
- **Audit and unslop.** Each finding has a P0 to P3 severity, a `file:line`, the
  slop rule ID when one applies, and screenshot evidence. Capturing and inspecting
  never edits the UI. An audit request reports and waits. An unslop or fix request
  reports first, then fixes in the same turn and renders again to show before and
  after. Without suitable target tooling, findings come
  from the code and are marked unverified.
- **Proof.** Always run the project's build, lint, and tests on the final version,
  after the last edit. Before reporting UI
  work as done, render it in the target runtime using the harness's approved
  tools. Web checks cover mobile and desktop widths; native mobile checks cover
  relevant devices, text sizes, keyboard and navigation states; desktop checks
  cover relevant window sizes, focus, keyboard and pointer input. Check light and
  dark themes when supported and each state in scope. Inspect the screenshots.
  A small change captures the states and sizes it
  affects. When a screenshot is blank, unstyled, or stale, check the capture before
  changing the UI. Without target tooling, report the UI as unverified. Screenshots
  and prototypes stay outside the repository or in a git-ignored path.
- **Handoffs.** Matching a reference exactly or preserving a look through a
  migration goes to Mirror. Verifying a deployed journey goes to Proof.

## Out of scope

- Replacing or migrating an existing design system or theme.
- Pixel-parity work, which belongs to Mirror.
- Installing upstream skills, chart libraries, or test tooling without approval.
- Copying upstream skill text into zkit.

## Verification

Use the [behavioral scenarios](../../tests/skills/craft/scenarios.md) and the
[skill validator](../../tests/skills/craft/validate-craft.ps1). The prompt catcher
counts Craft cues and `$craft` commands, covered by `tests/prompt-stats.test.mjs`.

The design-intent, editorial-review, and interaction-exploration criteria were
added on 2026-12-09 from the user's six supplied principles: avoid Zombie UI,
distinguish done from good, define a point of view, encode intent, edit after
building, and explore better interfaces. Their behavioral scenarios are acceptance
cases, not recorded agent runs.

The user's scope correction on 2026-12-09 supersedes the original web-only scope
and native-app rejection scenario. Acceptance cases now cover native mobile,
desktop, platform-specific prototypes, and missing device tooling. Preserve web
coverage and existing Mirror/Proof handoffs.

For this update, `npm test` passed all 96 automated tests; the Craft PowerShell
validator, local Markdown link checks, `git diff --check`, package dry-run, and
installed-source drift check passed. The changed Craft files are included in the
package and already available through the installed skill links. No build, lint,
or typecheck scripts are configured at the package root. The optional system
Python validator could not start because PyYAML is missing; no dependency was
added. The new behavioral cases were not executed in fresh agent sessions, and
no UI was built or user-tested as part of this instruction update.

For the platform scope correction, the structure validator first rejected the
missing platform reference, then passed once it was linked and provided. The full
96-test suite, Craft validator, local links, package inclusion check, and whitespace
check passed again. The local installer refreshed the React/Next rule with a
backup, and its drift check passed. The Python validator remains blocked by missing
PyYAML. Native/mobile/desktop behavioral scenarios have not been executed; these
checks establish instruction structure and delivery, not runtime UI verification.
