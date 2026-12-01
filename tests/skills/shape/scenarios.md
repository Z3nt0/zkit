# Shape behavioral scenarios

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
