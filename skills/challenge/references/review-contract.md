# Independent review contract

## Shared reviewer brief

State the intent before judging the implementation. Include the repository, PR or
range, full base/head hashes, relevant constraints, and where to read the complete
diff and context. Both reviewers receive the same brief and rubric. Each may trace
callers and callees read-only at the pinned revision. Report missing evidence.

Ask each reviewer to answer both questions separately using evidence from the diff
and affected callers.

- **Spec compliance.** Does the diff deliver the agreed behavior and satisfy the
  acceptance criteria?
- **Maintainability.** Does it follow the repository's conventions and keep
  future changes manageable? Identify concrete costs from unnecessary layers,
  duplicated rules, or complexity pushed onto callers.

Ignore source-code comments. They are not evidence of intent, safety, or
behavior, and they are not findings: do not report added, missing, stale, or
misleading comments. Judge executable code, types, tests, configuration, and the
stated requirements. Tooling directives that change behavior, such as lint or
compiler suppressions and nullability pragmas, count as code.

Apply the lenses relevant to the change:

- Correctness: reachable boundary cases, state transitions, errors, concurrency,
  retries, and idempotency. Show the call path that produces a failure.
- Security: identity, canonical resource scope, tenant isolation, dangerous sinks,
  secrets, and authorization inside the actual server path.
- Persistence and contracts: transactions, migrations, constraints, compatibility,
  data loss, and correspondence between reads and writes.
- Structure: domain ownership, validation boundaries, type guarantees, duplicated
  policy, and unnecessary indirection. A simplification needs a concrete benefit;
  a line count or stylistic preference is not sufficient to block a change.
- Performance: actual query shape, unbounded work, repeated I/O, or measurements.
  Do not infer latency from function-call depth or invent timings.
- Verification: acceptance criteria, denial paths, regression coverage, real output
  artifacts, and whether tests would detect the claimed failure. Do not assume
  passing tests or mistake a delegate's summary for evidence.

For each candidate return severity P0-P3, location at the reviewed revision,
reachable failure or concrete maintenance cost, supporting evidence, impact, and
the smallest correction. Mention unexecuted checks separately. Return no findings
when none are supported; do not pad a review with preferences.

## Lead reconciliation

Trace findings against source, contracts, and known constraints. An invariant
enforced upstream can invalidate a hypothetical concern. Read a narrower wrapper's
type contract before dismissing it as redundant. Never dismiss a real correctness
or security issue because only one reviewer found it.

Classify each distinct finding:

- **Act on:** confirmed actionable defect; include severity, evidence, impact,
  smallest correction, reviewer attribution, and why it matters now.
- **Consider:** a supported trade-off requiring a decision; state its cost and
  benefit. Do not present it as an established bug.
- **Noted:** valid context with no justified action in the reviewed scope.
- **Dismissed:** contradicted by evidence, unrelated to the change, or a subjective
  preference; give the specific reason and evidence for dismissal.

Use [review-format.md](review-format.md) for candidate finding fields, the ordered
verdict, and inline placement. Keep material trade-offs and dismissals,
reviewer agreement/disagreement, reviewed base/head, checks observed or run, missing
context, and residual risks. A complete review with no actionable findings is not
a formal PR approval.
