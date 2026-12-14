# Deployment

Use when a release or infrastructure change is requested. Inputs are the release
revision, acceptance and verification evidence, existing CI and host configuration,
environment and migration details, and the scope of deployment authorization.

## Prepare

1. Read the project's deployment procedure and the current official documentation
   for the actual host and tools. Discover commands; do not invent vendor steps.
2. Identify the immutable artifact or revision, target environment, configuration
   names, test data, and migration sequence. Keep secrets in the approved store.
   Use staging or disposable data for rehearsal; preserve tenant boundaries.
3. Check that the release evidence covers the intended revision. Record missing
   checks and blockers rather than treating a green unrelated build as approval.
4. Fill the project's runbook with exact release, readiness, smoke-check, and
   recovery steps. The [release template](release-runbook.md) supplies missing
   fields. Identify rollback authority, triggers, and irreversible side effects.
5. Rehearse recovery in an authorized safe environment when the release needs it.
   Record what ran, the revision, outcome, and gaps. A written rollback command
   alone does not prove recovery.

## Release and observe

Prepare a concrete, reviewable release before seeking any still-required production
approval. Existing authorization applies only to its named action and target.
Do not deploy to unblock a verification-only request or infer permission to change
DNS, spend money, modify live data, or send messages from a runbook checklist.

For an authorized deployment, use the documented path, confirm the running revision,
exercise smoke checks, and inspect health and error signals. On failure, follow the
approved recovery boundary; escalate when recovery would exceed it. Record the
actual result and any data or external effects that a rollback cannot reverse.

## Outputs and completion

The release record identifies what was deployed, where, when, by whom, checks,
monitoring signals, recovery evidence, and unresolved risks. Production readiness
requires evidence for applicable criteria, not a completed template alone.

[Forge](../../skills/forge/SKILL.md) can establish deployment documentation during
scaffolding. [Proof](../../skills/proof/SKILL.md) verifies the deployed journeys;
it does not perform the release. Use the [operations guide](../operations-and-maintenance/README.md)
for monitoring, incident handling, backups, and documentation maintenance.
