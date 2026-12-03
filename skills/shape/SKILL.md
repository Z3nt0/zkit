---
name: shape
description: Use when the user says "let's plan" or "plan this first" about a software change, asks to clarify its requirements, or asks you to restate their intent from a rough change brief.
---

# Shape

Read back a rough change request or turn it into a plan the user can approve.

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

For planning requests, inspect relevant repository evidence read-only if
available. If the repository is unknown, keep the plan at the product level and
identify the code evidence still needed.

1. Capture the goal, affected users, current behavior, requested behavior, and
   what success looks like. Reuse answers and verify repository facts before
   asking the user about them.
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

4. Once decisions that affect behavior, security, public contracts, or rollout
   are resolved, present the agreed behavior and scope, acceptance criteria,
   proposed approach, ordered implementation steps, and verification. Include
   the affected files or modules when verified. Label low-risk assumptions
   and open verification items. For authorization, include specific allowed
   and denied scenarios and cross-tenant isolation where relevant.
5. The current provider produces the plan. If the user requests a different
   planner or an independent plan review, delegate the requested read-only
   planning task after the interview. Follow the runtime's delegation rules and
   supply the decision brief, acceptance criteria, and relevant repository
   evidence. Reconcile the result before presenting the plan and report if the
   requested provider is unavailable.
6. End with the plan. Treat a request to save the plan as permission to write
   that artifact only. Begin implementation only on a subsequent explicit
   request. If the user requests Tango for implementation, use the agreed
   plan as the implementation and independent review brief.
