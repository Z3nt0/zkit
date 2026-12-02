---
paths:
  - "**/*.{ts,tsx,mts,cts}"
---

# TypeScript

Language-level rules. They apply to every TypeScript file regardless of framework —
a React component, a Node CLI, a build script. Framework conventions live in
`fw/react-next.md`.

## Strictness

- `strict` mode on. Do not relax a compiler flag to make an error go away.
- No `any` without a documented reason. Use `unknown` when the type is genuinely
  unknown, then narrow.
- No non-null assertion (`!`) without documented proof that null is impossible
  there. An unexplained `!` is a runtime crash with a note saying someone thought
  about it.
- No `@ts-ignore`. `@ts-expect-error` with a reason, so it fails when the underlying
  problem is fixed.

## Types

- Make invalid states unrepresentable. Discriminated unions over boolean flags and
  over optional fields that are only valid together. Use one discriminant name across
  a codebase: `kind`, unless the codebase already uses another.
- Brand identifiers that share a primitive but mean different things, so a `UserId`
  cannot be passed where an `OrderId` is expected:
  `type UserId = string & { readonly __brand: 'UserId' }`. Create them in the
  boundary parser for external input, or in one domain constructor for IDs the
  application generates.
- A `switch` over a union or enum is exhaustive: the `default` branch assigns the
  value to a `never` variable, so a new variant fails compilation until it is handled.
- Prefer a union of string literals to a TypeScript `enum`.
- `readonly` on data that should not be mutated after construction; it costs nothing
  and documents intent.
- Type the API contract once, generated from the schema where the toolchain allows.
  A hand-maintained duplicate of a server type drifts silently.
- Derive types rather than restating them: `Pick`, `Omit`, `Parameters`,
  `ReturnType`, `Awaited`, and `typeof`, before declaring a new interface.
- Pass an options object instead of several positional parameters, so argument order
  cannot be confused. Skip this on hot paths such as render loops, tokenizers, and
  parsers, where the allocation matters.

## Narrowing and Assertions

- Narrow in this order of preference: a discriminant check, the `in` operator,
  `typeof` or `instanceof`, a user-defined type guard, and an `as` assertion last.
- No `as` on a value that has not been validated. Use `satisfies` to check a value
  against a type without widening its literals.
- When removing an `as`, find why inference failed: a missing discriminant, an
  over-wide source type, or an unparsed boundary. Fix that instead of moving the cast.
- A type guard checks everything its return type claims. A guard that lies is worse
  than `as`, because its name says the value is safe. Name guards `isX` or `hasX`.

## Boundaries

Parse and narrow at every boundary — API responses, form input, environment
variables, URL and route parameters, anything from `localStorage`. Validate once,
at the edge, with a schema validator; the core then trusts the parsed shape and does
not re-check it.

A type assertion on unvalidated external data is a lie the compiler believes.

Persisted JSON carries a version, and its parser handles an unreadable or older
payload explicitly instead of assuming the current shape.

## Async

- No floating promises. Await, return, or explicitly mark it as ignored.
- Pass an `AbortSignal` through cancellable operations, the way a
  `CancellationToken` is threaded in C#.
- `Promise.all` for independent work; sequential `await` in a loop is the N+1 of the
  frontend.
- Errors in `catch` are `unknown`. Narrow before using them.

## Errors

- Throw `Error` subclasses, never strings or plain objects.
- Handle the failure path deliberately: a result type for expected outcomes, a throw
  for exceptional ones. Be consistent within a codebase.
- Never swallow an error to silence a lint warning.

## Values

- Money as integer minor units. Never a floating-point `number` for a currency
  amount. Format at render.
- Dates arrive and are stored as UTC ISO strings; convert only at the presentation
  edge.
- No secrets in source, and nothing secret in code that reaches a client bundle.

## Style

camelCase for variables, functions, parameters, and object properties. PascalCase
for types, interfaces, enums, and components. SCREAMING_SNAKE_CASE for module-level
constants. Match the surrounding file when it differs.
