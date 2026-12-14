---
name: tango
description: Use when the user invokes Tango or explicitly asks for cross-provider implementation and independent review in a compatible harness, such as "implement this and have Claude review the diff".
---

# Tango

The current provider implements. A second provider reviews the exact change
independently. The implementer checks the findings, makes any required fixes, and
verifies the result.

Tango requires a compatible harness with cross-provider task delegation and two
enabled providers.

## Choose the reviewer

1. Resolve the requested change, scope, and acceptance criteria. Check reviewer
   availability before modifying anything.
   Follow the harness's orchestration instructions. Fetch provider capabilities
   if this thread has not already done so, then use the documented refresh rules.
2. Treat ChatGPT, OpenAI, and Codex as the OpenAI/Codex provider when resolving
   provider choices. Honor a reviewer the user names. Otherwise, choose Claude
   when ChatGPT/Codex implements, and ChatGPT/Codex when Claude implements.
   Resolve these names to the provider identifiers returned by capabilities.
   For another lead provider, ask who should review.
   Verify the reviewer is a different provider with cross-provider child tasks enabled.
   If delegation is unavailable, the reviewer is disabled, or the requested
   model cannot be used, report the blocker and ask how to proceed.
3. Note any pre-existing edits. Implement the requested change within the
   repository's constraints and run the checks appropriate to the change.
   Use the relevant [implementation procedure](../../sdlc/implementation/README.md)
   for bug fixes, features, refactors, migrations, or performance work.

## Send the review

4. Use the harness's delegation tool to send one review task with the explicit
   reviewer provider and any user-selected model. The child receives its task brief independently.
   Specify the repository or workspace, exact diff or base and head, relevant
   untracked files, intended behavior, acceptance criteria, and constraints.
   Identify any pre-existing edits in scope and distinguish them from the task's changes.
5. Ask for a read-only review with concrete findings, file references, impact, and
   evidence, or an explicit no-findings outcome. Include two questions in the brief
   and ask the reviewer to answer each using the change and its callers.
   - **Spec compliance.** Does the diff deliver the agreed behavior and satisfy
     the acceptance criteria?
   - **Maintainability.** Does it follow the repository's conventions and keep
     future changes manageable? Identify concrete costs from unnecessary layers,
     duplicated rules, or complexity pushed onto callers.
   Report missing evidence for either assessment. Keep the shared checkout for
   uncommitted work so the reviewer can see it. Keep secrets out of the brief.
6. Follow the harness's response for a running review. If the review fails or is
   interrupted, report its status and recover using the selected provider when possible.
   Treat a missing result as an incomplete review.

## Reconcile and verify

7. Check the findings against the actual diff, requirements, and tests. Fix
   confirmed issues within scope and rerun the relevant checks on the final diff.
   If a fresh review is needed, send a new review task for that diff.
8. Report the two providers and their roles, findings addressed, unresolved issues,
   and checks run. Keep commits, pushes, PRs, and other external actions within the
   user's authorization.
