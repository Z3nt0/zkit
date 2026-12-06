# Project verification template

Keep a filled copy with the owning project's QA or run instructions. Use existing
commands and stable user-facing handles. Store credential references and account
roles here. Enter or retrieve secret values through the project's approved flow.
Start with one repeatable journey and exercise the recipe before sharing it.

## Target and readiness

- Record the environment URL or local launch command and what proves readiness.
- For each surface, name the source of the deployed version and how to verify it
  includes the expected change. Include any conditions required to test safely.

## Actor and fixtures

- Name the test role, sign-in route, tenant or data scope, and how to prepare or
  recognize the needed fixture. Record when sessions or test data require isolation.

## User journey

- Name the acceptance criterion. List the exact user steps and what to observe
  after each meaningful action. Include expected side effects when relevant.
- Give the command, route, or stable controls that exercise the journey.

## Evidence and cleanup

- Say which actions and results to capture, where to retain them, and how to share
  them safely. Record environment, revisions, timestamp, and outcome with the run.
- Describe how to remove temporary state and stop processes the run created.
  Check that the evidence is still accessible after cleanup.
