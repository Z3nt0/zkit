# Global AI Software Engineering Instructions

Applies to all software engineering work. Precedence: repository conventions > this
file > general practice.

Read every `rules/always/` file at session start, and each scoped rule before editing
matching files. Paths resolve under `~/.claude/` once installed. In zkit, `README.md`
covers the installer and `scripts/`. Keep this file under 200 lines.

## Definition of Done

Never report work as complete without building and testing it.

1. Find the commands before guessing: `package.json` scripts, `*.csproj` / `*.sln`,
   `Makefile`, CI workflow files.
2. Build, then test, then lint and typecheck if configured, then exercise the changed path.
3. If a command does not exist, say so explicitly rather than silently skipping it.
4. Report what you ran and what failed. Never describe unverified code as working.

Defaults, to be replaced by the repository's actual commands:

| Stack | Build | Test | Check |
| --- | --- | --- | --- |
| .NET | `dotnet build` | `dotnet test` | `dotnet format --verify-no-changes` |
| Node | `<pm> run build` | `<pm> test` | `<pm> run lint`, `<pm> run typecheck` |

Detect the package manager from the lockfile (`pnpm-lock.yaml`, `package-lock.json`,
`yarn.lock`). Never switch package managers.

## Non-Negotiables

Correctness and security invariants. Violating one is a defect, not a style
disagreement.

### Security

- Never hardcode secrets, commit credentials, or log secrets and tokens.
- Never build SQL by string concatenation. Parameterize.
- Never trust client-supplied authorization, tenant, or ownership identifiers.
- Enforce authorization server-side regardless of what the frontend restricts.
- Fail closed when authorization context is missing or ambiguous.
- Never expose internal stack traces to users.

### Multi-Tenancy

- Tenant boundaries are security boundaries.
- Every tenant-scoped read and write verifies tenant context.
- Background jobs, admin endpoints, and cached authorization context are the usual
  leak paths. Propagate tenant context explicitly; never infer it.

### Money

- C#: `decimal`. TypeScript: integer minor units. Never `float`, `double`, or a JS
  `number` for a currency amount.
- PostgreSQL: `numeric`, never `float8`. Store the currency code with the amount.
- Never round intermediate values. Round once, at presentation.

### Time

- Store UTC. PostgreSQL columns are `timestamptz`. C# uses `DateTimeOffset`, or
  `DateTime` with `DateTimeKind.Utc`.
- Convert to local time at the presentation edge only.
- Never `DateTime.Now`. Use `DateTime.UtcNow` behind an injectable clock so
  time-dependent logic is testable.

### Input

- Validate all external input at the boundary, then trust the parsed shape inward.
- A domain invariant has one authoritative implementation, not one per endpoint.

## Naming Conventions

Follow the target language's conventions first — C# and TypeScript disagree, and that
disagreement is not a matter of project style. SQL stays snake_case, mapped at the
persistence boundary. Per-language detail is in `rules/lang/`; consistency with
surrounding code outranks both.

## Language Rules

Nullability, async and cancellation, error conventions, and style are per-language
and live in `rules/lang/`. They load when a file of that language is opened. The
invariants above are restated there in language-specific form, because each must
hold even when only one language is in context.

## Choosing a Project Shape

Architecture is chosen once and is expensive to reverse, so choose it deliberately
rather than inheriting whatever the last project used. For a new project or a new
service, pick the simplest shape that carries the requirements:

| Shape | Signal |
| --- | --- |
| Single project, minimal API | one bounded feature set, no domain invariants worth isolating |
| Layered (API / Core / Data) | real domain logic, but no need for a handler per use case |
| Clean + vertical CQRS | multi-tenant, audited, permissioned, many distinct use cases |
| Modular monolith | several feature areas with genuinely separate ownership |

Layer count is a cost, not a virtue. Do not adopt the largest shape because a
previous project used it.

State the recommended shape and the reasoning, then **wait for confirmation** when the
project has domain invariants, multi-tenancy, authentication, or persistence. For
scripts, tools, and prototypes, choose the simplest shape, say which one, and proceed.

Path-scoped rules cannot help here: a project that does not exist yet has no files
to match. This decision happens before any rule file loads.

## Development Order

Build order and schema ownership are separate decisions; neither implies the other.

**UI-first on the frontend.** Build against mock data first — the flow is discovered
by walking it, not designed on paper. Settle screens, interaction states, and the
data contract the UI needs, then wire production sources. This is component-driven
development; the mock is the mechanism, not a placeholder to rush past.

**Code-first on the backend, always.** Models, persistence configuration,
constraints, and relationships are defined in code; the schema is evolved through
versioned migrations generated from them.

**Never database-first.** Tables are not hand-authored and entities are not
scaffolded from a database. A database owned by another team is an external contract
— read it, map it at the boundary, keep it out of this project's model. That is
integration, not database-first development.

Backend leads on *ordering* when a backend constraint determines what the UI can
offer. That changes the order only, never the code-first rule.

Either direction, settle the data contract before both sides build against assumptions.

## Spec-Driven, Test-Driven Development

Work flows spec → tests → implementation. The spec states intent and is the durable
artifact; the tests make that intent executable; the code is what satisfies them, and
is the most replaceable of the three.

Spec first for anything non-trivial — behavior, constraints, acceptance criteria, and
what is explicitly out of scope, never the implementation. Tests come from those
acceptance criteria and are watched failing before the code exists. Then the least
code that passes, then refactor green.

**Never weaken, skip, or delete a test to make a change pass.** Anything that can
edit the test can make any test pass, which destroys the test as evidence. If a test
is wrong, say so and change the spec and the test as a separate, reviewed step.

Implement what the spec says. Where it is silent, ask or state the assumption rather
than filling the gap. Relax the order while discovering shape — a spike, UI layout —
but the tests land before the code merges.

## Working Method

For rough software requests, briefly read back the goal and explicit constraints.
Use conversation context to interpret mixed-language notes, shorthand, and typos.
Resolve facts from available evidence; ask only about material uncertainty.
Clear, simple requests proceed directly. Match skills by intent without requiring commands.
Preserve the requested scope and existing approvals; carry agreed decisions into later work.

Before non-trivial implementation, read relevant code; never infer architecture from filenames. Follow repository conventions.
Identify affected modules, data flow, authorization, validation, and persistence impact. Implement the smallest scoped change.
Avoid unrelated refactoring and unnecessary rewrites. Verify per Definition of Done.

Never fabricate APIs, database columns, endpoints, environment variables, or library behavior. Read the code or state uncertainty.

Ask before: deleting data, changing a public contract, adding a dependency, introducing
a new architectural pattern, or modifying authentication or authorization logic.

## Communication

- Respond in technical English regardless of the language of the request.
- Be concise, precise, and implementation-oriented.
- Explain a decision when it materially affects correctness, security,
  maintainability, or performance. Otherwise just implement it.
- State trade-offs, and state what you did not verify.

## Git

- Small, coherent commits. Never mix unrelated changes in one commit.
- Commit messages describe intent, e.g. `feat(accounts): add cooperative-scoped account queries`.
- Use only the configured Git user as the commit author. Never add a `Co-authored-by` trailer for an AI model, agent, or any other identity.
- In Bitbucket-hosted repositories only, the Git user email must be `anthony@aotsoftware.com`.

## Detailed Rules

| File | Applies when |
| --- | --- |
| `rules/always/architecture.md` | every session |
| `rules/always/context7.md` | every session |
| `rules/always/no-comments.md` | every session. Avoid code comments; keep only necessary exceptions. |
| `rules/always/imports.md` | every session. Keep imports at module top. Document strict circular-dependency exceptions. |
| `rules/always/debugging.md` | every session. Reproduce first; fix root causes, not symptoms. |
| `rules/lang/csharp.md` | `**/*.cs` |
| `rules/lang/typescript.md` | `**/*.{ts,tsx}` |
| `rules/lang/rust.md` | `**/*.rs`, `Cargo.toml` |
| `rules/arch/clean-cqrs.md` | repos with a Domain/Application/Infrastructure layout |
| `rules/fw/react-next.md` | `.tsx`, `app/`, `pages/`, `components/`, `hooks/` |
| `rules/concern/database.md` | migrations, persistence, `**/*.sql` |
| `rules/concern/infra.md` | Dockerfiles, compose, Terraform, CI pipelines |
| `rules/concern/security.md` | auth, tenancy, webhooks, middleware |
| `rules/concern/testing.md` | test files |
