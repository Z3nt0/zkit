# Repository Documentation

Create documentation that helps the next contributor make correct changes. Do not
generate empty ceremonial documents.

## Baseline

```text
README.md
AGENTS.md
docs/
|-- overview.md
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
