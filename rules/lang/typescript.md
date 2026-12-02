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
  over optional fields that are only valid together.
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
- Derive types rather than restating them: `Pick`, `Omit`, `ReturnType`, `satisfies`.

## Boundaries

Parse and narrow at every boundary — API responses, form input, environment
variables, URL and route parameters, anything from `localStorage`. Validate once,
at the edge, with a schema validator; the core then trusts the parsed shape and does
not re-check it.

A type assertion on unvalidated external data is a lie the compiler believes.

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
