# Next skill

Next answers where an existing software project or task stands and recommends
one concrete next action. It supports planned work, active branches and
worktrees, GitHub forks, and work tracked through a review or prior conversation.

## Acceptance criteria

- Resolve the project and task from the user's request, current conversation,
  and workspace. Ask a single question if the target remains ambiguous.
- Compare the latest agreed plan with observable progress, including relevant
  changes, open blockers, and available review or check results. Use the actual
  branch and upstream when the work is in a fork.
- Recommend one action with a short reason. Prefer an unresolved blocker or
  required verification over unrelated work. State gaps in the evidence.
- Keep status discovery read-only. A next-step question authorizes an answer.
