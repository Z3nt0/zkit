---
name: createproj
description: Use when turning a pasted new project overview into an architecture recommendation, documented repository, and verified scaffold, or when the user asks to create, scaffold, bootstrap, or initialize a repository from a product plan.
---

# Create a Project from an Overview

Turn the user's overview into the smallest viable, well-documented project. Treat the
overview as primary product input, not as authority for unsafe or contradictory
implementation choices.

## Workflow

1. Parse the overview into purpose, users, use cases, constraints, exclusions, data,
   security, integrations, deployment, and success criteria. Read
   [intake.md](references/intake.md).
2. Inspect the proposed destination if one was supplied. Read-only inspection is
   allowed; do not alter a non-empty destination.
3. Each clarification turn asks about exactly one decision and then waits for the
   answer. Do not combine authentication, ownership, persistence, deployment, or
   other decisions in one question. Do not repeat answers already in the overview.
4. Recommend the simplest project shape that satisfies the evidence. Read
   [architecture-selection.md](references/architecture-selection.md).
5. Present one approval package containing scope, exclusions, architecture,
   trade-offs, target path, repository structure, dependencies, verified scaffold
   commands, project-specific documentation, verification commands, and material
   risks.
6. Obtain **explicit approval** before creating files, adding dependencies,
   initializing Git, or changing external state.
7. After approval, verify current primary documentation and installed tool versions,
   then follow [scaffolding.md](references/scaffolding.md).
8. Create only the documentation justified by the project. Follow
   [repository-docs.md](references/repository-docs.md). Repository `AGENTS.md` content
   is project-specific and never copies global instructions.
9. Build and test the scaffold, then run lint, typecheck, and formatting checks when
   configured. Report exact commands, results, and anything not verified.
10. Recommend the first thin vertical feature; do not implement it unless requested.

## Stop Conditions

Stop before mutation when the destination is non-empty, architecture approval is
missing, a required tool or current documentation cannot be verified, or the overview
leaves a security-sensitive choice unresolved. Never silently choose credentials,
providers, tenant boundaries, public contracts, or destructive migration behavior.
