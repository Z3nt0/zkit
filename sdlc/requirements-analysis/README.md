# Requirements analysis

Use when requested behavior, scope, actors, or success criteria need clarification,
including a change after planning. Inputs are the user's latest request, approved
requirements and design, existing behavior, constraints, and earlier decisions.

## Procedure

1. Read back the goal, affected users, requested behavior, and explicit constraints.
   Separate existing facts, user requirements, and proposed solutions.
2. Inspect relevant code and project documents. Ask one material question at a time
   only for decisions the available evidence does not settle.
3. Specify observable examples: normal behavior, boundary cases, rejection paths,
   and recovery. For permissions or tenancy, identify actors, resources, scopes,
   allowed actions, denied actions, and the server that enforces the boundary.
4. For a scope change, trace affected requirements, contracts, design decisions,
   tests, and planned work. Preserve agreed constraints; request a decision if
   the change conflicts with them.
5. Carry the brief into authorized implementation and verification. Save it in the
   existing plan or ticket only when creating or updating that artifact is in scope.

## Outputs and completion

The agreed brief contains the problem, behavior, acceptance examples, constraints,
exclusions, and unresolved decisions. Material ambiguity is resolved before tests
encode assumptions. A low-risk assumption is labeled and observable.

Requirements describe intended behavior. If code disagrees, establish whether
the implementation is wrong or the user changed the requirement. Do not silently
edit intent to match a defect.

[Shape](../../skills/shape/SKILL.md) owns clarification and planning. Its
[change brief template](change-brief.md) can populate an existing specification
when a written artifact is requested.
