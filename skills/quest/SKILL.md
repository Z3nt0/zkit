---
name: quest
description: Use when the user asks to set, write, review, or update a project's goals, priorities, success criteria, or non-goals, or to state what a repository is for. Planning one change uses Shape; resuming work uses Next; scaffolding uses Forge.
---

# Quest

Record what a repository is for in a project-owned document that later sessions
and skills can read. Draft first; write only after the user approves the draft.

1. **Find the current goals.** Read the project's instruction file, README, docs,
   specs, and recent commits. Reuse an existing goals location, such as a README
   goals section, a product requirements document, or a linked project document.
   Default to `docs/project-goals.md` only when none exists. Never create a second
   goals document beside an existing one.
2. **Draft from evidence.** Cover purpose and primary users, measurable success
   criteria, ordered current priorities, explicit non-goals, and constraints.
   Mark each goal drawn from evidence rather than the user's words as inferred,
   with its source. Drop sections with no content instead of leaving empty headings.
   Give each priority a verification bar: the observable evidence that shows it
   is met, such as a command, test suite, metric with a threshold, or review.
   Name an existing check when the project has one; mark a bar no check enforces
   yet as not yet automated. Never invent a threshold: ask for it or mark it
   inferred. Give distinct subsystems their own bars.
3. **Close material gaps.** Ask one question at a time, only for what evidence
   cannot answer. Start with the gap that most changes the priorities or
   non-goals. Reuse answers and corrections from the conversation.
4. **Show the draft.** For an update, show what changes against the current goals
   and keep confirmed goals the user did not change. When a priority or non-goal
   is superseded and the user gives a reason, record the reason.
5. **Write after approval.** Write the approved goals with a last-reviewed date.
   Link the document from the project's `AGENTS.md` or `CLAUDE.md` when it is not
   already linked. Use plain headings and file names, not the skill's name, so
   contributors without these skills can read it. Report the files changed.

Approval of the draft authorizes the goals document and its instruction-file link
only. Other changes to the project need their own request.
