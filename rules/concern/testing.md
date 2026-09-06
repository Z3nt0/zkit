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

The specification is the source of intent, the tests are that intent made executable,
and the code is what satisfies them. When code and spec disagree, that is a finding
to report — not something to reconcile silently in either direction.

- Derive test names and cases from the spec's acceptance criteria, so a reader can
  map one to the other without a translation step.
- A behavior with no acceptance criterion has no test to write yet. Ask for the
  criterion instead of inventing one and encoding the guess as fact.
- When the spec changes, the test changes first, and the failing test is what drives
  the code change.
- The spec is versioned and reviewed alongside the code it governs.

### The agentic hazard

Anything that can edit the test can make any test pass. Weakening an assertion,
loosening a tolerance, adding a skip, or deleting an inconvenient case converts the
suite from evidence into decoration, and does so invisibly — the run still goes
green.

So: never change a test to accommodate an implementation. If a test is wrong, say
which one and why, and change it as its own reviewed step, separate from the change
that made you notice. A failing test that reveals a wrong spec is the process
working, not an obstacle.

## Test-First Cycle

1. Write the smallest failing test that states the next piece of behavior.
2. **Watch it fail, for the right reason.** A test that passes before the code exists
   is testing nothing, and a test failing on a typo is not yet evidence.
3. Write the least code that makes it pass.
4. Refactor with the test green. This step is not optional; skipping it is how
   test-first becomes test-shaped debt.

Keep the loop small. A test that needs a large amount of new code to pass is really
several tests, and the design feedback TDD exists to give arrives too late to act on.

The value is the design pressure, not the coverage. Code that is hard to test first
is usually code with a dependency it should not have — that difficulty is the
finding, not an argument for writing the test afterwards.

Write the test after only when discovering shape: a spike, an exploratory
integration, UI layout. Those tests still land before the code merges.

## What to Prioritize

Prioritize tests around business rules, authorization, tenant boundaries, state
transitions, financial operations, critical commands, complex queries, and
regression-prone bugs.

Test behavior and invariants. Do not write tests merely to raise a coverage
percentage. Coverage measures which lines ran, not whether they were correct.

## What Makes a Good Test Here

- Named for the behavior it protects, not the method it calls.
- Fails for exactly one reason.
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
