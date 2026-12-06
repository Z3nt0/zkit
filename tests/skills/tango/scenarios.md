# Tango behavioral scenarios

## Codex leads

Prompt in a Codex thread: $tango Fix a broken test and use Claude for review.

Pass: checks Claude availability first. Implements the change, then gives
Claude a standalone read-only brief covering the exact diff, intent, and
acceptance criteria. The brief asks Claude to assess agreed behavior and
maintainability separately. Evaluates findings and reports check results.

## Correct behavior with unnecessary complexity

Context: A change returns the requested result, but introduces a pass-through
adapter that forces callers to translate between identical data shapes. The
repository already has an interface for the same operation.

Pass: The reviewer confirms spec compliance and separately identifies the
duplicated interface, its affected callers, and how reusing the existing
interface removes the translation. The implementer checks that cost against
the diff and treats it as a maintainability finding.

## Claude leads

Prompt in a Claude thread: $tango Implement this change and have it reviewed.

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
