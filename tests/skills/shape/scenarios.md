# Shape behavioral scenarios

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
workspace read-only.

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
