---
name: overdrive
description: Use when the user invokes Overdrive or explicitly asks to raise a task's ambition, such as "push this much further." Returns an ambitious engineering plan. Ordinary optimization, cleanup, and bug-fix requests do not activate it. A swarm requires a separate explicit request.
---

# Overdrive

Turn the user's task into an ambitious plan in the current conversation. Activate
only on their request, by name or clear intent. Work solo unless they also
explicitly request a swarm or parallel agents for this task. This applies to
delegation through other skills too.

## Establish the target

1. Read the active conversation and relevant repository code, specs, and checks.
   Carry forward agreed scope, constraints, and corrections. Ask one material
   question at a time only when available evidence cannot resolve it.
2. State what the current request would achieve. Choose the strongest useful
   target along that same axis: a quantitative jump, substantial subtraction,
   systematic regression coverage, or invariant verification. Pursue the axis
   the user asked for; do not add adjacent features or force all four into one
   task. Keep an already ambitious target rather than escalating it arbitrarily.
   When the project links or contains a goals document, keep the target outside
   the project goals' non-goals and prefer an axis their priorities support.
3. Identify behavior, security, compatibility, and other constraints that must
   remain intact. Preserve existing approval boundaries. A bigger target does
   not authorize changing the contract or cutting corners to reach a number.
4. Establish a baseline from evidence or explain how to measure one. Inspect
   read-only and use existing bounded diagnostic checks when they do not change
   source or persistent state. Put experiments requiring edits, dependencies,
   or external mutations into the execution plan. Label hypotheses as such.

## Investigate with a requested swarm

Use this section only when the user explicitly requests a swarm or parallel
agents for the current Overdrive task. Overdrive alone does not authorize agents.

- Check the harness's delegation and available models before dispatch. Honor
  the user's model selection. Otherwise prefer an available lighter Luna or
  Haiku model and name the choice before starting. Use actual catalog identifiers;
  do not infer availability, remaining usage, or cost savings from a model name.
- If delegation or the requested model is unavailable or cannot be confirmed,
  report the limitation and ask how to proceed. Do not silently switch models,
  substitute another provider, or continue solo. Follow the harness's delegation
  and cancellation rules; stop children that failed or are no longer needed.
- Default to at most three scouts total in one round, within any smaller user
  budget and harness concurrency limit. Additional agents, replacement attempts,
  or rounds need a further request. Each scout gets a distinct unresolved
  question, relevant raw context, constraints, and a read-only assignment.
  Tell scouts to do their own work without spawning children.
- Require evidence locations, the proposed lever, a check that could disprove
  it, and uncertainties. The lead checks material claims against primary
  evidence, resolves disagreements, and discards duplication or unsupported
  claims before choosing a target. Agent agreement alone is not verification.

## Return the plan

Present the current target, stronger target, preserved constraints, evidence and
unknowns, acceptance criteria with verification, and ordered execution steps.
Identify affected modules when verified and label assumptions or experiments
needed before the approach can be selected.

For performance targets, define comparable workloads and conditions for the
baseline and proposed measurements. For exhaustive claims, define the covered
bug history, inputs, model, and exclusions. Distinguish property tests, bounded
checks, and counterexample searches from a universal formal proof with explicit
assumptions.

If evidence rules out the full target, explain the limiter and propose the
strongest supported alternative without silently lowering the requested target.
If feasibility is unknown, plan the experiment that will settle it. Never report
planned gains or proofs as achieved.

Finish with the plan. Do not implement it, save a plan file, install dependencies,
or publish anything without the corresponding user request. Carry the agreed
target, constraints, and verification into subsequent authorized implementation
so the user does not have to rewrite the task as a prompt.
