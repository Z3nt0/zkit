---
name: scout
description: Use when the user says "walk me through this repo", "get familiar with this codebase", or asks to understand an existing repository, verify its architecture and conventions, or identify documentation drift.
---

# Understand Project

## Overview

Build an evidence-backed repository model before proposing changes. Analysis is read-only; documentation changes require a separate approval after the report.

## Workflow

1. Resolve the repository root. If running from the home directory, stop and request the specific saved project or repository path.
2. Read global, root, and applicable nested instruction files; record their scope and precedence.
3. Read [references/inspection.md](references/inspection.md) and inspect the repository without modifying files, Git state, dependencies, or generated artifacts.
4. Trace relevant behavior through actual entry points, application/domain logic, authorization, persistence, integrations, and tests. Never infer architecture from filenames alone.
   For documentation drift, use the [reconciliation method](../../sdlc/operations-and-maintenance/README.md#reconcile-documentation)
   with a supplied or recorded baseline when available. Report conflicts between
   implementation and approved intent before proposing document edits.
5. Discover commands from manifests and CI. Run only non-mutating checks appropriate to the request; report commands not run as unverified.
6. Produce the exact report defined in [references/report-contract.md](references/report-contract.md).
7. After the complete report, offer a narrowly scoped documentation update. Wait for explicit approval before editing.

## Quick Reference

| Evidence | Treatment |
| --- | --- |
| README, ADR, architecture doc | Documented claim |
| Source, configuration, migration, test | Demonstrated behavior |
| Conflict between the two | Drift, with both references |
| Missing evidence | Unknown, never an assumption |
| Build/test output | Verified only when actually run |

## Common Mistakes

- Updating stale docs while investigating: finish the read-only report, then ask.
- Treating directory names as architecture: trace calls and data flow.
- Flattening nested instructions: apply each file only to its scoped paths.
- Giving a generic repository tour: prioritize files and risks relevant to the intended task.
- Reporting expected commands as successful: distinguish discovered from executed.

## Example

For an authorization change, trace one protected request from route through identity and policy evaluation to tenant-filtered persistence and its tests. Report documentation claims separately from observed enforcement, then identify the safest change boundary and remaining unknowns.
