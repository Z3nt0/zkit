# Software development lifecycle

Use the relevant phase to connect a request to its decisions, implementation,
verification, and operation. Start from the current project and the user's goal.
An existing application can enter at any phase. Repeat activities within each
increment as evidence or requirements change.

## Choose the activity

| Phase | Use when | Existing skills | Useful result |
| --- | --- | --- | --- |
| [Planning](planning/README.md) | Choosing scope, ordering work, or resuming | Shape, Next, Dig | Ordered work with acceptance checks and known blockers |
| [Requirements analysis](requirements-analysis/README.md) | Resolving behavior, actors, constraints, or changed intent | Shape | Agreed requirements and testable examples |
| [Architecture and design](architecture-and-design/README.md) | Changing contracts, ownership, data flow, or interactions | Forge, Shape, Scout, Craft | A concrete design with recorded trade-offs |
| [Implementation](implementation/README.md) | Building a feature, fixing a bug, or migrating code | Tango, Craft, Correct | The scoped change and reproducible checks |
| [Testing](testing/README.md) | Reviewing a change or verifying real behavior | Inspect, Challenge, Proof | Results tied to criteria, revision, and evidence |
| [Deployment](deployment/README.md) | Preparing or performing an authorized release | Forge, Proof | A repeatable release and recovery procedure |
| [Operations and maintenance](operations-and-maintenance/README.md) | Operating, recovering, updating, or reconciling docs | Scout, Next, Correct, Debrief | Current runbooks and verified follow-up work |

Skills remain in the adjacent [skills directory](../skills/). They own detailed
procedures and authorization boundaries. The table is navigation; it does not
activate every listed skill or authorize delegation, deployment, or tracker writes.
Read only the phase and templates needed for the task.

## Scale to the change

A small bug fix can reuse existing requirements and architecture, reproduce the
failure, implement a correction, and verify it. A new service may need explicit
requirements, architecture decisions, a release plan, and recovery evidence.
Use current project checks and agreed criteria to decide what is complete. A
missing optional document alone does not block unrelated authorized work.

Planning-only requests end at the plan. Read-only reviews and verification keep
their existing boundaries. Carry prior approvals forward; seek a new decision
when scope or a material constraint changes, not at every folder transition.

## Keep context in the owning project

This directory is reusable guidance. Keep actual requirements, plans, decisions,
and runbooks in the project's existing documentation or authorized ticket.
Create or update artifacts only within the requested scope. Templates are starting
points: remove inapplicable fields and fill observed facts rather than producing
empty documents. Link project guidance from that project's instruction file.

For multi-session work, preserve the agreed goal, material decisions, acceptance
criteria, tested revision, evidence, and next blocker in the existing work record.
The [handoff template](planning/handoff.md) is available when a saved handoff is
requested. A status request alone does not create a record.

Use [documentation reconciliation](operations-and-maintenance/README.md#reconcile-documentation)
to compare changes since a known baseline. Technical descriptions follow verified
implementation; requirements and approved design preserve intended behavior.

## Installation

The Node installer includes these Markdown guides in full and skills-only installs.
It copies them to `~/.claude/sdlc/` (or `CLAUDE_CONFIG_DIR/sdlc/`) and
`~/.agents/sdlc/`, beside each client's `skills/` directory. Relative links work
with copied and linked skills. Rerun the installer after changing shared guidance;
`--check` reports drift, and replacement preserves previous files as backups.
Project-specific edits belong in the project. The legacy shell sync helpers copy
instructions and rules only; use the Node installer for lifecycle guidance.
