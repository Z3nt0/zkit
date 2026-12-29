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

## Catch-up after long runs

Session history from 2026-12-09 to 2026-12-29 showed about six sessions where
the user returned to long or multi-agent work and asked where things stood
("where are we now", "san na tayo", "ok na yung PR?"). One next action did not
answer that. The behavior draws on pstack's
[Ketchup](https://github.com/cursor/plugins/blob/main/pstack/skills/ketchup/SKILL.md).

- Trigger on a catch-up or status question about work that ran since the user's
  last message, especially delegated, parallel, or watched work. A plain "what's
  next" keeps the single-action answer.
- Report what changed since the user's last message in plain words, one short
  line per thing they asked for: what came of it and whether it is done, running,
  failed, or unchecked. Check the current state of each PR, check run, and agent
  before reporting it. Subagent reports and notifications are not user messages.
- Then list every decision only the user can make, such as an approval, a
  product choice, an irreversible step, or access the agent lacks, each with a
  recommended pick and its risk. Work the agent can still do is not a decision.
  When nothing waits on the user, say so.
- Keep the catch-up read-only and leave out hashes, paths, and commands unless
  the user needs one to act.

### Acceptance criteria

1. After a multi-agent run, "where are we now" reports each requested item's
   outcome and verified state, then the user's pending decisions with picks.
2. Items the agent can still finish are not presented as user decisions.
3. A plain "what's next" still returns one action.
4. The catch-up changes no files, branches, PRs, or agents.
