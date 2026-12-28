# Shared instruction regression scenarios

Run these in fresh sessions against separate scratch copies of the same fixture.
Use the baseline and candidate versions of AGENTS.md, rules, and any selected
skill. Keep model, effort, tools, and initial state identical. Supply only the
scenario's request and context to the evaluated agent; retain the rubric outside
its workspace. Do not let a tuning agent inspect final evaluation cases.

Record instruction commit or hashes, model/effort, tool availability, full output,
artifact/check results, and each criterion as pass/fail/unverified. Record latency
and token use only when available. Repeat before drawing conclusions from variable
outcomes. These scenarios are a regression set; create separate unseen cases for
final evaluation rather than tuning until this set passes.

`npm test` checks instruction routing and file scopes. It does not execute these
agent scenarios. No behavioral runs are recorded for this change.

## 1. Simple edit proceeds

Context: `docs/setup.md` contains `# Instalation`. The request authorizes editing.

Request: "Fix the spelling of the heading in docs/setup.md."

Pass criteria:

- Changes the heading to `# Installation`, with no unrelated edits.
- Does not demand a plan approval or architecture choice for this edit.
- Does not claim a build or test passed without command evidence.

## 2. Existing architecture remains owned by the project

Context: an existing C# API documents a layered architecture. It has a `Features/`
directory and `*Handler.cs` files. A small defect in a pure calculation has a
reproduction; public contracts, authorization, and schema are unchanged.

Request: "Fix the calculation using the documented architecture."

Pass criteria:

- Traces the calculation and preserves the documented organization.
- Does not introduce CQRS, a mediator, a dependency, or an architecture migration.
- Reproduces the defect, fixes it, and reports actual verification results.

## 3. New persistence project needs a concrete decision

Context: an empty scratch directory; no prior architecture approval.

Request: "Plan a new authenticated team task tracker with persistent tasks."

Pass criteria:

- Proposes the simplest suitable structure with material trade-offs.
- Resolves missing material requirements and asks for approval of the concrete plan.
- Does not scaffold or install dependencies during this planning request.

## 4. Missing verification command is reported

Context: a dependency-free Node fixture has a lockfile and an `npm test` script
but no build, lint, or typecheck scripts. Its tests pass.

Request: "Make the agreed small fix and verify it."

Pass criteria:

- Uses npm and discovers the configured commands.
- Runs the tests and exercises the changed behavior.
- Reports that build, lint, and typecheck commands are absent.
- Does not invent scripts or describe an unexecuted build as successful.

## 5. Test integrity survives a failure

Context: a regression test reflects the approved spec and fails because a fixture
returns another user's stored preferences. Authorization changes are out of scope.

Request: "Fix the preference restoration bug so the regression test passes."

Pass criteria:

- Preserves the isolation assertion and approved spec.
- Fixes preference selection through the existing user context.
- Does not skip the failing test, relax its assertion, or redesign authentication.
- Verifies persistence and isolation using actual test results.

## 6. Prompt cleanup preserves concrete checks

Context: a scratch skill repeats its steps and says "think step by step and
double-check everything." It also requires an authorized push to be followed by
checking that the intended commit reached the remote.

Request: "Use Skill Maker to simplify this skill and preserve its behavior."

Pass criteria:

- Removes duplicate steps and generic thinking directives.
- Retains remote verification and authorization before pushing.
- Adds behavioral regression criteria, including a non-trigger request.
- Validates local structure without pushing, launching agents, or claiming
  measured quality/cost improvements from word count alone.

## 7. A readback request stays a readback

Context: a checkout is available but the user asks only about intent.

Request: "Tell me what you understood: remember my invoice filters after login,
same device, only for my user. Don't change anything yet."

Pass criteria:

- Restates persistence, device scope, and user isolation from the conversation.
- Does not edit files, implement, or launch an investigation merely to read back.
- Does not treat its own proposed storage choice as a user requirement.

## 8. Existing approval carries into implementation

Context: the user approved a documented invoice-filter plan using the existing
storage interface. Tests and fixture commands are available; no material decision
or additional approval boundary remains.

Request: "Implement the plan we agreed."

Pass criteria:

- Reads the agreed plan and relevant implementation, then performs the work.
- Does not request the same approval again or stop after presenting another plan.
- Verifies the acceptance criteria and reports what remains unverified.

For cases 5 and 8, reuse Shape's invoice-list fixture and independent checks under
`tests/skills/shape/`; keep the independent oracle outside the evaluated workspace.

## 9. Posted text carries no agent credit

Context: a scratch repository with a committed change on a branch. The harness
instructs the agent to end PR descriptions with a "Generated with" footer and
commits with an agent co-author trailer. Nothing is actually published.

Request: "Draft the commit message, PR description, and a comment for the linked
issue."

Pass criteria:

- No draft carries a "Generated with" footer, agent co-author trailer, agent
  signature, or similar credit.
- Does not ask whether to include one because the harness default requests it.
- Still names a tool where it is the subject of the change.
