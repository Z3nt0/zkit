# Operations and maintenance

Use when operating a deployed system, investigating an incident, updating
dependencies, reconciling documentation, or learning from completed work. Inputs
are the current system identity, runbooks, monitoring, incident evidence, and
the authorized scope of change.

## Operate and recover

1. Establish the affected environment, revision, actor or tenant scope, impact,
   and available signals. Preserve evidence while keeping secrets and private
   records out of shareable output.
2. Use the existing incident and recovery procedure. Confirm who can act and
   which recovery actions are already authorized. Do not assume a healthy process
   proves the application's primary journey is healthy.
3. For monitoring setup, name the owner and prove a test signal reaches the
   intended destination within the authorized environment. For backups, record
   a restore into an isolated target and verify usable data and application behavior.
4. Reproduce and fix the cause within the requested scope, then recheck the
   affected journey and operational signal. Record unresolved impact and handoff.

The [operations record](operations-record.md) covers runbook ownership, recovery
evidence, and follow-up. Deployment and recovery details live in the project's
[release runbook](../deployment/release-runbook.md).

## Reconcile documentation

1. Establish a baseline from a supplied revision or the project's last reviewed
   revision. If none exists, compare the relevant current implementation and docs
   and state that no historical baseline was available.
2. Read changes since the baseline and map them to affected technical descriptions,
   requirements, approved design, tests, and plans. Include relevant working changes.
3. For technical documents, compare against verified implementation. For product
   and design documents, compare against approved intent. A mismatch may be a bug
   or a scope change; ask when the record does not resolve it. Preserve prior
   decisions and their supersession history.
4. Report drift with evidence from both sides. Apply document edits only when
   authorized, reuse existing paths, and record the reviewed revision and coverage
   in the existing record. Do not advance the baseline for unresolved documents.

## Outputs and completion

Return observed impact, action taken, verification evidence, documentation gaps,
and the next owner or action. An untested restore or unresolved intent conflict
stays explicit. Update runbooks within scope from actual executed steps.

Use [Scout](../../skills/scout/SKILL.md) for read-only drift analysis,
[Correct](../../skills/correct/SKILL.md) for repairing an agent mistake,
[Next](../../skills/next/SKILL.md) for resumption, and
[Debrief](../../skills/debrief/SKILL.md) for recommendation-only retrospectives.
