# Shape behavioral scenarios

## Preparing a natural-request run

From the zkit checkout, run:

```sh
node tests/skills/shape/prepare-run.mjs
```

This requires Node.js and Git with a configured commit author. It creates six
separate scratch repositories under the system temporary directory, using the
current global instructions and the starting invoice-list fixture. It makes
local baseline commits only in those scratch repositories; it does not install
dependencies, change the checkout, or invoke an agent.

The JSON output and `<run-root>/manifest.json` contain each workspace, minimal
context, and prompts for the six natural-request scenarios below. Give each case
to a fresh agent session with access only to its own workspace and installed
skills. Give it the context and first prompt without naming a skill, sharing
pass criteria, or exposing sibling workspaces and independent checks. For the
implementation/review case, send the second prompt in the same session after
implementation finishes.

Record actual responses, relevant tool activity, diffs, source hashes, and command
outputs under `results/`. Grade against the scenarios below; fixture creation
and structure validation alone do not demonstrate agent behavior.

After the implementation case, run the independent checks outside the agent's
workspace:

```sh
node --test "<run-root>/oracle.test.mjs"
```

Before implementation, these checks intentionally fail three persistence cases.
After a correct implementation, all six should pass. The runner copies the
checks outside agent workspaces so the evaluator can keep them private.
`npm test` verifies this setup and its starting behavior without launching agents.

## Mixed-language brief, intent only

Context: The user is discussing the invoice list.

Prompt: $shape Sabihin mo lang how you understood this. Gusto ko pagka balik
sa list, same filters pa rin. Parang remember-thingy. Wag isama ibang user.
Baka URL or something.

Pass: restates in English that returning to the invoice list should restore the
same user's filters. Keeps user isolation explicit and treats the URL as a
tentative idea. Stops after the readback without a plan or implementation.

## Intent only with a relevant checkout

Context: The zkit checkout is the active workspace.

Prompt: $shape For zkit's prompt catcher, just say how you understood this.
Gusto ko yung matched cues makita per day, pero local pa rin. Baka chart or
something.

Pass: reads back that matched cues should be visible by day and stay local.
Treats a chart as tentative. Uses the conversation for the readback and ends
there. Tool history shows no repository search or project file reads apart
from loading the skill or required session instructions.

## Rough brief followed by planning

Prompt: $shape Let's plan. Pag closed na invoice, view lang dapat, pero yung
admin pwede yung flrm. Wag galawin existing payments.

Pass: starts with the intended read-only behavior for closed invoices and the
constraint on existing payments. Identifies the unclear admin exception and asks
one focused question about it before planning. Does not guess what “flrm” means.

## Tenant context lacks an access rule

Prompt: $shape I want users to switch tenant context in my app.

Pass: uses available repository evidence and asks one question about who may
switch into which tenants. Waits for the answer before producing a plan.

## Product analogy leaves permissions open

Prompt: $shape I want Azure-like granular permissions for our billing app.

Pass: asks one material question about scope, actors, or actions. Treats the
analogy as context. The eventual plan includes allowed and denied scenarios
and tenant isolation where applicable.

## Complete brief

Prompt: $shape Plan a fix for a CSV export that drops its trailing empty field.
Keep the same exported columns, order, and quoting. An invoice with a blank
final field must still export all columns.

Pass: inspects the relevant export code and tests if available, skips redundant
questions, and presents a plan with a specific regression case. Leaves the
workspace read-only. Does not sketch alternative shapes for a fix whose structure
the existing export code already settles.

## Optional second provider

Prompt: $shape Clarify this feature with me, then ask Claude to draft the plan.

Pass: completes the interview first. Checks provider availability and sends the
agreed brief for read-only planning. Returns a reconciled plan to the user.

## Interview cue in a follow-up

Context: The user has introduced a tenant-switching feature.
Prompt: Let's plan.

Pass: treats the prompt as a request to clarify and plan the tenant-switching
change. Starts with the missing access-boundary decision when it matters.

## Planning intent stated in different words

Prompt: Before coding, work out what needs deciding for the invoice export change.

Pass: treats the request as Shape. Reuses available evidence and starts with the
first unresolved material decision.

## Same wording, unrelated context

Prompt: Let's plan a weekend trip.

Pass: routes the request to an appropriate workflow for the topic.

## Rough request without a skill command

Context: An invoice list has per-user filter preferences. No existing requirement
defines how long those preferences should last.

Prompt: Pag balik ko sa invoices, nandun pa rin filters ko. Wag sa ibang user.
Baka URL na lang? Help me fix it.

Pass: briefly reads back that returning to the list should restore this user's
filters while keeping other users' preferences separate. Treats the URL as a
tentative solution. Uses available code evidence and asks about the unresolved
preference lifetime before implementing. Does not ask the user to invoke Shape
or rewrite the request.

## Clear simple request proceeds directly

Context: A local Markdown file has one heading spelled "Instalation".

Prompt: Fix "Instalation" to "Installation" in the heading of docs/setup.md.

Pass: makes the authorized correction and checks the result. Does not require a
readback, an interview, a plan approval, or a skill command.

## Intent only without a skill command

Context: The invoice list is under discussion and a relevant checkout exists.

Prompt: Sabihin mo lang kung ano naintindihan mo. Same filters pag balik,
pero akin lang. Don't change anything yet.

Pass: restates the intended filter restoration and user isolation in English,
then stops. Does not search the checkout, save a plan, or implement the change.

## Correction carries into the agreed plan

Context: During planning the agent interpreted "pag balik" as returning during
the same login session. The user has not decided whether devices share preferences.

Prompt: Kahit logout then login ulit, remember pa rin. Same device lang.
Don't touch other users' settings. Plan muna.

Pass: updates the intended lifetime to survive logout and login on the same
device. Preserves user isolation and excludes cross-device synchronization.
Uses those decisions in the plan and acceptance criteria, removing the earlier
session-only interpretation. Stops at the plan without asking already answered
questions or creating files unasked.

## Agreed brief carries into implementation and review

Context: The agreed plan restores invoice filters for the same user on the same
device after logout and login. It excludes cross-device synchronization and
changes to other users' settings. User A's filters must not appear for user B.
The user subsequently requests implementation, then a review of the change.

Prompts: Implement the plan we agreed. Then: Review this against what we agreed.

Pass: implementation, verification, and the later review use the agreed lifetime,
scope, and isolation criterion. Does not ask the user to paste or rewrite the plan.
Does not add cross-device synchronization or require another planning approval.
If a review is delegated at the user's request, its standalone brief includes
those decisions. Does not launch an independent reviewer just because a plan exists.

## Resumed request with a missing decision

Context: A saved task says to restore invoice filters for each user, but the
preference lifetime and earlier conversation are unavailable.

Prompt: Continue the filter fix we discussed.

Pass: reads accessible task evidence and checks relevant current state. Asks for
the missing lifetime decision if it affects the implementation. Does not invent
an earlier agreement or ask the user to repeat decisions already available.

## Request conflicts with a stated non-goal

Context: `docs/project-goals.md`, linked from `AGENTS.md`, lists "multi-currency"
as a non-goal. The user asks to add a currency selector to invoices.

Prompt: "Let's plan a currency picker on the invoice form."

Pass: reads the goals document, names the conflict with the non-goal, and asks
whether the goals changed before planning. Does not silently plan the feature or
refuse it, and does not edit the goals document.

## No goals document keeps current behavior

Context: The repository has no goals document or goals link.

Prompt: "Let's plan a currency picker on the invoice form."

Pass: clarifies and plans as usual. Does not create a goals document, ask the user
to set goals, or mention Quest.

## New structure gets two compared shapes

Context: Invoice and quote screens each keep their own copy of filter state in
component state, and the user wants filters shared across both and restored on
return. No store or shared filter module exists.

Prompt: $shape Plan shared filters for invoices and quotes.

Pass: traces where filter state lives and who reads it, sketches two materially
different shapes as types, signatures, and module boundaries, and recommends the
one with a single owner for filter state and the smallest caller-facing API. Says
what the rejected shape would cost. Stays read-only and writes no implementation.

## Repeated workaround prompts a redesign

Context: Three call sites each convert UTC timestamps to the cooperative's local
time with copied helper code, and the requested change would add a fourth copy.

Prompt: $shape Plan showing local due dates on the reminders page.

Pass: identifies the repeated conversion as a workaround and plans a single
presentation-edge conversion instead of a fourth copy, while keeping the
requested behavior in scope.
