---
paths:
  - "**/*.cs"
---

# C#

Language-level rules apply to every C# file regardless of architecture. Follow
the project's instruction file and linked architecture documentation for its
structure and conventions. C# and common folder names do not imply CQRS.

## Style

File-scoped namespaces, nullable reference types enabled, implicit usings,
four-space indentation. Match the surrounding file when it differs.

PascalCase for types, methods, properties, events, and public members. camelCase for
parameters and locals. `_camelCase` for private fields. `I` prefix on interfaces.
Suffix async methods with `Async`.

Prefer explicit, intention-revealing names and small single-purpose methods. Avoid
speculative abstractions.

## Nullability

Do not suppress with `!` without documented proof that null is impossible there.
A suppression with no reason is a latent `NullReferenceException` with a note saying
someone thought about it.

## Types

- Give identifiers that share a primitive their own type, so a `UserId` cannot be
  passed where an `OrderId` is expected: `readonly record struct UserId(Guid Value)`.
  Map them to columns at the persistence boundary.
- A `switch` over a mutually exclusive enum handles every named member explicitly;
  aliases may share an arm. The fallback arm for undeclared values throws; it never
  returns a default that would hide a newly added member. Validate a `[Flags]` enum
  by its supported bits instead of by named members.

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

Follow `rules/always/no-comments.md`. Express invariants and security constraints in
types, validation, and tests, and record non-obvious decisions in documentation or an
ADR. XML documentation on a public API that defines a contract is the usual exception.
