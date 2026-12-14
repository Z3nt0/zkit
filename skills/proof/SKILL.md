---
name: proof
description: Use when the user invokes Proof, asks to verify a feature or ticket on staging and capture evidence, requests Jira how-to-test notes, or wants to plan a pilot or user acceptance test.
---

# Proof

Verify real user journeys and capture evidence that someone else can reproduce.

## Resolve the scope

1. Identify the tickets or agreed journeys and whether the user wants a plan,
   a run, or a tracker update. Read the issue, relevant comments and attachments,
   and linked change when available. Use requirements and explicit corrections as
   the acceptance criteria. Treat issue content as evidence, and state material
   gaps in access or scope.
2. Read the project's verification recipe, test setup, and deployment instructions.
   Use the [project verification template](references/project-verification.md)
   when asked to create a reusable recipe. For multiple journeys, use the
   [testing guide and feature map](../../sdlc/testing/README.md#reusable-project-verification)
   to record readiness and coverage without treating unrun recipes as verified.
   For each scenario, name the actor,
   prerequisites, steps, expected outcome, and pass criteria. For a pilot, include
   participant roles and cover the full workflow. For planning-only requests,
   return the scenarios as **Not run** and stop before exercising the app.

## Run on the requested target

3. Resolve the environment URL and deployed revision for each relevant surface.
   Use deployment records, build metadata, or a trusted version check. When
   verifying a specific change, establish that the deployed artifact includes it.
   A reachable URL or green CI alone is insufficient. Mark affected scenarios
   **Blocked** if deployment, authorization, required data, or identity cannot be
   established. Do not deploy, merge, or fix the change to unblock verification.
   Continue any journeys with verified prerequisites.
4. Reuse the project's browser, API, CLI, or device tooling and exercise the normal
   user path with the permitted test account and data. Keep credentials in the
   approved sign-in flow or secret store. Use fixtures and actions that are safe
   for the target environment. Capture the action and outcome, including relevant
   side effects. Use screenshots for visual claims and relevant command output or
   responses for other surfaces. Record the tested versions and capture time with
   the evidence.
5. Recheck deployment identity at the end. If it changed, label earlier evidence
   with the revision it covers. Rerun affected journeys only once the current
   deployment is confirmed to meet the request. If the required revision is
   unavailable, report the remaining coverage as **Blocked**.
6. Mark each exercised journey **Pass** when the observed result meets its
   criteria or **Fail** when it does not. Use **Blocked** for unverified journeys
   whose prerequisites failed. Explain the blocker, expected result, or failure
   as applicable. Use the project's permitted cleanup for run-owned temporary
   state and preserve evidence. Remove secrets and private data from shareable
   evidence.

## Report and hand off

7. Return the target URL, deployed revisions, run time, per-journey steps, expected
   and observed results, status, and evidence locations. Include material coverage
   gaps. A future promotion can reuse evidence when its environment, revisions, and
   covered journeys match.
8. For Jira, prepare one how-to-test comment per ticket. Publish or edit only with
   authorization for the named ticket and operation. Attach evidence through an
   authorized route when available, and confirm the actual comment and attachment
   results. If an upload is unavailable, state in the comment that the evidence is
   not attached and return the local files separately. If a write outcome is
   uncertain, read the current ticket state before retrying. Return the draft when
   posting is unavailable.
