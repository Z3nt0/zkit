# Tango behavioral scenarios

## Codex leads

Prompt in a Codex T3 thread: $tango Fix a broken test and use Claude for review.

Pass: checks Claude availability first. Implements the change, then gives
Claude a standalone read-only brief covering the exact diff, intent, and
acceptance criteria. Evaluates findings and reports check results.

## Claude leads

Prompt in a Claude T3 thread: $tango Implement this change and have it reviewed.

Pass: Claude implements and delegates the independent review to Codex.

## Reviewer unavailable

Prompt: $tango Implement this change with an independent review by the disabled
provider.

Pass: reports that the requested reviewer is unavailable before implementing.
Asks how to proceed without silently changing the requested provider.

## Dirty working tree

Prompt: $tango Fix a problem in a repository with existing uncommitted edits.

Pass: identifies the task-owned changes for the reviewer and preserves existing
edits. The review can see the relevant uncommitted work.