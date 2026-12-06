# Debugging

## Reproduce First

Reproduce the failure before changing code. A fix that was never seen failing cannot
be shown working. Capture the reproduction as a failing test where the stack allows;
it becomes the regression test the testing rules require.

## Fix the Cause, Not the Symptom

- Ask why until the answer is a cause, not a restatement of the symptom.
- Read the actual error, stack trace, and logs. When they are not enough, add
  instrumentation. Do not guess.
- A guard that hides a broken invariant — a null check, a catch, a retry, a fallback
  value — is a symptom fix. Fix the code that produced the bad value. Deliberate
  recovery from an expected failure, such as a bounded retry on a transient timeout,
  is not.
- Search for the same pattern elsewhere. Fix every instance in scope and report the
  rest.
- When two fixes rely on the same assumption and fail the same check, state that
  assumption. Before trying another fix, run the smallest experiment that could
  disprove it and use the result to decide what to change next.

## Suspect State

Code does not change between runs; state does. When something fails only after a
restart, a deploy, or a second run, check persisted state first: caches, lock files,
configuration, serialized data, applied migrations, and queued jobs.

## Report

State the root cause, the evidence for it, and how the fix was verified. If the cause
was not found, say so. Never present a workaround as a fix.
