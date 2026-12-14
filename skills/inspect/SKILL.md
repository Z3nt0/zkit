---
name: inspect
description: Use when the user says "review this diff", "check this PR for bugs", or asks to review a working tree, commit, range, or pull request for defects, regressions, security risks, or test gaps.
---

# Review Changes

## Overview

Review one precisely resolved change target against its governing contracts. Findings lead; review remains read-only unless the user separately requests fixes.

## Target Gate

Resolve exactly one target: current working tree, one commit SHA, one commit range, or one pull-request number/URL. If more than one is plausible, ask the user to choose; urgency is not permission to combine targets.

If running from the home directory, stop and request the specific saved project or repository path. For a pull request, obtain the actual diff and relevant repository context; do not review a title or summary alone.

## Workflow

1. Read applicable global, repository, and nested instructions.
2. Resolve and record the exact target and base before analysis.
3. Read the relevant specification and acceptance criteria, ADRs, and surrounding implementation. Apply this precedence: specification → ADRs → scoped repository instructions → global instructions → demonstrated architecture.
4. Inspect the complete diff and enough unchanged code to trace affected behavior. Use [references/review-method.md](references/review-method.md).
   When safety depends on behavior outside the diff, use the
   [change-impact method](../../sdlc/implementation/change-impact.md). Check the
   critical assumption with existing permitted checks; keep new tracked tests
   or fixes as proposals unless the user authorized them.
5. Treat build, test, lint, and typecheck status as verified only when command evidence is available. Never convert “assume it passes” into verification.
6. Report using [references/finding-contract.md](references/finding-contract.md). Do not modify files, commits, branches, or PRs during review.

## Quick Reference

| Situation | Action |
| --- | --- |
| Target ambiguous | Ask for one target |
| Specification conflicts with convention | Specification wins |
| Potential issue lacks failure scenario | Investigate further or omit it |
| Check not executed or evidence unavailable | Mark unverified |
| User also asks for fixes | Finish review first; treat fixes as a separate change task |

## Common Mistakes

- Combining working-tree and commit changes without approval.
- Leading with praise or a change summary; actionable findings come first.
- Reviewing only the diff without tracing callers, contracts, schema, and tests.
- Reporting style preferences as defects without a violated rule or concrete impact.
- Claiming tests pass because the author says so.
- Editing code during a review request.

## Example

`[P1] Tenant filter omitted from invoice lookup — src/invoices/query.ts:48`

`A caller can supply an invoice ID from another tenant because this query filters by ID only. This violates the tenant-boundary contract and can expose billing data. Add the authenticated tenant ID to the predicate and cover a cross-tenant ID with a regression test.`
