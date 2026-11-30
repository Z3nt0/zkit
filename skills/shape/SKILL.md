---
name: shape
description: Use when the user says "let's plan" or "plan this first" about a software feature, fix, or change, asks to clarify requirements before coding, or invokes Shape for a rough change request.
---

# Shape

Turn a rough change request into a plan the user can approve. Use the conversation
and relevant project evidence to establish intent and constraints. Inspect the
repository read-only if it is available. If the repository is unknown, keep the
plan at the product level and identify the code evidence still needed.

## Clarify the request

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
   T3 planner or an independent plan review, delegate the requested read-only
   planning task after the interview. Follow the runtime's delegation rules and
   supply the decision brief, acceptance criteria, and relevant repository
   evidence. Reconcile the result before presenting the plan and report if the
   requested provider is unavailable.
6. End with the plan. Treat a request to save the plan as permission to write
   that artifact only. Begin implementation only on a subsequent explicit
   request. If the user requests Tango for implementation, use the agreed
   plan as the implementation and independent review brief.
