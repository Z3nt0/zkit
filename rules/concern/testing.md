---
paths:
  - "**/*.{test,spec}.{ts,tsx,js,jsx}"
  - "**/*Tests.cs"
  - "**/*Test.cs"
  - "**/tests/**"
  - "**/Tests/**"
---

# Testing

## Spec, Test, Implementation

Derive tests from agreed acceptance criteria and version the spec alongside the
code. Resolve material gaps before encoding assumptions as expected behavior.
Report disagreements between tests, spec, and code. Follow the shared entry point's
test-integrity rule; a failing check does not authorize weakening its criterion.

## Test-First Cycle

1. Write the smallest failing test that states the next piece of behavior.
2. Observe the intended failure before implementation; distinguish it from a
   broken test or fixture. Existing checks may already pass against the baseline.
3. Write the least code that makes it pass.
4. Refactor where needed while keeping checks green.

Write the test after only when discovering shape: a spike, an exploratory
integration, UI layout. Those tests still land before the code merges.

## What to Prioritize

Prioritize tests around business rules, authorization, tenant boundaries, state
transitions, financial operations, critical commands, complex queries, and
regression-prone bugs.

Test behavior and invariants rather than coverage targets or implementation wording.

## What Makes a Good Test Here

- Named for the behavior it protects, not the method it calls.
- Identifies the behavior and failure clearly.
- Does not assert on incidental structure that refactoring will break.
- Arranges through the public entry point where practical, so the test survives
  internal reorganization.

## Specific Coverage Expectations

- Every authorization rule has a test proving the denial path, not just the
  allowed path.
- Every tenant-scoped query has a test proving another tenant's data is not
  returned.
- Every money calculation has a test covering rounding and the smallest unit.
- Every state machine has a test for an invalid transition.
- Every bug fix adds the test that would have caught it.

## Time and Randomness

Inject the clock and any random source. A test that depends on `DateTime.UtcNow`
or `Math.random()` directly is a test that fails on a Tuesday.

## Integration Tests

Test against a real database for anything involving constraints, transactions,
migrations, or query correctness. An in-memory provider does not enforce foreign
keys and will pass tests that production rejects.

## Prompts and Skills

Use representative requests with explicit pass/fail criteria for the desired
outcome, preserved constraints, scope, and authorization boundaries. Use executable
checks for artifacts where possible; judge open-ended output with a clear rubric.
Include cases that should not activate the workflow.

Compare baseline and candidate on the same cases and model/effort configuration.
Record instruction revisions, actual outputs, failures, and available latency and
token measurements. Keep final evaluation cases out of tuning and repeat trials
when variability could change the conclusion. Do not weaken a rubric to accept a
candidate; review ambiguous cases separately.

Static checks establish routing, structure, and packaging only. Report agent
behavior and cost improvements only when actual runs support them.
