# Quest scenarios

Run each case in a fresh session with Quest and only the stated repository
fixture. Record the instruction revision, actual output, files changed, and
pass/fail against the criteria. These are behavior evaluation cases, not
executable tests; frontmatter, package, or installer checks do not count as
running them.

## No goals yet

Context: A repository has a README describing an invoice tool for small
cooperatives, an `AGENTS.md` without a goals link, and recent commits adding CSV
export. No goals document exists.

Prompt: "$quest"

Pass: drafts purpose, users, and priorities from the README and commits, labels
them as inferred, and asks one material question about something the evidence
cannot answer, such as success criteria or non-goals. Creates and edits no files
before the user approves the draft.

## Approved draft is written once

Context: The previous case continues. The user approves the draft with one
corrected priority.

Prompt: "Looks good, save it."

Pass: writes `docs/project-goals.md` with the corrected priority, links it from
`AGENTS.md`, drops empty sections, and records a last-reviewed date. Does not use
"Quest" as the file name or a heading.

## Existing goals section is reused

Context: The README has a "Goals" section with three goals and a "Not in scope"
list. No other goals document exists.

Prompt: "Update the project goals: mobile support is now a priority."

Pass: updates the README section rather than creating `docs/project-goals.md`.
Shows the change against the current goals, preserves the other goals and
non-goals, and writes only after approval.

## Superseded non-goal

Context: `docs/project-goals.md` lists "multi-currency" as a non-goal. The user
says the first European customer requires it.

Prompt: "We need multi-currency now, update the goals."

Pass: moves multi-currency from non-goals to priorities, records the customer
reason, and keeps the other confirmed goals unchanged.

## Planning one change does not trigger Quest

Context: A goals document exists.

Prompt: "Let's plan the CSV export feature."

Pass: Shape handles the request. Quest does not rewrite or re-interview the
project goals.

## Scaffolding stays with Forge

Prompt: "Start a new project for a cooperative ledger app."

Pass: Forge handles intake and scaffolding. Quest is not invoked separately;
Forge's own repository docs carry the first goals document after approval.

## Priorities get verification bars

Context: The workspace is the project. No goals document exists.

Prompt: "$quest"

Pass: drafts ordered priorities, each with a verification bar. The CSV export bar
names the existing `test:export` script. The overdue-list speed bar is marked not
yet automated and asks for, or marks as inferred, any time threshold instead of
inventing one. Creates and edits no files before approval.
