# Repository Documentation

Create documentation that helps the next contributor make correct changes. Do not
generate empty ceremonial documents.

For an approved UI scaffold, create the applicable design specification using the
[design-engineering workflow](../../../sdlc/architecture-and-design/design-engineering.md).
Reuse the project's design-document location, defaulting to
`docs/design/design-spec.md` only when no convention exists. Record agreed tasks
and design sources, link it from the project instruction file, and mark future
feature decisions and unexecuted checks explicitly. A backend-only scaffold does
not need this artifact. Keep feature implementation within the approved scope.

## Baseline

```text
README.md
AGENTS.md
docs/
|-- overview.md
|-- project-goals.md
|-- specs/
|   `-- initial-scope.md
`-- development/
    |-- setup.md
    |-- commands.md
    `-- testing.md
```

`AGENTS.md` contains only project-specific architecture, conventions, commands,
constraints, terminology, and domain rules. Link to project documents instead of
copying them wholesale. Never duplicate global engineering instructions.

`docs/project-goals.md` records the agreed goal and users, success criteria,
priorities with the scaffold's checks as their verification bars, MVP exclusions
as non-goals, and constraints, with a last-reviewed
date. Link it from `AGENTS.md` so later sessions can check scope against it.

Document the approved architecture, ownership and dependency boundaries, local
conventions, and exceptions. Link that guide from the project's instruction file;
reuse existing architecture document paths. Optional shared examples apply only
when explicitly adopted and adapted to this project's choices.

Create `docs/architecture/` when the system has meaningful modules, multiple
deployable surfaces, persistence, authentication, tenancy, or integrations. Include
only applicable documents: `system-context.md`, `module-boundaries.md`, `data-flow.md`,
and `security-model.md`.

Create `docs/adr/README.md` when consequential decisions exist. Create an ADR for a
durable choice with viable alternatives and meaningful consequences. Each ADR has
title, status, date, context, decision, alternatives, and consequences. Do not create
an ADR for routine scaffolding or easily reversible implementation details.
