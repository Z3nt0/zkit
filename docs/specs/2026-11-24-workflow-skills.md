# Forge, Scout, Inspect, and Tango

## Scope

Rename the three existing project workflow skills to `forge`, `scout`, and
`inspect`. Preserve Scout's repository analysis and Inspect's change review
contracts. Add Tango for an explicitly requested two-provider T3 Code workflow.
The earlier cross-agent design records the original names.

## Acceptance criteria

- **Discovery.** The package includes four directories whose names match their
  skill metadata. A local linked install exposes the same four workflows to Codex
  and Claude Code. The three prior names are retired from the local install.
- **Forge intake.** A project brief needs a goal, users, primary workflow, MVP
  scope, and success criteria. Each app surface needs an explicitly chosen
  framework or a confirmed framework-free approach. Required constraints and
  relevant data, security, integration, and deployment decisions must be resolved.
- **Forge approval.** Ask one material question at a time for missing information.
  Confirm the concrete stack, architecture, and destination in the approved
  scaffold plan before any project mutation. A request to start immediately or
  choose for the user still requires confirmation of the proposed plan.
- **Tango review.** The current provider implements. A different provider
  independently reviews the exact change in a separate T3 child task. The
  implementer validates findings, fixes applicable issues, and verifies the result.
  The reviewer inspects the actual change without editing files.
- **Tango review criteria.** The reviewer brief asks separately whether the
  change delivers the agreed behavior and whether it fits repository conventions
  and keeps future changes manageable. The reviewer reports a conclusion for
  each and identifies any missing evidence.
- **Tango availability.** Confirm the reviewer is available before implementation.
  Use Claude to review a Codex-led task and Codex to review a Claude-led task
  unless the user selects a different available reviewer. Report when the
  second provider cannot be used. Keep repository and external permissions scoped
  to the task.

The package installer and its public flags stay compatible with existing callers.
