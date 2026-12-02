---
paths:
  - "**/*.rs"
  - "**/Cargo.toml"
---

# Rust

Language-level rules. They apply to every Rust crate regardless of what it builds —
a service, a CLI, a library.

## Toolchain

- The checks are `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`,
  and `cargo test`, unless the repository defines its own.
- Configure lints once, in the `[lints]` table of `Cargo.toml` or the workspace, not
  per file. Enable the opt-in `clippy::unwrap_used` and
  `clippy::undocumented_unsafe_blocks` lints so the rules below are enforced.
- Do not `#[allow]` a lint to make it pass. Fix the cause, or use
  `#[expect(lint, reason = "...")]` so the exception fails once it is no longer needed.

## Types

- Wrap values that share a primitive but mean different things in a newtype, so a
  `UserId` cannot be passed where an `OrderId` is expected: `struct UserId(Uuid);`.
  Keep the field private and validate in the constructor, so every instance is valid.
- Make invalid states unrepresentable. An enum whose variants carry their data, not a
  `bool` beside `Option` fields that are only valid together.
- `match` on an enum you own lists every variant. A `_` arm hides a new variant from
  the compiler; use it only for `#[non_exhaustive]` enums from other crates.
- Borrow by default. Accept `&str`, `&[T]`, or `impl AsRef<_>` when the function does
  not need ownership. Do not `.clone()` to quiet the borrow checker; restructure
  ownership, and clone only where shared ownership is the design.
- Deserialize external input into typed structs at the boundary, validate it there,
  and trust the types inside.

## Errors and Panics

- Fallible operations return `Result`. Parsing, I/O, network calls, and user input
  are fallible.
- A panic means the program has a bug: a broken invariant or contract violation. Never
  panic for an expected failure, and never use a panic to report an error upstream.
- No `unwrap()` outside tests. Use `?`, or `expect("...")` with a message that states
  the invariant when failure is genuinely impossible.
- A library's error type is an enum that implements `std::error::Error`, `Display`,
  `Send`, and `Sync`, and exposes the underlying cause through `source()`. An
  application may aggregate errors at its top level, adding context at each layer.
- Error messages are lowercase, without trailing punctuation.
- Never discard an `Err` with `let _ =` or `.ok()` to silence a warning.

## Async

- Never block inside async code: no `std::thread::sleep`, blocking file or network
  I/O, or long CPU work on a runtime thread. Move it to `spawn_blocking`.
- Do not hold a `std::sync::Mutex` guard across an `.await`.
- A future used as a `select!` branch in a loop must be cancellation safe. Reads into
  a buffer with `read_exact`, `write_all`, and async lock acquisition are not.
- Thread a cancellation signal, such as a `CancellationToken`, through long-running
  tasks, the way a `CancellationToken` is threaded in C#.
- Keep the `JoinHandle` of any task whose result or failure matters. A dropped handle
  lets the task run on, and its result and panic are lost.

## Unsafe

- No `unsafe` without a measured need that safe Rust cannot meet.
- Every `unsafe` block states why its invariants hold in a `// SAFETY:` comment.
  Clippy's `undocumented_unsafe_blocks` lint enforces this once enabled, which makes
  it the tooling-directive exception in the no-comments rule. The comment is not the
  proof: cover the block with tests, and run them under Miri where it supports the
  code.

## Data Safety

- SQL uses bind parameters (`$1` or `?`, through `query!` or `.bind()`). Never build a
  query with `format!`.
- Money is never `f32` or `f64`. Use integer minor units or a decimal type, and keep
  the currency code with the amount.
- Timestamps are UTC (`OffsetDateTime` at UTC, or `DateTime<Utc>`), obtained from an
  injected clock rather than read from the system inside business logic.
- Types that hold secrets do not derive `Debug`. Implement a redacting `Debug`, or wrap
  the value in a type that redacts it, so a log statement cannot leak it.

## Style

`rustfmt` defaults. `snake_case` for functions, variables, and modules; `UpperCamelCase`
for types, traits, and enum variants; `SCREAMING_SNAKE_CASE` for constants and
statics. Conversions follow `as_` (cheap borrow), `to_` (costly), and `into_`
(consuming). Getters drop the `get_` prefix. Match the surrounding crate when it
differs.

## Tests

Unit tests live in a `#[cfg(test)]` module beside the code they test; integration
tests live in `tests/` and use only the public API. `unwrap()` and `expect()` are
fine in tests.
