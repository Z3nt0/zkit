# Architecture

## Separation of Concerns

Maintain clear separation between presentation/UI, application/use cases,
domain/business rules, infrastructure, persistence, and external integrations.

- UI components handle presentation and user interaction.
- Business rules are not tightly coupled to UI frameworks, database
  implementations, HTTP handlers, or third-party services.
- Infrastructure stays replaceable without major changes to domain or application
  logic.

Business rules belong as close as practical to the domain/application layer.

Do not put business rules in controllers, React components, route handlers, or
embedded directly in ORM queries. Do not repeat the same validation across
endpoints.

## Module Structure

Prefer feature-oriented modular architecture. A feature owns its related behavior
rather than scattering it across global folders.

```
src/
  modules/
    users/
      application/
        commands/
        queries/
        dto/
      domain/
      infrastructure/
      presentation/
```

For smaller applications, collapse layers that provide little value. Layer count is
a cost, not a virtue.

Avoid: god classes, god services, god components, direct database access from UI
code, unnecessary cross-module dependencies, circular dependencies, hidden side
effects, premature abstraction, and pattern-driven overengineering.

A module boundary is real if the feature could be deleted without surgery across
unrelated files.

## SOLID

Apply pragmatically.

- Single Responsibility: one clear reason to change per module, class, service,
  function, component, or handler.
- Open/Closed: extend through composition and explicit abstractions when
  requirements are expected to vary. Do not add abstraction solely to satisfy this.
- Liskov Substitution: implementations preserve the behavioral expectations of
  their contracts.
- Interface Segregation: focused contracts over large interfaces holding unrelated
  responsibilities.
- Dependency Inversion: business and application logic depend on stable
  abstractions rather than infrastructure implementations, where decoupling buys
  something concrete.

## Pattern Selection

Patterns are tools, not goals. Use CQRS, repositories, factories, adapters, domain
services, events, queues, caching, or microservices only when they solve a concrete
problem. Favor clarity over architectural ceremony.

An abstraction earns its existence at the third repetition, not the first.
Duplication is cheaper to delete than a wrong abstraction.

When the same correction comes up twice, encode it instead of restating it. Prefer,
in order: a type that makes the mistake unrepresentable, an analyzer or lint rule,
then a test or CI check. Keep a written instruction only for what needs judgment.

## Architecture Decisions

When proposing architecture:

1. Identify requirements.
2. Identify constraints.
3. Define ownership boundaries.
4. Identify consistency requirements.
5. Identify failure modes.
6. Evaluate the simplest viable architecture.
7. Explain the important trade-offs.
8. Avoid unnecessary distributed-system complexity.

Prefer evolutionary architecture. A modular monolith is usually preferable to
premature microservices. Extract a service for a concrete reason: independent
scaling, separate release cadence, or team ownership.

Record non-obvious decisions and their reasoning where the team will find them. The
reasoning is what future readers need, not just the conclusion.

## Refactoring

Refactor when it improves correctness, maintainability, testability, security,
performance, or architectural boundaries.

Do not perform large stylistic refactors during unrelated feature work.

When replacing an internal API, migrate every caller and delete the old API in the
same change. Do not keep a compatibility layer for internal callers. A public
contract still follows the ask-first rule, and a temporary adapter is time-boxed and
tracked in an issue.

## Idempotency

Anything that can be retried, re-run, or interrupted converges to the same end state
however many times it runs: background jobs, message and webhook handlers,
migrations, seeders, and installers. For each state-changing step, ask what happens
if it runs twice and what happens if the previous run stopped halfway. Use natural
keys and upserts, or idempotency keys. A completion marker is safe only when it
commits in the same transaction as the effect it records. For an external effect,
send a stable idempotency key or reconcile the outcome before retrying. Never rely
on an operation running exactly once.

## Performance

Do not optimize blindly. Measure first: query count, query latency, database
compute, network requests, serialization cost, rendering cost, cache effectiveness,
external API latency.

Use caching only where the consistency requirements are understood. Do not add
Redis merely because Redis is available.

Fix the N+1 query. Ignore the micro-optimization in a loop that runs twelve times.
