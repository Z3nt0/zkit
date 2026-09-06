---
paths:
  - "**/*.cs"
---

# C#

Language-level rules. They apply to every C# file regardless of the project's
architecture. Architectural conventions live in `arch/clean-cqrs.md`, which loads
only in repositories that have that shape.

## Style

File-scoped namespaces, nullable reference types enabled, implicit usings,
four-space indentation. Match the surrounding file when it differs.

PascalCase for types, methods, properties, events, and public members. camelCase for
parameters and locals. `_camelCase` for private fields. `I` prefix on interfaces.
Suffix async methods with `Async`.

Prefer explicit, intention-revealing names and small single-purpose methods. Avoid
speculative abstractions.

## Nullability

Do not suppress with `!` without a comment explaining why null is impossible there.
A suppression with no reason is a latent `NullReferenceException` with a note saying
someone thought about it.

## Async

- Propagate `CancellationToken` through every async path to the outermost caller.
- Use the async APIs of whatever you are calling; do not block on them.
- No `async void` outside event handlers.
- No `.Result`, `.Wait()`, or `.GetAwaiter().GetResult()`.
- No fire-and-forget. Out-of-band work goes behind an abstraction with a real host.
- `ConfigureAwait(false)` in library code; unnecessary in ASP.NET Core app code.

## Errors

- Genuine exceptions for infrastructure failure, programmer error, and broken
  invariants.
- An explicit failure type for expected outcomes: validation, not found, conflict,
  forbidden.
- Be consistent within a codebase. Do not mix conventions for the same class of
  failure.
- Catch only where recovery is possible. Never swallow an exception to silence a
  warning or make a red line disappear.
- Translate failures to a transport format in one place, never per call site.

## Dependencies

Constructor injection onto abstractions. Never instantiate an infrastructure
dependency inside business logic.

## Data Safety

Raw SQL uses an interpolated `FormattableString` so values become parameters. Never
concatenate, and never pass caller-supplied text as an identifier.

Money is `decimal`. Timestamps are `DateTimeOffset`, or `DateTime` with
`DateTimeKind.Utc`, obtained from an injectable clock rather than `DateTime.Now`.

## Logging

Structured logging with named properties, not interpolated message strings. Never
log secrets, tokens, or request bodies containing them. Carry a correlation ID
through the request scope. Log the boundary of external calls: target, duration,
outcome.

## Secrets

Never commit JWT signing keys, connection strings, passwords, or certificates. Use
environment variables or user-secrets outside local development.

## Comments

Comment non-obvious decisions, invariants, security constraints, and externally
significant behavior. Do not narrate obvious code.
