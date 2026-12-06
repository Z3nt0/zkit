---
name: correct
description: Use when the user invokes Correct, flags an agent mistake that has recurred or violated a prior instruction, or asks to prevent a concrete mistake from recurring.
---

# Correct

Repair the work and prevent the same failure at the boundary that owns it.

1. **Identify the correction.** State what went wrong and the constraint it
   violated. Use the current conversation and relevant repository instructions,
   diffs, tests, or feedback to confirm it. A prior instruction or a second
   occurrence establishes recurrence. An explicit request to prevent a concrete
   first occurrence is enough to act. Repair a one-time mistake through the
   normal workflow when the user asks only for a fix. Route frustration alone,
   a neutral clarification, and a changed requirement through the normal workflow
   as well. On a bare invocation, use the latest concrete correction in context or
   ask which mistake to address.
2. **Reproduce and choose the safeguard.** Capture the actual bad case or a safe
   fixture that preserves its failure. Reuse the repository's existing checks.
   Prefer removing the invalid choice through an existing design or type, then
   enforcing the constraint with an analyzer, lint rule, test, CI check, or hook
   where the mistake enters. Pick the smallest change that reliably catches the
   failure. For a judgment call, use narrowly scoped guidance and verify the
   current result against the user's criterion.
3. **Show the check works.** Exercise the old failure and a valid case. A new or
   existing safeguard must reject the bad case for the intended reason and accept
   the valid one. Report an opt-in or unconnected safeguard as available to enable.
   Claim active protection only after verifying the check runs on the affected
   path. If a safeguard needs authorization or cannot be exercised safely, finish
   the authorized repair and report the gap.
4. **Finish the original task.** Apply the correction, repeat the affected step
   when authorized, and verify the result through its normal entry point. Keep the
   existing scope and approvals. Shared history and published artifacts require
   authorization before rewriting or republishing. Report the mistake, the repair,
   the safeguard and its location, and the evidence from both cases.

For example, if `Generated with Claude Code` keeps appearing in commit messages,
use the proposed message in a disposable repository to prove a commit-message
check rejects the credit. Confirm a regular message mentioning the tool passes.
Use the corrected message for the authorized commit.
