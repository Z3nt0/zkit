# Planning

Use when defining an increment, ordering implementation, or resuming unfinished
work. Inputs are the requested outcome, existing requirements, repository state,
constraints, and prior decisions.

## Procedure

1. Reconcile the latest agreed goal with the current branch, plan, and recorded
   verification. Resolve facts from the repository before asking for context.
2. Identify the smallest useful increment, exclusions, acceptance checks, and
   dependencies. Use [requirements analysis](../requirements-analysis/README.md)
   for unresolved behavior and [architecture and design](../architecture-and-design/README.md)
   for consequential design choices.
3. Order work in independently verifiable units. State which checks and artifacts
   each unit needs and which decision or missing access currently blocks it.
4. For a saved plan, record material decisions and their reasons in its existing
   decision section or linked ADR. When a decision changes, preserve why it was
   superseded rather than silently erasing the history.
5. For resumption, verify evidence still matches the branch or deployed revision.
   Give one next action and name who can clear the blocker when relevant.

## Outputs and completion

A plan specifies behavior, scope, criteria, ordered steps, affected modules,
verification, and material unknowns. Progress distinguishes implemented work from
verified work. Completion of planning is not completion of implementation.

Use [Shape](../../skills/shape/SKILL.md) for planning and clarification,
[Next](../../skills/next/SKILL.md) for a read-only next action,
[Quest](../../skills/quest/SKILL.md) for the project's lasting goals, and
[Dig](../../skills/dig/SKILL.md) when research is requested. A research or review
requirement does not itself authorize additional agents.

Use the [handoff template](handoff.md) when asked to save multi-session context.
