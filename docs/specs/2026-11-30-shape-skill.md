# Shape skill

Shape reads back intent, clarifies a rough software request before authorized
action, or produces a plan when planning is requested. It supports an existing
repository or a product idea whose repository is still unknown.

## Acceptance criteria

- Read back the intended outcome, problem, and explicit constraints in plain
  English before presenting a plan. Use the surrounding conversation to make
  sense of mixed-language notes, shorthand, and typos. Mark material
  uncertainty and keep tentative solutions separate from requirements.
- When the user asks only what the agent understood, use the conversation alone
  and stop after the readback, even if a relevant checkout is available. When
  they ask to plan, use the readback to frame the first material question or
  introduce the plan if the brief is already complete.
- Reuse the user's answers and relevant repository evidence. Ask one unresolved
  question at a time, starting with the decision that most affects the requested
  work. A complete brief can proceed within the user's authorized scope.
- For access and tenancy changes, clarify actors, scope, actions, boundaries,
  and permission ownership as relevant. Treat an analogy such as "Azure-like"
  as a prompt to clarify which behavior the user needs.
- When planning is requested, present a plan once material choices are resolved.
  Include the agreed behavior, exclusions, acceptance criteria, ordered work, and
  verification. Flag remaining low-risk assumptions.
- When the planned change adds or reshapes types, modules, or state ownership,
  trace the systems it touches and compare two materially different shapes:
  types, signatures, and module boundaries. Recommend the shape where each piece
  of state has one owner, each task has one way to do it, and callers need to know
  least, and name what the rejected shape would cost. When the plan would repeat
  an existing workaround, propose the redesign instead. Changes whose structure
  the codebase already settles, such as most bug fixes, skip the comparison.
- For planning requests, the current provider plans by default. A user-requested
  T3 planner or plan reviewer receives a standalone brief and read-only assignment.
- A planning-only request finishes with the plan. An approved plan can become a
  separate implementation request, with Tango available for implementation and
  independent review.

## Natural requests and continuity

The user should be able to describe a software change without preparing a prompt
or naming a skill. Shared instructions own the default understanding behavior;
Shape owns clarification and planning when needed.

- For rough, mixed-language, or materially ambiguous software requests, briefly
  read back the intended outcome and explicit constraints. Use available context
  to resolve facts and ask only about material decisions that remain unclear.
  Do not guess at an unclear term that changes behavior.
- A clear, simple request proceeds directly within its authorized scope. It does
  not need a readback, a planning interview, or another confirmation by default.
- Skill selection follows the request's meaning. Intent-only requests still stop
  after the readback; planning-only requests still stop at the plan. Clarifying an
  implementation request does not add a separate planning approval requirement.
  Existing approval requirements remain in force.
- Carry the latest agreed goal, constraints, exclusions, acceptance criteria, and
  corrections into authorized implementation, tests, and review. The user should
  not need to copy or rewrite the brief. Update earlier interpretations when the
  user corrects them, keeping unresolved choices explicit.
- Reuse the conversation and existing task documents. Do not require a new file,
  save history automatically, or launch implementation or reviewers solely because
  clarification is complete. Include the agreed brief when a handoff is authorized.
- When resuming, use accessible agreed context and verify relevant current state.
  If a material decision cannot be recovered, ask for the missing context instead
  of inventing it or restarting the whole interview.

Out of scope: installer changes, prompt catcher changes, automatic history
collection, new skills, and README edits.
