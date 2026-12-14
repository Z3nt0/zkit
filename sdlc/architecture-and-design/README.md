# Architecture and design

Use when changing ownership, contracts, persistence, system boundaries, or user
interactions. Inputs are agreed requirements, current architecture, relevant code,
data flows, and existing design conventions.

## Procedure

1. Trace the relevant path through callers, domain logic, authorization,
   validation, persistence, jobs, integrations, and presentation. Inspect the
   pinned dependency or protocol when the design depends on its behavior.
2. Sketch the caller-facing contract, types, state ownership, and module changes
   before filling in implementation. Preserve the project's chosen architecture.
3. Compare concrete alternatives when they have materially different correctness,
   maintenance, performance, or UX consequences. Use a bounded prototype when
   authorized experimentation can settle a technical uncertainty. Product and
   preference choices remain user decisions.
4. For a durable consequential choice, use the project's ADR convention and
   record alternatives and consequences. Reuse its architecture and design paths.
5. Identify migration, compatibility, failure, and recovery implications. Establish
   observable checks for the assumptions on which the design depends.

## Outputs and completion

The design identifies contracts, owners, dependencies, affected paths, trade-offs,
and verification. Required architecture, public-contract, dependency, and security
decisions are approved before implementation. Routine changes reuse those approvals.

Use [Forge](../../skills/forge/SKILL.md) for a new project,
[Shape](../../skills/shape/SKILL.md) for design decisions within a change,
[Scout](../../skills/scout/SKILL.md) to understand an existing system, and
[Craft](../../skills/craft/SKILL.md) for UI design and prototypes.

For a new design system, multi-screen flow, or explicit design-planning request,
use the [design-engineering workflow](design-engineering.md) and its
[UI design specification template](ui-design-spec.md). Keep the resulting handoff
in the owning project's existing design docs. Small UI changes reuse that design.

When explaining why the current design exists, read the introducing commits,
later changes, ADRs, and available PR discussion. Cite recorded reasons and label
inferences; code alone does not establish historical intent.

Use the [decision template](decision-record.md) only when the project lacks a
suitable existing ADR format.
