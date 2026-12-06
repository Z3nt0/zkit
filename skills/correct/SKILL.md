---
name: correct
description: Use when the user invokes Correct, says work the agent built is wrong, flags an agent mistake that has recurred or violated a prior instruction, or asks to prevent a concrete mistake from recurring.
---

# Correct

Repair the work and prevent the same failure at the boundary that owns it.

1. **Identify the correction.** State what went wrong and the constraint it
   violated. Use the current conversation and relevant repository instructions,
   diffs, tests, or feedback to confirm it. A prior instruction or a second
   occurrence establishes recurrence. An explicit request to prevent a concrete
   first occurrence is enough to act. When the user says work the agent built is
   wrong, follow **Rework wrong work** below. Revert a slip whose intent is
   already clear, such as an edit to the wrong file, through the normal workflow.
   Route frustration alone,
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

## Rework wrong work

1. **Read back the intent.** Use Shape's readback: what the user asked for, what
   was built, and the assumption that separated them. Check the request, spec,
   and conversation before asking. If the intended behavior is still unclear,
   ask one question at a time, offering the built parts as options, and change
   nothing until it is answered.
2. **Classify the gap.** A mistake contradicts the request or spec. An unstated
   decision is one the agent assumed instead of asking; say so and record the
   agreed behavior where the project keeps its spec. A new requirement goes
   through the normal workflow.
3. **Reproduce it.** Capture the wrong behavior through its entry point,
   preferably as a test that fails for that reason.
4. **Rework from the assumption.** Change every part the wrong assumption shaped
   instead of adding a special case. Check the rest of this task's work for the
   same assumption.
5. **Verify and report.** Show the reproduction passes with the existing checks
   and keep it as the regression test. Add heavier safeguards through the steps
   above only on recurrence or a prevention request. Report what was wrong, why,
   what changed, and the evidence.
