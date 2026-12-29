---
name: forge
description: Use when the user says "start a new project", "scaffold a starter repo", or otherwise asks to turn a brief into a new application or repository after choosing its stack and architecture.
---

# Forge

Turn a project brief into the smallest viable, documented, and verified project.
Work in intake and planning mode until the user approves a concrete scaffold plan.

## Intake gate

1. Read [intake.md](references/intake.md). Establish the project's goal, users,
   primary workflow, MVP scope, and success criteria from the request and any
   supplied context. If the goal is missing, start by asking for the project idea.
2. Resolve the framework choice for each application surface or confirm that it
   will use no framework. A language choice alone leaves the framework open.
   If the user delegates the choice, propose a concrete framework and wait for
   confirmation. Reuse choices the user already made.
3. Resolve other decisions that affect the scaffold, including relevant data,
   security, integrations, deployment, constraints, and the absolute destination.
   Ask one material question at a time and wait for the answer. Read-only
   destination inspection is allowed during intake.

## Plan and approval

4. Recommend the simplest architecture that satisfies the agreed requirements.
   Read [architecture-selection.md](references/architecture-selection.md).
5. Use [scaffolding.md](references/scaffolding.md) to verify the tools and commands.
   Present the stack, architecture and trade-offs, scope and exclusions, exact
   destination, repo structure, dependencies, documentation, verification
   commands, and material risks.
   For an applicable UI scaffold, include a project-level design specification
   following the [design-engineering workflow](../../sdlc/architecture-and-design/design-engineering.md).
   Reuse a supplied system and agreed decisions; keep future feature details Draft
   rather than expanding the scaffold into application implementation.
6. Obtain explicit approval of that concrete plan before creating or modifying
   files, installing dependencies, initializing Git, or changing external state.
   An instruction to start immediately or choose for the user does not approve a
   plan they have yet to see. If a material choice changes, confirm the revised
   plan before acting.

## Scaffold and verify

7. Follow the approved plan and [scaffolding.md](references/scaffolding.md).
   Stop if the destination is non-empty or a tool needed for the approved plan
   cannot be verified. Keep credentials and shared infrastructure outside the
   scaffold unless specifically authorized.
8. Follow [repository-docs.md](references/repository-docs.md). Keep repository
   `AGENTS.md` project-specific. Record the agreed intake as the project goals.
   When the scaffold has a deployment target, use the
   [deployment guide](../../sdlc/deployment/README.md) to establish the applicable
   release and recovery runbook. Documenting a target does not authorize deployment.
9. Build and test the scaffold. Run lint, typecheck, and formatting checks when
   configured. Report the exact commands, results, and anything unverified.
   Suggest the first thin vertical feature when useful. Implement it only if requested.
