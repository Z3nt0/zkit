---
name: craft
description: Use when the user asks to build, prototype, or restyle a web UI screen, component, or dashboard, says a UI looks generic or AI-made, asks to unslop, polish, or audit a UI, or invokes Craft. Matching a reference exactly or keeping a look through a migration uses Mirror.
---

# Craft

Build web UI that looks deliberate, not generated, and prove it by looking at the
rendered result. Native mobile and desktop apps are out of scope. Pick the mode
from the request:

- **Build:** a new or changed screen or component. Follow every section.
- **Dashboard:** Build, plus the [dashboard method](references/dashboards.md).
- **Prototype:** explore directions only, with Discover and the
  [prototype method](references/prototype.md). Stop at the user's pick unless they
  also asked to build it.
- **Audit:** find and report slop in existing UI with Discover, Capture and inspect,
  and the [audit method](references/audit.md). "Audit" reports and waits. "Unslop"
  or "fix it" reports first, then fixes in the same turn.

Matching a reference exactly, or keeping a look through a migration, belongs to
Mirror. Verifying a deployed journey belongs to Proof.

## Discover

1. Read the stack before editing: framework, component library, styling system
   (theme, tokens, CSS variables, Tailwind config), existing components, and the
   neighboring screens. Never assume shadcn, Tailwind, or React.
2. For component APIs, follow the library-owner skill when one is installed, such
   as the official shadcn skill. Otherwise look up the library's documentation for
   the version the project pins.
3. Reuse an existing component first, then the library's stock component, then
   write a custom one.

## Set the direction

1. When a design system or an established pattern exists, match it and build.
2. When there is no precedent, such as a new app with no system or an interaction
   with no prior art, prototype first and wait for the user's pick. The prototype
   is throwaway. For a new app, define only the tokens the chosen direction needs.
3. Check every choice against the [slop catalogue](references/slop.md). A default
   look is not a direction.

## Build

1. Remove what this change makes dead. List other removal candidates for the user
   instead of deleting them.
2. Every control, option, and section you add earns its place. Ship fewer finished
   parts over more rough ones, and get the details right: alignment, spacing,
   feedback after each action, and transitions that explain a change.
3. Build every state the view can reach: loading, empty, error, partial, and
   success. Type the data contract first and drive each state with mock data of
   that type. Keep business rules out of presentation components. In React
   projects, also follow zkit's React and Next.js rule when it is installed.
4. Use semantic elements, labels, visible focus, and keyboard operation. Use the
   project's tokens and one spacing and type scale. No raw colors or one-off values.
5. Write copy that says what happens. Errors name the cause and the next step.
6. Ask before adding a package, including a component or chart that pulls one in.
7. Review the result against the slop catalogue, then capture and inspect it. Fix
   what is wrong or sloppy and capture again until it holds.
8. Run the project's build, lint, and tests on the final version, after the last edit.

## Capture and inspect

Capturing and inspecting never edits the UI.

1. Render the UI in a real browser with the tool the harness provides, or the
   project's existing browser tooling. Capture a mobile and a desktop width, light
   and dark themes when the app supports both, and every state in scope. For a
   small change, capture the states and widths it affects.
2. Look at each screenshot and note what is wrong or sloppy.
3. When a screenshot is blank, unstyled, or stale, check the capture before the UI:
   the server is running, the URL and route are right, the build finished, and
   styles, fonts, and data loaded.
4. Without a browser tool, report the UI as unverified. Never say it looks right
   without having seen it.
5. Keep screenshots and prototypes outside the repository or in a git-ignored path.
   Never commit them unless asked.

## Report

State what changed, the direction and why, the commands run on the final version
and their results, the states and widths captured with the screenshot paths, slop
rules fixed or left open, removal candidates, and anything unverified.
