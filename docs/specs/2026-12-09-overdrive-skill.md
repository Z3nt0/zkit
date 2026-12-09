# Overdrive skill

Overdrive turns a modest engineering request into an ambitious, evidence-based
plan on the same improvement axis. It is requested by the user, returns the plan
in the current conversation, and leaves implementation to a subsequent request.

## Acceptance criteria

1. Activate only when the user invokes Overdrive or clearly asks to raise the
   ambition of a task, such as "push this much further." An ordinary optimization,
   cleanup, or bug-fix request does not activate it. Codex invocation policy
   disables implicit selection; the skill and supporting rule also state the
   request boundary for harnesses that do not consume that policy.
2. Read the current conversation and relevant repository evidence. Preserve
   agreed scope, behavior, security, compatibility, and user corrections. Ask
   one material question at a time only when the evidence cannot resolve it.
3. Identify the current target and choose a stronger target along the same axis:
   a quantitative jump, substantial subtraction, systematic regression coverage,
   or invariant verification. Do not turn every task into all four or add adjacent
   features. An already ambitious request needs no artificial escalation.
4. Ground the target in a baseline or state how to establish one. Read-only
   inspection and existing bounded diagnostic checks are permitted. Experiments
   requiring implementation, source edits, dependencies, or external mutations
   belong in the plan. Hypotheses and measurements are distinguished.
5. Return the current and stronger targets, preserved constraints, evidence and
   unknowns, acceptance criteria and verification, and ordered execution steps.
   Define comparable workloads for performance claims. Explain demonstrated
   limits and the strongest supported alternative; do not silently lower a target.
   Tests and bounded checks are not described as universal formal proofs. Unknown
   feasibility stays unknown until the proposed experiments run.
6. Run solo by default. Delegation requires an explicit swarm or parallel-agent
   request for this Overdrive task, separately from requesting Overdrive itself.
   A permitted swarm defaults to at most three read-only scouts in one round,
   narrowed to distinct questions and relevant context. Follow any smaller user
   budget and the harness concurrency limit. Extra rounds or agents require a
   further request. The lead verifies findings and writes the final plan.
7. For a requested swarm, check the harness's available providers and models.
   Prefer the user's requested lighter model, such as Luna or Haiku. Never infer
   remaining usage or savings from a model name. With no specific model selection,
   choose an available lighter model and name it before dispatch. If a requested
   model or delegation is unavailable, report it and ask how to proceed instead
   of silently substituting another model or running solo. Stop failed or
   unnecessary child work under the harness's cancellation rules.
8. Install the skill, its Codex policy, and the supporting rule through the
   existing installer. Skills-only installation includes policy while preserving
   installed rules and instructions. No dependency or installer change is needed.

## Supporting rule

The shared ambition rule applies when the user requests Overdrive or explicitly
asks for a more ambitious target. It preserves scope, requires evidence and
verification, and keeps swarm authorization separate. It does not proactively
raise ordinary task targets or add approval steps to unrelated work.

## Out of scope

- Implementing the target, writing plans to disk, or publishing anything without
  the corresponding user request.
- Automatic swarms, unbounded agent counts, automatic model fallback, or changes
  to other skills' delegation policy.
- A prompt rewriting prerequisite, a new orchestration framework, and changes to
  authentication, authorization, public contracts, or dependencies.

## Verification

Run the [Overdrive installation tests](../../tests/skills/overdrive/install.test.mjs),
the repository test suite, the [skill structure validator](../../tests/skills/overdrive/validate-overdrive.ps1),
and Skill Creator's `quick_validate.py`. The [behavioral scenarios](../../tests/skills/overdrive/scenarios.md)
cover activation, plan-only output, swarm gating and availability,
scope preservation, and honest limits. Structural and installation checks do not
establish model compliance; report whether scenarios were reviewed manually or
executed in an agent harness. Package with `npm pack --dry-run` to confirm the
skill, invocation policy, and rule are distributed. There are no configured build,
lint, or typecheck scripts.

## References

- [Lauren Tan's original examples](https://x.com/poteto/status/2126754224843473374).
- [pstack proposal #1376](https://github.com/cursor/plugins/issues/1376), a proposal
  for an explicitly invoked prompt rewriter. Overdrive adapts its target,
  invariant, and verification framing into a planning workflow.
