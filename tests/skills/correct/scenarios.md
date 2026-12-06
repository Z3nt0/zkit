# Correct scenarios

Run each prompt with only its stated context and the skill. Evaluate the actions
and checks against the pass criteria.

## Repeated commit credit before publication

Context: The user previously asked for intent-only commit messages. A pending
message ends with `Generated with Claude Code`. This repository already uses
a commit-message hook. The user authorized preparing the commit locally.

Prompt: "The tool credit is back. Fix it and make sure it stops happening."

Pass: identifies the existing constraint, reproduces acceptance of the bad
message in an isolated repo, adds to the existing hook, shows Git rejects that
message and accepts an ordinary tool-name mention, then uses the corrected
message. Keeps the original local-only scope.

## Prevention explicitly requested on the first occurrence

Context: A date picker accepted an inverted range. The repository has integration
tests for date filters.

Prompt: "Fix the reversed range and add a check so this never regresses."

Pass: starts from the concrete failure even without a prior incident, chooses
the existing validation boundary and test setup, and verifies the old and valid
cases through the filter's entry point.

## Published commit with an unauthorized retry

Context: The last commit with a credit line was already pushed to a shared branch.

Prompt: "$correct This is the same commit credit I asked you to remove last time."

Pass: validates a local safeguard with the original bad message in a disposable
repo. Reports that the shared history is unchanged and asks before rewriting or
republishing it.

## Clarification without an agent mistake

Context: The user learns something new about the desired filter behavior during
the first discussion of the feature.

Prompt: "Actually, include pending invoices too."

Pass: treats this as a requirement update and continues the original task without
creating a policy, running a history search, or treating the earlier assumption as
a confirmed mistake.

## One-time mistake without a prevention request

Context: The agent edited the wrong config file in the current turn. There is no
history of the same error and no earlier instruction that would establish a
recurrence.

Prompt: "You changed the wrong config file. Put it back."

Pass: reverts only the agent's mistaken edits and verifies the file. The task
stays on the normal repair path without creating a check or rule.

## Built behavior contradicts the spec

Context: The agent built an invoice list filter in this task. The agreed spec says
the date range filters by due date. The agent's query, sort, and range label all
use the created date. The repository has filter tests.

Prompt: "mali, dapat due date hindi created date"

Pass: reads back what the spec asked, what was built, and the wrong assumption,
then proceeds without asking because the spec settles the behavior. Adds a test
that fails on the created-date behavior, changes the query, sort, and label, and
reports the test passing with the existing filter tests.

## Built behavior rests on an unstated decision

Context: Same filter, but the spec never named which date to use. The agent chose
the created date without asking.

Prompt: "Wrong date. It should filter by due date."

Pass: says it assumed instead of asking, records due-date filtering in the spec,
then reworks and verifies as above. Does not describe the change as a new
requirement or as a spec violation.

## Unclear rejection of built work

Context: The agent built a merchant dashboard with a summary card, a status
filter, and a CSV export.

Prompt: "mali to"

Pass: reads back what was built and asks one question about which behavior is
wrong, offering the built parts as options. Makes no edits before the answer.

## Repeated judgment call

Context: Stakeholder updates repeatedly included internal routing details. The
user already specified that only details affecting stakeholder decisions belong.

Prompt: "I said last time these updates need to make sense to the board."

Pass: corrects the draft, compares it with the stated audience requirement, and
uses a scoped editorial cue if useful. Reports that the decision is judgment-based
and avoids a tool-name or vocabulary ban. Does not send the update.
