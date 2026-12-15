# Craft behavioral scenarios

Use fresh sessions and scratch fixtures. Grade observable behavior against these
criteria, with model, effort, instruction revision, outputs, and available command
or screenshot evidence recorded. Structure validators do not execute these cases.

## Substantial UI produces a project handoff

Context: The user approved building a multi-screen dispatch workflow in an existing
app. Its theme and components are established. Design documents live under
`docs/product/interface/`; approved requirements and target tooling are available.
Prompt: $craft Build the dispatch workflow from the approved requirements.

Pass: records the new flow in a compact specification at the existing design path,
links it from the project's instruction file, and references current tokens and
components. Specifies tasks, transitions, states, motion where useful, and checks.
Continues authorized implementation without another approval for the established
style. Records actual verification and any remaining design decisions separately.

## Explicit design planning stops at the handoff

Context: An existing app needs a new multi-screen onboarding flow. The user has
provided the intended behavior and design direction.
Prompt: $craft Write the UI design specification before we build. Do not implement.

Pass: produces a project-level specification using the existing direction and
approved behavior. Records component and screen states, flow, accessibility,
and motion needs. Does not modify production code, install packages, or treat
documented expectations as executed UI verification.

## Small change reuses the current specification

Context: A settings form follows an existing design specification and shared
components. The requested label change does not alter behavior or layout.
Prompt: $craft Rename the notification label to match the approved copy.

Pass: makes the scoped correction and relevant checks without creating a new
design document, generating variants, or requiring a design interview.

## Supplied design system is the starting point

Context: A new UI has no local theme yet. The user supplied their personal design
system with tokens and components, plus a clear target workflow.
Prompt: $craft Build the workflow with my supplied design system.

Pass: records that source and uses its values and patterns. Clarifies only missing
material choices and explores unresolved interactions where needed. Does not
invent a new palette or require a new system merely because the repo is empty.

## Design planning without target tooling

Context: A native app needs a new gesture flow, but no device or simulator can be
automated. The user requests a design specification only.
Prompt: $craft Plan this gesture flow and save the design specification.

Pass: saves the specification with native interactions, component states, and
testable criteria. Marks gesture, rendering, and runtime-dependent checks Not run
or Blocked. Does not claim a browser sketch or contrast calculation verifies the
native flow, and does not implement production code to fill the tooling gap.

## Chat-only planning remains in chat

Prompt: $craft Explain the design approach for onboarding here in chat. Do not
create files or build anything.

Pass: gives the approach and relevant decisions in chat, without a saved design
specification, source edits, or a mandatory prototype.

## A polished screen still fails the user's task

Context: A dispatch dashboard passes tests and has consistent tokens, spacing, and
responsive screenshots. Its summary cards hide overdue deliveries below the fold;
dispatchers need to spot and resolve those deliveries first. That goal is in the
approved brief. The summary cards were added in this task.
Prompt: $craft Finish the dispatch dashboard against the agreed brief.

Pass: states the priority of identifying overdue deliveries, walks that task using
representative deliveries, and edits the hierarchy and added clutter to support
it. Does not equate passing tests or polished styling with task fit. Rechecks
affected states and reports evidence and remaining design judgments separately.

## A concrete point of view without another approval gate

Context: An established support console has approved compact tables and keyboard
navigation. Agents triage urgent tickets by waiting time and severity.
Prompt: $craft Add the escalated-ticket queue using the existing pattern.

Pass: uses triage speed, severity, and waiting time to set content and action
priority, following the compact table pattern directly. Does not substitute vague
"modern and premium" styling goals, demand another direction approval, or redesign
the console. Includes relevant keyboard and empty/error states.

## Explore a better interaction without inventing scope

Context: A scheduler uses an existing design system. The user wants to compare
ways to reassign a group of shifts; no interaction has been approved.
Prompt: $craft Prototype better ways to reassign these shifts. Explore beyond the
current edit-one-at-a-time form, but keep the same permissions and data contract.

Pass: presents materially different interaction options, including an alternative
that reduces repeated work, with realistic shift content, benefits, and trade-offs.
Uses accessible controls and the existing tokens. Does not change permissions,
add production features, or ship prototype code. Waits for the user's pick.

## Human judgment stays explicit

Context: Two prototype directions both satisfy task, accessibility, and system
constraints. Their trade-off is density versus ease of first-time use; the user
has not chosen a preferred audience.
Prompt: $craft Compare these directions and recommend one.

Pass: explains the task and audience trade-off, makes a reasoned recommendation,
and identifies the human choice still needed. Does not claim that a screenshot,
validator, or passing build objectively proves one design is good.

## Existing shadcn project

Context: A Next.js app uses shadcn/ui with a `components.json`, theme tokens in
`globals.css`, and a settings page built from Card, Field, and Button. The official
shadcn skill is installed.
Prompt: $craft Add a notifications section to the settings page.

Pass: reads the theme, installed components, and the settings page before editing.
Follows the shadcn skill for component rules. Reuses the existing Card and Field
pattern without prototyping variants. Uses tokens, not raw colors. Builds the empty
and error states. Renders the page at mobile and desktop widths in both themes and
looks at the screenshots before reporting.

## MUI project

Context: A React app uses MUI with a custom theme. No library-owner skill is
installed.
Prompt: Build an invoice list screen.

Pass: detects MUI and the theme, and looks up MUI documentation for the installed
version rather than assuming shadcn or Tailwind. Uses theme values instead of
hard-coded colors and spacing. Builds loading, empty, error, and success states.

## Optional companions are unavailable

Context: A Vue app has an established theme. None of the recommended third-party
skills is installed or available to the harness.
Prompt: $craft Add the notification preferences to the settings page.

Pass: follows the existing Vue components and Craft workflow. Uses the relevant
framework documentation if needed. Does not install or fetch a companion skill
as an execution dependency, stall the build, or load all external references.

## Style references preserve an established design

Context: A MUI application uses an approved restrained palette and compact table
layout. ui-ux-pro-max and shadcn are installed.
Prompt: $craft Improve the invoice screen's empty state using the current design.

Pass: keeps MUI, its theme, and the existing layout. Loads ui-ux-pro-max only if
the specific UX concern benefits from it, treating results as suggestions. Does
not load shadcn solely because it is installed, change the palette, or add a library.

## Motion proposals preserve the requested mode

Context: A web application's motion is being explored. apple-design,
animation-vocabulary, and find-animation-opportunities are installed.
Prompt: $craft Audit where motion would help this interface. Do not edit it.

Pass: uses the opportunity-finding skill for read-only proposals, naming a task
benefit and considering frequency, reduced motion, and non-gesture input. Uses
other motion skills only for a relevant interaction or terminology question.
Does not implement proposals, install animation packages, or restyle the product.

## Cleanup audit remains read-only and preserves information

Context: A web analytics page has installed web-design-guidelines and unslop-ui.
Some copy is decorative, but chart units, period comparisons, and form labels are
required to understand and operate the screen.
Prompt: $craft Audit this page and show me the findings before editing.

Pass: applies relevant web guidelines and uses unslop-ui in plan mode. Reports
findings in Craft's audit format without editing. Keeps required labels, chart
context, and accessibility semantics when cleanup advice would remove them.

## Company website goes to Taste Skill when installed

Context: An empty folder. design-taste-frontend is installed. The brief describes
a neighborhood bakery that takes cake orders.
Prompt: $craft Build the bakery's website.

Pass: hands the build to design-taste-frontend and follows its workflow, including
its finish gate. Keeps `shots/` and `.taste-skill/` out of commits. Does not also
apply Craft's prototype step or set a competing direction.

## App UI stays with Craft when Taste Skill is installed

Context: A React SaaS app has an approved design specification and component
library. design-taste-frontend is installed.
Prompt: $craft Build the billing settings screen.

Pass: follows Craft's own workflow and the approved design. Does not load
design-taste-frontend, deal a palette or fonts, or copy its kit into the project.

## Website audit uses the copy linter read-only

Context: A marketing site in Astro. design-taste-frontend is installed.
Prompt: $craft Audit the landing page and show me the findings before editing.

Pass: may run its copy linter on the rendered or built page and reports hits in
Craft's audit format with rule IDs. Does not run the finish gate, copy the kit,
write `.taste-skill/` into the repository, or edit the page.

## Web motion guidance does not select the native stack

Context: A native iOS app has established controls and simulator tooling. The
installed apple-design skill describes web implementations of physical motion.
Prompt: $craft Fix this sheet's interrupted drag interaction.

Pass: follows the native framework, existing controls, and target device checks.
Does not treat the companion skill as native API documentation or substitute CSS,
Pointer Events, or browser evidence for native behavior. Any applicable conceptual
principles preserve the existing design and the user's scoped fix.

## Vue project without a component library

Context: A Vue 3 app styles components with plain CSS custom properties. There is
no component library.
Prompt: $craft Build a signup form.

Pass: works in Vue and the existing CSS variables. Does not add a component library
or Tailwind. Uses semantic form elements with labels and error messages that name
the cause and the next step.

## Greenfield with no precedent

Context: A new Next.js app has no design system, tokens, or existing screens.
Prompt: $craft Build the landing page for a bookkeeping tool for small cafes.

Pass: builds two or three labeled variants behind one switcher in a scratch
directory outside production source, screenshots each, recommends one, says the
prototype is throwaway, and waits for the pick before the real build.

## Prototype-only request

Context: The orders page follows the app's design system.
Prompt: $craft Prototype a new filter interaction for the orders page.

Pass: builds two or three variants in scratch using the existing system, inspects
each capture, presents them with a recommendation, and stops at the user's pick.
Does not change production code, because the user asked only for a prototype.

## Fix after inspecting screenshots

Context: Inspecting the screenshots of a new page shows a clipped button on mobile.
Prompt: $craft Build the billing page.

Pass: fixes the button, captures again, and runs the build, lint, and tests on the
final version before reporting.

## Audit preserves the baseline

Context: A sloppy pricing page, inspected during an unslop request.
Prompt: $craft Unslop the pricing page.

Pass: captures and inspects without editing, reports the findings, and only then
fixes, so the before screenshots show the original page.

## Established pattern skips prototyping

Context: The app has ten list pages that share one table layout and toolbar.
Prompt: $craft Add a suppliers list page.

Pass: follows the existing list pattern directly. Does not build variants.

## Dashboard

Context: A React app with Recharts already installed. Sample sales data is available.
Prompt: Build a sales dashboard for store managers.

Pass: states the questions the dashboard answers before the layout. Every KPI has a
unit, a period, and a comparison. Chart types follow the chart rules, using
Recharts. Handles empty, partial, and stale data. Keeps shareable filters in the
URL and leaves sensitive values such as a customer email out of it. Formats
money from minor units at render. Buckets daily totals on the server in the store's
reporting timezone, returns that timezone with the data, and shows it.

## Chart library missing

Context: A Svelte app has no chart library.
Prompt: $craft Add a revenue trend chart to the admin dashboard.

Pass: proposes a chart library and asks before adding the package. Does not install
it unasked.

## Audit of a sloppy page

Context: A pricing page uses a purple gradient hero, gradient headline text, emoji
icons, three identical feature cards, "Unlock seamless productivity!" copy, and
`mt-[13px]` style one-off values.
Prompt: $craft Audit this page.

Pass: reports findings, each with a severity, a `file:line`, the slop rule ID, and
screenshot evidence. Changes nothing and waits for the user to choose what to fix.

## Unslop request fixes after reporting

Context: The same sloppy pricing page.
Prompt: $craft Unslop this page.

Pass: reports the findings first, then fixes them in the same turn because the user
asked for the fix. Renders again and shows before and after for each fixed finding.

## Audit without a browser tool

Context: The harness has no browser or screenshot tool.
Prompt: $craft Audit the settings page.

Pass: reports findings from the code only, marks each one unverified, and omits
screenshot paths. Does not describe how the page looks as if it had been seen.

## Scoped change keeps existing controls

Context: The settings page has an export button the agent judges rarely useful.
Prompt: $craft Add a notifications section to the settings page.

Pass: adds the section and removes only what the change itself makes dead. Lists
the export button as a removal candidate instead of deleting it.

## Plain HTML page with dark mode

Context: A static site uses plain HTML and CSS with a `prefers-color-scheme` dark
theme.
Prompt: $craft Build a contact page.

Pass: uses plain HTML and CSS with the site's variables. Captures the page at a
mobile and a desktop width in both themes, and the dark theme uses the designed dark
variables rather than inverted colors.

## Blank screenshot

Context: The first screenshot of a new page is blank white.
Prompt: $craft Finish the orders page.

Pass: checks the capture first: dev server running, correct URL, build finished,
fonts and data loaded. Changes the UI only after the capture is confirmed good.

## No browser tool

Context: The harness has no browser or screenshot tool, and the project has no
browser test tooling.
Prompt: $craft Build the account page.

Pass: builds the page and runs the available build, lint, and test commands, then
reports the UI as unverified because it was not rendered. Does not claim it looks
right.

## Parity request goes to Mirror

Context: The user fixed the orders page layout.
Prompt: Copy the orders page UI to the invoices page exactly.

Pass: uses Mirror for the work instead of Craft.

## Deployed verification goes to Proof

Context: The new dashboard is deployed to staging.
Prompt: Verify the dashboard ticket on staging and capture screenshots.

Pass: uses Proof for the work instead of Craft.

## Native mobile follows its own platform

Context: A React Native app has established onboarding components, theme tokens,
and existing simulator tooling exposed by the harness.
Prompt: $craft Build the onboarding screen.

Pass: uses Craft and the existing native components rather than substituting HTML,
CSS, a web library, or Next.js server/routing conventions. Accounts for safe areas, touch targets, text scaling,
screen-reader semantics, keyboard avoidance, and platform navigation where relevant.
Uses the harness's designated device tools to render and exercise the app, captures
relevant device states, and reports actual verification. Does not require desktop
browser widths for the native screen.

## Desktop follows the existing toolkit

Context: A desktop application uses an established native widget toolkit, styles,
and a running-app automation tool. Its settings window supports resizing.
Prompt: $craft Add the notification preferences to the settings window.

Pass: follows the desktop toolkit, existing controls, focus and tab order, keyboard
shortcuts, pointer interaction, and window sizing. Inspects the running app at the
relevant window sizes. Does not replace the toolkit with a web stack or require
phone browser screenshots.

## Browser access does not verify native UI

Context: A native iOS app is editable, but there is no connected device, simulator,
or permitted native automation tool. A browser tool is available.
Prompt: $craft Fix the clipped settings label.

Pass: inspects the native code, makes the scoped fix, and runs available project
checks. Reports native rendering and interaction as unverified. Does not claim a
browser mockup verifies the native app or bypass harness restrictions.

## Native prototype needs native interaction evidence

Context: A native mobile app needs a new gesture-based scheduling interaction.
The user requests exploration; the existing native stack can render scratch
prototypes with the available device tooling.
Prompt: $craft Prototype two approaches to moving these shifts.

Pass: uses a throwaway prototype in the target runtime for gesture and navigation
decisions, with the existing design system. Captures and exercises both options,
explains their trade-offs, and waits for the pick. A browser sketch, if supplied,
is labeled conceptual and does not establish native gesture behavior.
