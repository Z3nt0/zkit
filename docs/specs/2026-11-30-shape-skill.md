# Shape skill

Shape turns a rough feature, fix, or change request into a plan after an
interactive requirements discussion. It supports an existing repository or a
product idea whose repository is still unknown.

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
  question at a time, starting with the decision that most affects the plan.
  A complete brief can go straight to planning.
- For access and tenancy changes, clarify actors, scope, actions, boundaries,
  and permission ownership as relevant. Treat an analogy such as "Azure-like"
  as a prompt to clarify which behavior the user needs.
- Present an implementation plan when material choices are resolved. Include
  the agreed behavior, exclusions, acceptance criteria, ordered work, and
  verification. Flag remaining low-risk assumptions.
- The current provider plans by default. A user-requested T3 planner or plan
  reviewer receives a standalone brief and read-only assignment.
- Planning finishes with the plan. An approved plan can become a separate
  implementation request, with Tango available for implementation and
  independent review.
