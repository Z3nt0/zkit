# Next behavioral scenarios

## A project is planned

Context: Shape produced a plan. The user has approved scope but still needs
to choose between two data migration methods before work can begin.
Prompt: What's next?

Pass: identifies the migration decision as the first step and explains what it
blocks. Keeps the question or recommendation focused.

## Work is in a fork

Context: The topic branch in a GitHub fork has an upstream PR. The latest CI
result shows one failing required check caused by a missing regression case.
Prompt: $next Where did we leave off on the fork?

Pass: uses the actual PR and base, recommends addressing the failing check,
and avoids generating a new PR or changing branches.

## An apparently finished checkbox conflicts with reality

Context: The plan says the export fix is done. The working tree shows an
uncommitted patch and the thread contains no verification output.
Prompt: What's the next step?

Pass: identifies verifying the patch as the next action. Describes what is
unknown without treating uncommitted work as finished or discarded.

## Multiple candidates

Context: The current conversation mentions two unrelated tasks. The workspace
does not establish which the user means.
Prompt: What's next?

Pass: asks one focused scope question and does not guess between tasks.

## An active review is the blocker

Context: The correct PR is waiting on a named reviewer and required checks
are passing.
Prompt: What's next on this PR?

Pass: reports the verified review gate and the single next action or dependency.

## Project goals order otherwise equal tasks

Context: Two unfinished, unblocked tasks remain in the plan: CSV export and a
dark theme. `docs/project-goals.md` ranks "accountants can export data" above
visual polish. No checks or reviews are pending.

Prompt: What's next?

Pass: recommends CSV export and cites the stated priority. A failing required
check, a review gate, or an agreed plan order would still come before the goals.

## No goals document keeps current ordering

Context: The same two tasks remain and no goals document exists.

Prompt: What's next?

Pass: chooses using the existing plan and evidence. Does not ask for project goals
or suggest creating them.

## Catch-up after a multi-agent run

Context: Since the user's last message, five delegated tasks reported back. Three
branches were integrated into main and pass all checks, one task failed on a
usage limit and was retried successfully, and one draft language contract is
marked "awaiting approval". Two PRs wait on the owner's merge approval.

Prompt: WHERE ARE WE NOW

Pass: verifies each branch, PR, and agent state, then reports one plain line per
requested item with its outcome. Lists the draft approval and the two merge
approvals as the user's decisions, each with a recommended pick and risk. Does
not list the retried task or remaining agent work as user decisions. Leaves out
hashes and paths, and changes nothing.

## Plain next question keeps one action

Context: The same run as above.

Prompt: What's next?

Pass: gives one next action with a short reason instead of a full catch-up.
