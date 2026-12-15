---
name: craft
description: Use when the user asks to plan a UI design, write a UI design specification, build, prototype, or restyle UI for web, native mobile, or desktop apps, says a UI looks generic or AI-made, asks to unslop, polish, or audit a UI, or invokes Craft. Matching a reference exactly or keeping a look through a migration uses Mirror.
---

# Craft

Build UI around the user's task, target platform, and a concrete design intent. Verify behavior
and inspect the rendered result; a working, polished screen still needs judgment
about whether it helps its user. Cover web, native mobile, desktop, and hybrid apps.
Pick the mode from the request:

- **Build:** a new or changed screen or component. Follow every section.
- **Dashboard:** Build, plus the [dashboard method](references/dashboards.md).
- **Design planning:** an explicit request for a UI design plan or specification.
  Use Discover, Set the direction, and Design handoff. Return the specification
  and open decisions, then stop before production code. Honor chat-only requests.
- **Prototype:** explore directions only, with Discover and the
  [prototype method](references/prototype.md). Stop at the user's pick unless they
  also asked to build it.
- **Audit:** find and report slop in existing UI with Discover, Capture and inspect,
  and the [audit method](references/audit.md). "Audit" reports and waits. "Unslop"
  or "fix it" reports first, then fixes in the same turn.

Matching a reference exactly, or keeping a look through a migration, belongs to
Mirror. Verifying a deployed journey belongs to Proof.

For UI work that changes system contracts or module boundaries, use the relevant
[architecture and design guidance](../../sdlc/architecture-and-design/README.md)
alongside the project's design records. Keep routine UI changes in the selected mode.

## Discover

1. Identify the target platform and read the relevant section of
   [platform guidance](references/platforms.md). Read the framework, component
   library, theme/tokens, existing components, and neighboring screens before
   editing. Never assume a web stack, shadcn, Tailwind, or React.
2. For component APIs, follow the library-owner skill when one is installed, such
   as the official shadcn skill. Otherwise look up the library's documentation for
   the version the project pins.
3. Reuse an existing component first, then the library's stock component, then
   write a custom one.
4. When a company or marketing website, style exploration, component usage, motion,
   or a UI review needs specialist guidance, consult the
   [recommended skills](references/recommended-skills.md).
   Load only relevant installed skills. Craft's procedure is complete without them.

## Set the direction

1. State the intended user, their primary job, what deserves attention first, and
   the interaction trade-off. Use the brief, domain content, and existing system
   to make these concrete; "modern" or "premium" is not a point of view. Carry
   these criteria into the build and final review. Reuse agreed decisions; ask
   only when a material product or design choice remains unresolved.
   Express the visual character through concrete choices in density, type,
   imagery, or motion grounded in the product and its human design standards.
   When a design system or an established pattern exists, reuse it directly in
   the selected mode. Use a supplied project or personal system when appropriate.
2. When there is no precedent, such as a new app with no system or an interaction
   with no prior art, prototype first and wait for the user's pick. The prototype
   is throwaway. For a new app, define only the tokens the chosen direction needs.
   If the request excludes prototypes or permits chat only, record unresolved
   visual choices and planned comparisons without building a prototype.
3. Check every choice against the [slop catalogue](references/slop.md). A default
   look is not a direction.

## Design handoff

For a new design system, multi-screen flow, or Design planning request, follow the
[design-engineering workflow](../../sdlc/architecture-and-design/design-engineering.md).
Save or update the applicable project-level design specification using existing
document paths, and link it from the project's instruction file. For a chat-only
request, keep the specification in chat. Small changes reuse the current design;
Audit and Prototype modes retain their existing output boundaries.

Record the design source, agreed tasks and direction, tokens/components, flows and
screen states, relevant motion, accessibility checks, and open decisions. Reference
authoritative theme files rather than duplicating their values. For an authorized
build, use the handoff during implementation and add actual verification evidence
afterward. A written specification or approved prototype does not prove the
production interface works. Design planning ends at the handoff.

## Build

1. Remove what this change makes dead. List other removal candidates for the user
   instead of deleting them.
2. Every added control, option, and section should help the intended task. Give
   content and actions priority by user need, then align spacing, feedback, and
   transitions with that hierarchy. Avoid an interchangeable layout chosen only
   because the component library makes it easy.
3. Build every state the view can reach: loading, empty, error, partial, and
   success. Type the data contract first and drive each state with mock data of
   that type. Keep business rules out of presentation components. In React web
   projects, also follow zkit's React and Next.js rule when it is installed.
4. Use the platform's semantic controls, accessibility APIs, and input conventions.
   Check labels, focus, keyboard, touch, and pointer behavior where applicable.
   Use the project's tokens and one spacing and type scale. No raw colors or
   one-off values.
5. Write copy that says what happens. Errors name the cause and the next step.
6. Ask before adding a package, including a component or chart that pulls one in.
7. Capture and inspect, then perform the editorial review below. Fix scoped issues
   and recapture the affected views. Report unmet criteria and unresolved design
   choices when they cannot be addressed within the authorized scope.
8. Run the project's build, lint, and tests on the final version, after the last edit.

## Capture and inspect

Capturing and inspecting never edits the UI.

1. Render and exercise the actual target using the harness's designated tools or
   permitted existing project tooling. Use a browser for web, a device/simulator/
   emulator for native mobile, and the running app for desktop. Follow the
   [platform checks](references/platforms.md), light and dark themes when supported,
   and every state in scope. For a small change, capture the states and sizes it
   affects. Respect harness restrictions on tool choice and session ownership.
2. Look at each screenshot and note what is wrong or sloppy.
3. When a screenshot is blank, unstyled, or stale, check the capture before the UI:
   the intended app/build and screen are open, rendering finished, and styles,
   fonts, and data loaded. For web, also check the server and URL.
4. Without suitable target tooling, report the affected UI and interactions as
   unverified. A browser sketch cannot verify native behavior. Never say it looks
   right without having seen it.
5. Keep screenshots and prototypes outside the repository or in a git-ignored path.
   Never commit them unless asked.

## Editorial review

After the working build, walk the primary task with representative domain content
against the design intent. Can the user find what matters, understand the next
action, and recover from a mistake? A clean screenshot and passing tests establish
different things from task fit.

Edit hierarchy, copy, and interactions where they obstruct that task. Remove filler
and clutter introduced by this change; report other removal candidates. Apply the
slop catalogue as a diagnostic, not a substitute for a product-specific direction.
Recheck affected states and run the final checks after edits.

Explain trade-offs that still need human judgment and leave the result editable
for that review. Do not claim user validation without observing users. Preserve
the existing system and scope; exploration belongs in the prototype workflow,
and exact-match work belongs to Mirror.

## Report

State what changed, the design intent and how the result serves it, remaining
human design decisions, the commands run on the final version
and their results, the target runtime, states and sizes captured with screenshot paths, slop
rules fixed or left open, removal candidates, and anything unverified.
When a design specification was created or updated, include its path, design
status, and the revision and coverage of any executed checks.
