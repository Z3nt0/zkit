# Proof skill

Proof turns a ticket or agreed user journey into repeatable verification of the
real application. Its evidence can be used in a Jira handoff or a release decision.

## Acceptance criteria

- Match the requested action. Pilot and how-to-test planning returns participants
  or roles, prerequisites, steps, expected outcomes, and pass criteria marked
  **Not run**. A verification request exercises the requested journey. Posting is
  a separately authorized action.
- Use the issue, relevant feedback and attachments, the project’s verification
  instructions, and the expected change. Resolve the target environment and
  deployed revision for the surfaces under test. A green build, current branch,
  or reachable URL alone cannot establish that the requested change is deployed.
- Run through the normal user entry point with a permitted test role and suitable
  data. Reuse existing tooling and capture the action and its observable result.
  Mark each journey **Pass**, **Fail**, or **Blocked** based on the result and
  deployment evidence. Preserve usable evidence after cleanup and report limits.
- Provide a reusable project verification template covering launch or target URL,
  readiness, revision evidence, test actors and data, driving the journey,
  capture, and cleanup. Record the tested environment, revisions, timestamp, and
  scenario outcomes so a later release check can reuse or refresh the evidence.
- Return per-ticket how-to-test steps and evidence when requested. Publish to
  the named tickets only when authorized. Report the actual comment and attachment
  results and preserve a usable draft when publication is blocked.

## Out of scope

- Deploying, merging, fixing the feature, or altering production data as part of QA.
- Introducing verification dependencies or configuring credentials in consumer repos.
- Tying the workflow to one tracker, deployment host, or browser harness.

## Verification

Use the [behavioral scenarios](../../tests/skills/proof/scenarios.md) and the
[skill validator](../../tests/skills/proof/validate-proof.ps1). The package and
installer checks confirm that both the skill and its template are discoverable.
