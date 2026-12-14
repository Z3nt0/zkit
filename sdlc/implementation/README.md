# Implementation

Use for an authorized feature, bug fix, refactor, or migration. Inputs are agreed
behavior, acceptance criteria, current code, applicable rules, and verification
commands discovered from the project.

## Choose the procedure

| Work | First evidence | Implementation and exit check |
| --- | --- | --- |
| Bug fix | Reproduce the failure; isolate the cause | Add the failing regression, correct the cause, and exercise the original path |
| Feature | Resolve the behavior and data contract | Implement a thin increment against acceptance checks; cover failure and denial paths |
| Refactor | Establish observable behavior to preserve | Change internal structure and prove the agreed behavior and contracts remain intact |
| Migration | Inventory producers, consumers, persisted state, and compatibility constraints | Change in verifiable units; check callers and stored/wire formats before retiring old paths |
| Performance | Establish the actual bottleneck and comparable workload | Check output correctness and completed work, alternate repeated runs, and verify user-visible impact |

## Change impact

Use [change impact](change-impact.md) for a small-looking change whose safety
depends on behavior outside the diff. Trace lifecycle timing, persisted formats,
caches, jobs, and cross-language consumers where relevant. Find the critical
assumption and test real code that could disprove it. Separate confirmed risks,
cleared cases, and unverified assumptions.

## Outputs and completion

Keep implementation scoped to the agreed increment. Derive tests from the criteria
and observe the intended failure before the fix where practical. Run configured
build, tests, lint, and typecheck in project order, then exercise the changed path.
Report missing commands and unverified behavior explicitly.

Tie completion evidence to the final revision and reconcile affected technical
docs within scope. For a saved handoff, use the existing plan or ticket with the
[handoff fields](../planning/handoff.md). Passing checks alone do not establish
that product intent or UX quality was satisfied.

Use [Tango](../../skills/tango/SKILL.md) when cross-provider implementation and
review are requested, [Craft](../../skills/craft/SKILL.md) for UI work, and
[Correct](../../skills/correct/SKILL.md) for repairing an agent mistake.
