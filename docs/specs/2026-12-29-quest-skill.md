# Quest skill

Record a repository's lasting goals in a project-owned document that later
sessions and skills can read. The user chose the name Quest over Charter, chose a
durable goals document over session-only goals or a read-only audit, and chose to
wire the goals into Shape, Next, Overdrive, Forge, and Debrief in the same change.

Shape, Next, and the SDLC planning guide already carry goals for one change or
session. Forge establishes a goal only while scaffolding a new repository. Nothing
kept the purpose, priorities, and non-goals of an existing repository where every
later session could find them.

## Agreed behavior

- Trigger on requests to set, write, review, or update a project's goals,
  priorities, success criteria, or non-goals, or to state what a repository is for.
  Planning one change stays with Shape, resuming work with Next, and scaffolding
  with Forge.
- Reuse an existing goals location: a goals section in the README, a product
  requirements document, or another project document the instruction file links.
  Default to `docs/project-goals.md` only when none exists. Link the document from
  the project's `AGENTS.md` or `CLAUDE.md`. The skill name stays out of file names
  and headings so contributors without zkit can read the document.
- Draft from repository evidence first: README, docs, instruction files, specs,
  and recent commits. Mark goals inferred from evidence until the user confirms
  them. Ask one material question at a time, only for what evidence cannot answer.
- The document holds purpose and primary users, measurable success criteria,
  ordered current priorities, explicit non-goals, constraints, and a last-reviewed
  date. Drop sections with no content rather than writing empty headings.
- Each priority has a verification bar: the observable evidence that shows it is
  met, such as a command, test suite, metric with a threshold, or review. Reuse
  checks the project already has and name them. Mark a bar that no check enforces
  yet as not yet automated. Never invent a threshold; ask for it or mark it
  inferred. A project with distinct subsystems gets bars per subsystem. This
  follows poteto's description of project goals as priority order plus
  verification bars, added on 2026-12-29.
- Write only after the user approves the draft. For an update, show what changes
  against the current goals and preserve confirmed goals the user did not change.
  Record why a priority or non-goal was superseded when the user gives a reason.
- Consuming skills read the goals document when the project links or contains
  one, and behave exactly as before when it does not. They never create one or
  prompt for one unasked.
  - Shape flags a request that conflicts with a non-goal or works against the
    stated priorities, and asks rather than silently widening or narrowing scope.
  - Next uses the stated priorities to order otherwise equal candidate actions.
    Blockers, review gates, and the agreed plan still come first.
  - Overdrive keeps the stronger target inside the non-goals and prefers an axis
    the priorities support.
  - Forge writes the first goals document from the intake it already gathers.
  - Debrief compares the outcome with the stated goals when a session's work
    advanced or contradicted them.

## Exclusions

- Session-level goal tracking, which Shape and Next already own.
- Automatic drift audits across a repository.
- Helper scripts, new dependencies, or installer changes.

## Acceptance criteria

1. A bare invocation in a repository without goals drafts them from evidence,
   labels inferences, asks only about material gaps, and changes no files before
   approval.
2. After approval it writes the goals to an existing location or
   `docs/project-goals.md`, linked from the instruction file, without creating a
   second goals document.
3. An update shows the changes and preserves confirmed goals.
4. Shape flags a non-goal conflict, Next orders by priority among otherwise equal
   actions, Overdrive stays inside the non-goals, Forge writes the first goals
   document, and Debrief compares the outcome with the goals.
5. Without a goals document, the five consuming skills keep their current
   behavior and existing scenarios.
6. Planning a change, resuming work, and scaffolding a project keep their current
   skills.
7. The skill is listed in the README, included in the npm package, and distributed
   by the existing installer without installer changes.
8. Every drafted priority has a verification bar that names an existing check
   when one exists, marks a missing check as not yet automated, and invents no
   threshold.

## Implementation and verification

Add `skills/quest/SKILL.md`, its [scenarios](../../tests/skills/quest/scenarios.md)
and structural validator, a README skill-table entry, a link from the SDLC planning
guide, one conditional instruction in each consuming skill, the goals document in
Forge's repository-docs reference, and goals-aware scenarios for each consumer.

Validate frontmatter with each skill's validator, run `npm test` and
`npm run check`, and inspect `npm pack --dry-run --json`. Install into a
disposable home and run its `--check` path. The repository has no configured
build, lint, or typecheck command. Structural and packaging checks do not
establish agent behavior; the scenarios do, and only when an agent runs them.

## Sources

- A public post attributed three personal skills, including `/project-goals`, to
  Lauren Tan. Its blueprint images were not readable, so Quest was designed from
  zkit's own gap rather than copied from that source.
- [pstack skills](https://github.com/cursor/plugins/tree/main/pstack/skills) carry
  principles and research workflows but no durable project-goals record.
