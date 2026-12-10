# Architecture

## Project Ownership

Read the project's instruction file and linked architecture documents first.
Verify relevant code and follow its chosen structure, dependency boundaries,
and conventions. Reuse its existing document paths. If guidance is missing or
conflicts with implementation, investigate and state the gap; ask when a material
decision remains. Routine changes do not authorize an architecture migration.

Language, folder names, authentication, and tenancy do not select an architecture.
For a new project, follow the shared entry point's architecture approval and
documentation requirements.

## Separation of Concerns

Keep presentation, business rules, persistence, and external integrations as
distinct responsibilities within the project's chosen organization. This does
not require separate folders or layers. UI handles presentation and interaction;
business rules belong in domain/application logic, not controllers, components,
route handlers, or ORM queries. Validate each invariant in one authoritative place.

Keep business logic independent of UI frameworks, database implementations, and
third-party services. Avoid direct database access from UI, circular dependencies,
hidden side effects, and cross-module coupling unrelated to the feature.

## Pattern Selection

Introduce patterns and abstractions for a concrete requirement or demonstrated
maintenance problem. Small applications can keep a small structure. Prefer a
modular monolith to premature microservices; separate services need a reason such
as independent scaling, release cadence, or team ownership.

When the same correction comes up twice, encode it instead of restating it. Prefer,
in order: a type that makes the mistake unrepresentable, an analyzer or lint rule,
then a test or CI check. Keep a written instruction only for what needs judgment.

Record non-obvious ownership, consistency, and failure-recovery decisions and their
trade-offs in project documentation.

## Refactoring

Keep refactoring within the requested scope and explain material boundary changes.

When replacing an internal API, migrate every caller and delete the old API in the
same change. Do not keep a compatibility layer for internal callers. A public
contract still follows the ask-first rule, and a temporary adapter is time-boxed and
tracked in an issue.

## Idempotency

Retries and interrupted runs must converge to the intended state for background
jobs, message/webhook handlers, migrations, seeders, and installers. Cover repeated
execution and partial completion using natural keys, upserts, or idempotency keys.
A completion marker must commit in the same transaction as its effect. For an
external effect, send a stable idempotency key or reconcile the outcome before
retrying. Never rely on exactly-once execution.

## Performance

Measure the relevant bottleneck before optimizing. Cache only with understood
consistency requirements. Add infrastructure only when the measured need warrants it.
