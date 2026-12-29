---
name: shape
description: Use when a rough software change request needs clarification before action, the user asks to plan a change, or asks you to restate their intent.
---

# Shape

Read back a rough change request or turn it into a plan the user can approve.

Match the requested scope without requiring a skill command. Clear, simple
requests can proceed directly. Clarifying an implementation request does not
require a separate planning request or an extra approval once material questions
are resolved; continue the authorized work under the applicable repository rules.

## Read back the intent

Restate what the user is trying to achieve, the problem it would solve, and any
explicit constraints in plain English. Use the active conversation to interpret
mixed-language notes, shorthand, and typos. Keep proposed solutions separate
from requirements. When a fragment could change the intended behavior and its
meaning is unclear, say what remains uncertain.

If the user asks only for your understanding, use the conversation alone, even
when a relevant checkout is available. Return the readback and stop. When asked
to plan, use the readback before the first material question or at the start of
the plan when the brief is complete.

## Clarify the request

For clarification before planning or implementation, inspect relevant repository
evidence read-only if available. If the repository is unknown, keep the discussion
at the product level and identify the code evidence still needed.

1. Capture the goal, affected users, current behavior, requested behavior, and
   what success looks like. Reuse answers and verify repository facts before
   asking the user about them. When the project links or contains a goals
   document, flag a request that conflicts with the project goals' non-goals or
   works against their priorities, and ask rather than silently changing scope.
2. Ask one question at a time. Start with the unresolved decision that would
   most change the plan. Offer concrete options when the trade-off matters.
   Wait for the answer, record it, and ask the next question only if a material
   decision remains. A complete brief can go directly to planning.
3. For changes involving permissions or tenant context, clarify the relevant
   actors, resources, scopes, allowed actions, and who can grant access.
   Establish tenant boundaries, which system checks access, and what should
   happen when access is denied or lost. Ask about session behavior, data
   migration, or audit requirements when they affect the requested change.
   Example first question for tenant switching: “Who may switch into which
   tenants?” For “Azure-like RBAC,” ask which scope or assignment behavior
   the user actually needs.

## Plan

For a saved implementation plan, use the relevant
[planning](../../sdlc/planning/README.md),
[requirements analysis](../../sdlc/requirements-analysis/README.md), or
[architecture and design](../../sdlc/architecture-and-design/README.md) guidance
when the brief needs it. Reuse project document paths and prior decisions.

4. Once decisions that affect behavior, security, public contracts, or rollout
   are resolved, present the agreed behavior and scope, acceptance criteria,
   proposed approach, ordered implementation steps, and verification. Include
   the affected files or modules when verified. Label low-risk assumptions
   and open verification items. For authorization, include specific allowed
   and denied scenarios and cross-tenant isolation where relevant.
5. When the change adds or reshapes types, modules, or state ownership, trace
   each system it touches and sketch two materially different shapes as types,
   signatures, and module boundaries. Recommend the shape where each piece of
   state has one owner, each task has one way to do it, and callers need to know
   least; say what the rejected shape would cost. If the plan would repeat an
   existing workaround, plan the redesign instead. Skip the comparison when the
   codebase already settles the structure, as in most bug fixes.
6. The current provider produces the plan. If the user requests a different
   planner or an independent plan review, delegate the requested read-only
   planning task after the interview. Follow the runtime's delegation rules and
   supply the decision brief, acceptance criteria, and relevant repository
   evidence. Reconcile the result before presenting the plan and report if the
   requested provider is unavailable.
7. For a planning-only request, end with the plan. Treat a request to save the
   plan as permission to write that artifact only. Begin implementation when
   the user requests it, preserving any applicable approval requirements.

## Carry the agreed intent forward

Reuse the latest agreed goal, constraints, exclusions, acceptance criteria, and
user corrections from the conversation or existing task documents. Replace
superseded interpretations and keep unresolved decisions explicit. When resuming,
check relevant current state and ask only for material context that is unavailable.

Use that brief for authorized implementation, tests, and review so the user does
not have to copy or rewrite it. Include it in any authorized handoff, including
Tango when requested. Do not create a new file, collect history, or launch a
reviewer merely because clarification is complete.
