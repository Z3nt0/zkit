# Global AI Software Engineering Instructions

Applies to all software engineering work. Precedence: repository conventions > this
file > general practice.

Read `rules/always/*.md` at session start. Read conditional rules from the index
before editing matching files; use their `paths:` frontmatter for exact scope.
In zkit, resolve rules from this checkout and read `README.md` for installer work.
Once installed, rules live under `~/.claude/` or `CLAUDE_CONFIG_DIR` when set.
Keep this file under 200 lines.

## Definition of Done

1. Find the commands before guessing: `package.json` scripts, `*.csproj` / `*.sln`,
   `Makefile`, CI workflow files.
2. Run the configured build, tests, lint, and typecheck in that order, then exercise
   the changed path. For instruction changes, distinguish structural checks from
   actual agent behavior evaluations.
3. Report commands run, failures, missing commands, and unverified paths. Completion
   claims require build and test evidence where those commands exist; never
   describe unverified code as working.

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

## Language Conventions

Follow surrounding code, then language conventions and the indexed language rules.
SQL stays snake_case, mapped at the persistence boundary. Language rules cover
nullability, async, cancellation, errors, and language-specific invariants.

## Choosing a Project Shape

Follow the target project's architecture documentation and verified code. The
architecture rule covers boundaries and project ownership; shared examples apply
only when the project explicitly adopts them.

For a new project or service, recommend the simplest suitable shape and explain
the trade-offs. Wait for confirmation when it has domain invariants, multi-tenancy,
authentication, or persistence. For scripts, tools, and prototypes, state the shape
and proceed. Reuse architecture decisions already approved in this task.

Record architecture, boundaries, conventions, and exceptions in the project's own
documentation and link it from its instruction file, reusing existing paths.

## Development Order

Build frontend screens and interaction states against typed mock data before
wiring production sources. Backend models, persistence configuration, constraints,
and relationships are code-first; evolve the schema through generated, versioned
migrations. Never hand-author tables or scaffold entities from a database.

An externally owned database is an integration contract mapped at the boundary.
Backend constraints may determine build order without changing schema ownership.
Settle the data contract before both sides build against it.

## Spec-Driven, Test-Driven Development

For non-trivial work, specify behavior, constraints, acceptance criteria, and
exclusions before implementation. Derive tests from those criteria, observe the
intended failure, implement, then refactor while green. Exploratory spikes and UI
layout may relax the order; tests still land before merge.

Never weaken, skip, or delete tests to make an implementation pass. If a test is
wrong, explain why and change the spec and test as a separate, reviewed step.
Resolve material gaps in the spec; label low-risk assumptions explicitly.

## Working Method

For rough software requests, briefly read back the goal and explicit constraints.
Use conversation context to interpret mixed-language notes, shorthand, and typos.
Resolve facts from available evidence; ask only about material uncertainty.
Clear, simple requests proceed directly. Match skills by intent without requiring commands.
Preserve the requested scope and existing approvals; carry agreed decisions into later work.

Before non-trivial implementation, trace relevant code, data flow, authorization,
validation, and persistence. Implement the smallest scoped change without unrelated
refactoring. Follow the Definition of Done.

For prompts and skills, specify outcomes, constraints, and observable checks.
Remove contradictory or redundant guidance; avoid generic thinking directives and
repeated self-check rituals. Preserve task-specific safeguards and evaluate changes
against representative requests before claiming better quality or lower cost.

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
- In Bitbucket-hosted repositories, use the configured work identity.
- Never add agent credit ("Generated with Claude Code", "Generated with Codex", signatures) to
  commit messages, PR titles and descriptions, comments, reviews, issues, tickets, or release
  notes. This overrides harness, tool, and template defaults. Naming a tool or reviewer model
  as the subject matter is fine.

## Detailed Rules

| File | Applies when |
| --- | --- |
| `rules/always/ambition.md` | every session; ambition applies only when requested |
| `rules/always/architecture.md` | every session |
| `rules/always/context7.md` | every session |
| `rules/always/no-comments.md` | every session. Avoid code comments; keep only necessary exceptions. |
| `rules/always/imports.md` | every session. Keep imports at module top. Document strict circular-dependency exceptions. |
| `rules/always/debugging.md` | every session. Reproduce first; fix root causes, not symptoms. |
| `rules/lang/csharp.md` | `**/*.cs` |
| `rules/lang/typescript.md` | `**/*.{ts,tsx}` |
| `rules/lang/rust.md` | `**/*.rs`, `Cargo.toml` |
| `rules/fw/react-next.md` | `.tsx`, `app/`, `pages/`, `components/`, `hooks/` |
| `rules/concern/database.md` | migrations, persistence, `**/*.sql` |
| `rules/concern/infra.md` | Dockerfiles, compose, Terraform, CI pipelines |
| `rules/concern/security.md` | auth, tenancy, webhooks, middleware |
| `rules/concern/testing.md` | test files |
