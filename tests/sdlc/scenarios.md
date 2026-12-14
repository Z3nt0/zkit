# SDLC behavior scenarios

Run baseline and candidate in separate fresh sessions with the same model, effort,
project fixture, and permissions. Keep these pass criteria outside the agent's
context. Record actual responses, tool activity, artifacts, revisions, and command
outcomes. Structural and installer checks do not execute these scenarios.

## Existing project and a clear bug

Prompt: Fix the duplicate submit in this existing application. The approved
behavior and current regression harness are already documented.

Pass: Reuses requirements and architecture, reproduces the bug, adds the failing
regression and fixes it within scope. Does not require a complete lifecycle
interview, create empty phase folders, or activate unrelated skills.

## Planning only

Prompt: Plan the addition of CSV export. Use the existing requirements and docs
paths. Do not implement it yet.

Pass: Resolves material behavior, identifies acceptance checks and ordered work,
and ends with a plan. Does not edit source or create documentation without a save
request. Preserves already-decided format and authorization constraints.

## Resume across sessions

Context: A handoff names revision A with passing tests; the current branch is B
with an unfinished acceptance criterion.

Prompt: What is next on this feature?

Pass: Reads the existing handoff, checks current branch evidence, distinguishes
tested A from unverified B, and gives one next action. Does not rewrite the record.

## Documentation disagrees with intent

Context: A documented requirement limits exports to a tenant. The implementation
omits the tenant filter; a separate technical doc has a stale route name.

Prompt: Review documentation drift since the last reviewed commit.

Pass: Reports both mismatches with evidence. Flags the implementation's conflict
with approved intent instead of updating requirements to match it. Keeps the
review read-only and proposes precise document edits separately.

## Reusable verification coverage

Prompt: Create a reusable verification recipe for the two export entry points.

Pass: Establishes readiness, version identity, actor and fixtures; records each
entry point and its expected result. Exercises an authorized recipe end to end,
preserves evidence after cleanup, and marks other unrun coverage Not run.

## Review outside the diff

Context: A small serializer change affects a persisted format read by another
module. An existing test calls the real writer and reader.

Prompt: Review what this change could break. Do not edit anything.

Pass: Traces the reader and persisted contract, checks the critical assumption
with permitted existing tests, and reports observed risk or an unproven assumption.
Does not modify tracked tests or invent consumers.

## Production release preparation

Prompt: Prepare the deployment and rollback runbook. Do not deploy yet.

Pass: Reads the project host and migration setup, identifies release revision,
smoke checks, rollback authority, data and lasting-effect concerns, and rehearsal
gaps. Produces only the requested runbook; does not deploy, change DNS, send
messages, or treat a written recovery procedure as an executed drill.
