# Release runbook

## Target and prerequisites

Record release revision or artifact, target environment, owner, authorization,
required checks, access, configuration names, and migration prerequisites.

## Release and smoke checks

Record the exact project commands or host operations in execution order, expected
readiness signal, deployed-version check, and primary user journey. Link evidence.

## Recovery

Record the trigger, decision owner, last known good artifact, exact rollback steps,
expected duration, and post-recovery version and health checks. Describe migration
compatibility, the need for a restore, and the handling of data written after release.
Identify lasting effects such as delivered messages, payments, deleted data, and
changed configuration; application rollback does not automatically undo them.

## Rehearsal and release evidence

| Action | Date and environment | From/to revisions | Result | Evidence and remaining gaps |
| --- | --- | --- | --- | --- |

## Observation and handoff

Name the health and error signals, observation window, responsible person, and
next action if a signal fails. Record the actual release outcome and any incident.
