---
name: next
description: Use when the user asks "what's next", "where did we leave off", "where are we now", or "what should I do next" for a planned or ongoing software project, branch, fork, pull request, or coding task, or asks to catch up after delegated or long-running work.
---

# Next

Find where the work stands and give the user one concrete next action.

1. Resolve the project and task from the request, current conversation, and
   relevant workspace. Use the specified branch, fork, worktree, PR, or linked
   thread when given. Ask one focused question if the target stays ambiguous.
2. Start with the latest agreed goal and plan, task list, or prior decisions.
   For work spanning lifecycle phases, use the [SDLC index](../../sdlc/README.md)
   to identify the relevant activity. Read a project-owned handoff record when
   present; a status request does not create or update one.
   Verify the progress that matters. Check the current branch, working changes,
   and recent commits in a repository. Read the relevant issue, PR, check results,
   or thread when it is referenced and available. For a fork, verify the actual
   source branch and upstream target before drawing conclusions about what shipped.
3. Reconcile the plan with the evidence. A checked box, a diff, or a commit can
   show work was recorded or written. Use actual check and review results for
   claims about verification or readiness. State what is still unknown if it
   changes the next action.
4. Choose the earliest action that unblocks the agreed goal. Prioritize unresolved
   decisions, required checks or review gates, and then the next unfinished task.
   When the project links or contains a goals document, order otherwise equal
   candidates by the project goals' priorities.
   If evidence is thin, recommend one specific check that would resolve the gap.
   If the goal is complete, say so based on the available evidence.
5. Lead with the action. Give the user one short sentence about where work stands
   and why this is next. Include a blocker, owner, or link when it helps them act.

## Catch up

When the user asks where things stand after work ran since their last message,
especially delegated, parallel, or watched work, replace step 5's single action
with a catch-up. A plain "what's next" keeps the single action.

- Verify the current state of each PR, check run, and agent first. Subagent
  reports and notifications are not user messages.
- Give one plain line per thing the user asked for: what came of it and whether
  it is done, running, failed, or unchecked.
- List every decision only the user can make, such as an approval, a product
  choice, an irreversible step, or access you lack, each with your pick and its
  risk. Work you can still do is not a decision. Say so when nothing waits on them.
- Leave out hashes, paths, and commands unless the user needs one to act.

Keep the workflow read-only and stop after the answer. A separate implementation
request can use the resulting next action as its brief.
