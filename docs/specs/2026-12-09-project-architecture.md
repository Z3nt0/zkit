# Project-owned architecture

Each repository owns its architecture choice and conventions. Shared language and
engineering rules must not activate a particular architecture based on common
directory names, class suffixes, language, authentication, or tenancy.

## Acceptance criteria

1. Shared instructions point to the target project's architecture documentation.
   Existing projects retain their documented structure, checked against relevant
   code. Missing or conflicting guidance is investigated; material decisions are
   clarified without using routine work to impose a new pattern.
2. New-project planning recommends the simplest suitable structure, explains its
   trade-offs, and follows existing approval requirements. The project records
   the chosen structure, ownership and dependency boundaries, conventions, and
   exceptions, with links from its own instruction file. Existing useful document
   paths are reused; an architecture document need not have one prescribed name.
3. Retire `rules/arch/clean-cqrs.md`. Preserve its concrete .NET/EF Core/MediatR
   conventions in `skills/forge/references/clean-cqrs.md`, without path-trigger
   frontmatter. Read it only after the project explicitly chooses that approach;
   adapt useful guidance into project documentation rather than loading it as a
   global rule. CQRS remains an available choice, not a default or forbidden shape.
4. A fresh full install has no active shared CQRS rule and delivers the optional
   guide with Forge for both clients. No separate reference distribution system
   is needed. Other language rules and security invariants stay in effect.
5. When the new source includes the optional guide and omits the retired rule,
   a full install archives an existing regular `rules/arch/clean-cqrs.md` under
   the configured Claude directory's `retired-rules/arch/clean-cqrs.md`. The
   archive is outside the automatically loaded rule tree. Preserve exact bytes,
   including customizations, and use `.1`, `.2`, etc. if an archive exists.
   A successful second install creates no additional archive. Unrelated orphan
   rules remain untouched. A source that still ships the rule is not migrated.
6. `--check` reports a pending retirement as stale with exit 1 and makes no writes.
   `--skills-only` leaves the rule and archive untouched. `CLAUDE_CONFIG_DIR`
   controls both the active and retired paths. A rule or parent directory that is
   a symlink, or a rule path that is not a regular file, is a conflict: preserve
   it and its targets, report it, and exit nonzero rather than claiming retirement.
   If archival fails, retain the active rule and report failure.

## Out of scope

- Changing another project's architecture, instruction files, or source code.
- Removing CQRS as an architectural option, adding a framework, or changing
  security and authorization behavior.
- General deletion of orphan rules or overwriting existing project instructions.
- Publishing a release or pushing this change without a request.

## Verification

Exercise fresh installation, customized-rule retirement, archive collisions,
idempotence, read-only check mode, skills-only mode, alternate Claude directories,
conflicting paths, and legacy sources through the public installer CLI. Run the
full npm suite and package dry-run. Check shared guidance for stale references,
keep AGENTS.md under 200 lines, and review behavior for a layered application,
a CQRS application, and an existing undocumented project. There are no configured
build, lint, or typecheck commands; packaging validates distribution.

## Manual behavior review

- A layered C# API containing `Features/` and `*Handler.cs` follows its own
  documented structure; neither the C# rule nor shared instructions load CQRS.
- An explicitly approved EF Core/MediatR CQRS project can use Forge's optional
  guide and record adapted decisions in its own architecture documentation.
- An undocumented existing project is inspected for actual boundaries and
  conventions. Material uncertainty is clarified before an architecture change;
  folder names do not silently select a pattern.

These scenarios were reviewed against the guidance on 2026-12-09. They were not
executed as independent agent evaluations. Automated tests exercise installation
and migration behavior, not model compliance.
