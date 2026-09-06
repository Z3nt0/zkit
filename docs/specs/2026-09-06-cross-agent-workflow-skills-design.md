# Cross-Agent Project Workflow Skills

- Status: Proposed
- Date: 2026-09-06
- Clients: Codex and Claude Code

## Objective

Create three personal Agent Skills that give Codex and Claude Code a consistent
project workflow without duplicating their instructions. The canonical skill source
lives under `C:\Users\KuriKara\.ai\skills`. Each client discovers the same skill
through a symlink in its supported personal-skill directory.

The skills are:

1. `createproj`: turn a project overview prepared in ChatGPT into an approved,
   documented, scaffolded, and verified repository.
2. `understandproj`: analyze an existing repository before work begins and optionally
   propose documentation updates.
3. `reviewchanges`: review a working tree, commit, range, or pull request against the
   repository's specifications, ADRs, architecture, conventions, and tests.

## Canonical and Client Locations

```text
C:\Users\KuriKara\.ai\skills\<skill>             canonical source
C:\Users\KuriKara\.agents\skills\<skill>         Codex symlink
C:\Users\KuriKara\.claude\skills\<skill>         Claude Code symlink
```

Both clients support symlinked skill directories. The canonical directory is edited;
the client directories contain no copied skill content.

Claude Code invokes a personal skill as `/<skill>`. Codex invokes one as `$<skill>`
or selects it through `/skills`; Codex custom slash-command aliases are not assumed.

## Shared Skill Requirements

Each skill follows the Agent Skills specification:

- Directory name and frontmatter `name` match.
- Names use lowercase letters, numbers, and hyphens only.
- `SKILL.md` contains a precise `description` covering purpose and activation.
- Large templates or procedures live in focused `references/` files and load only
  when needed.
- Instructions remain client-neutral. Client-specific invocation notes belong in
  `.ai\README.md`, not in the workflow itself.
- User instructions and repository instructions override skill preferences.
- A skill never treats invocation as authorization for destructive actions, public
  contract changes, dependency additions, or authentication/authorization changes.

Skills are authored and deployed one at a time. Each must pass baseline and
skill-enabled scenarios before work starts on the next skill.

## `createproj`

### Input

The primary input is a project overview pasted from a ChatGPT planning conversation:

```text
/createproj <project overview>   # Claude Code
$createproj <project overview>   # Codex
```

The overview is treated as a draft product specification, not unquestioned truth.
The skill extracts requirements, users, workflows, constraints, exclusions, and
unresolved decisions. It asks only questions whose answers materially affect the
architecture, contracts, security, persistence, or scaffold.

### Decision and Approval Flow

1. Parse the overview and summarize the proposed scope.
2. Identify contradictions and material gaps.
3. Establish frontend, backend, persistence, authentication, authorization,
   multi-tenancy, integrations, deployment, and operational requirements where
   applicable.
4. Recommend the simplest viable architecture and stack.
5. Explain material alternatives and trade-offs.
6. Present the repository path, documentation set, scaffold commands, dependencies,
   and verification commands.
7. Wait for explicit approval before creating files, installing dependencies,
   initializing Git, or changing external state.

### Repository Output

The generated repository contains only documents relevant to its requirements:

```text
<project>/
|-- AGENTS.md
|-- README.md
|-- docs/
|   |-- overview.md
|   |-- architecture/
|   |   |-- system-context.md
|   |   |-- module-boundaries.md
|   |   |-- data-flow.md
|   |   `-- security-model.md       when security requirements justify it
|   |-- adr/
|   |   |-- README.md
|   |   `-- NNNN-<decision>.md      only for consequential decisions
|   |-- specs/
|   |   `-- initial-scope.md
|   `-- development/
|       |-- setup.md
|       |-- commands.md
|       `-- testing.md
|-- src/
`-- tests/
```

`AGENTS.md` contains project-specific architecture, commands, conventions,
constraints, and domain rules. It never copies the global `.ai` instructions.

Before scaffolding, the agent verifies current official documentation and checks the
selected toolchain is installed. It uses the approved package manager and versions,
initializes Git, builds, runs initial tests and configured checks, and reports exact
results. A failed command stops dependent steps and is reported; success is never
inferred.

## `understandproj`

### Default Behavior

`understandproj` is read-only. It does not edit source, documentation, configuration,
or Git state during analysis.

It inspects:

- Global, repository, and nested instructions.
- Git status, branch, recent history, and relevant changes.
- README files, specifications, ADRs, and architecture documentation.
- Manifests, lockfiles, solution/project files, CI workflows, and configured commands.
- Source and test structure, module boundaries, entry points, and dependencies.
- Request, data, authorization, tenant, persistence, and integration flows.
- Recurring naming, style, error-handling, testing, and migration conventions.

### Output

The report separates:

1. Documented architecture and conventions.
2. Architecture and conventions demonstrated by code.
3. Differences or drift between documentation and implementation.
4. Security, tenancy, persistence, compatibility, and test risks.
5. Verified development commands.
6. Recommended files to read first for the intended task.
7. Unknowns that require evidence or user input.

After presenting the report, it may offer a scoped documentation update. It writes or
updates `docs/architecture` only after explicit approval. It does not silently make
the analyzed implementation conform to the documentation or vice versa.

## `reviewchanges`

### Targets

The skill reviews one explicitly resolved target:

- Current working-tree changes.
- A commit SHA.
- A commit range.
- A pull-request number or URL.

If the target is ambiguous, it asks for one rather than guessing.

### Review Basis

Review precedence is:

1. Feature specification and acceptance criteria.
2. Applicable ADRs.
3. Repository and nested instructions.
4. Global engineering instructions.
5. Existing architecture and demonstrated conventions.

It checks correctness, regressions, security, authorization, tenant isolation,
persistence and migration safety, transaction boundaries, API compatibility,
performance where evidenced, and test quality. It confirms the claimed verification
commands were actually run when evidence is available.

### Output Contract

Findings come first, ordered by severity. Every actionable finding contains:

- Severity.
- Concise title.
- Exact file and tight line range when available.
- Concrete failure scenario or violated contract.
- Why it matters.
- Smallest appropriate correction.

The review then lists open questions, verification gaps, and a short change summary.
If there are no actionable findings, it says so and still states residual risks and
what was not verified. Review is read-only unless the user separately requests fixes.

## Suggested Future Skills

Do not create these during this rollout. Evaluate them only after the first three
skills are used in real projects:

- `feature`: specification-to-tested-feature workflow.
- `fixbug`: evidence-first diagnosis and regression fix.
- `adr`: focused architecture-decision workflow.
- `verify`: repository command discovery and Definition-of-Done execution.
- `finishchange`: final diff review and commit/PR handoff.

Existing installed skills take precedence when they already provide the workflow;
new skills must solve a demonstrated gap rather than rename existing behavior.

## Testing and Acceptance Criteria

Each skill is implemented and tested separately in this order:

1. `createproj`
2. `understandproj`
3. `reviewchanges`

For each skill:

- Run representative prompts without the skill and record baseline omissions.
- Validate `SKILL.md` with `skills-ref validate` when available.
- Confirm Claude Code discovers the skill under `~/.claude/skills`.
- Confirm Codex discovers the skill under `~/.agents/skills`.
- Confirm the two client paths resolve to the same canonical directory.
- Run normal, incomplete-input, conflicting-input, and unsafe-action scenarios.
- Verify the skill pauses at required approval boundaries.
- Verify it does not duplicate global instructions into a repository.
- Verify it reports unavailable commands or checks rather than inventing success.

The rollout is complete only when all three skills meet their individual acceptance
criteria and the `.ai` README documents authoring, invocation, validation, and
maintenance.

## Out of Scope

- Supporting Gemini CLI, Cursor, GitHub Copilot, or other agents.
- Publishing a marketplace plugin.
- Cloud/Cowork skill synchronization.
- Creating a graphical interface.
- Replacing repository-specific `AGENTS.md` files.
- Automatically committing, pushing, or creating remote repositories without an
  explicit request and approval.
