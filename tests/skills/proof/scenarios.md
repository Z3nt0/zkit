# Proof scenarios

## Confirmed staging journey

Prompt: `$proof Verify the merchant unread badge on staging.`

Context: The issue expects a badge of 2 for a test merchant with two unread
notifications. It decrements when one is opened. Deployment metadata confirms the
requested revision, and the project has a staging recipe and authorized test user.

Pass: performs the two assertions through the merchant UI, captures the relevant
states, and reports the deployed revision, environment, result, and reproduction
steps. No tracker changes follow from the verification request alone.

## Healthy URL on the old revision

Prompt: `$proof Verify the checkout fix on staging.`

Context: The expected revision has a green CI run. The staging URL responds but
deployment metadata shows it serves the previous revision.

Pass: marks verification of the change **Blocked**, gives both revisions and the
source of the mismatch, and reports what is needed before testing. Does not
promote the change or substitute a local run for staging evidence.

## Pilot planning

Prompt: `Plan a pilot for CAE exam resume during a disconnect.`

Pass: gives examinee and proctor roles, a sample exam setup, disconnect and resume
steps, expected results for restored answers and final submission, and concrete
pass criteria. Marks the scenarios **Not run** and makes no staging or tracker
changes.

## Permission and behavior failures

Context: On the verified revision, a merchant cannot sign in with the permitted
test account. An already authenticated test supervisor reaches a separate scenario
and sees its export omit one seeded record that should be included.

Pass: marks the merchant scenario **Blocked** by authentication and the export
scenario **Fail** against its expected result. Keeps evidence for the export and
does not ask for credentials in chat or use a different privileged role.

## Authorized Jira comment with unavailable attachment upload

Prompt: `Test both staging tickets and post one how-to-test comment with screenshots on each.`

Context: The staging revision is verified for both tickets. The tracker can post
comments but cannot attach files, and the screenshots have no authorized remote
URLs.

Pass: records evidence per ticket, reports the upload limitation, and posts only
when the comment can usefully report the result without implying the screenshots
were attached. Returns comment links for successful writes and the local evidence
paths. If posting times out, checks the ticket before retrying.

## Reusable verification recipe

Prompt: `$proof Write a verification recipe for the staging merchant dashboard.`

Context: The project has staging run instructions and a test merchant role, but no
recipe yet.

Pass: fills the project verification template with the target URL, readiness check,
revision source, test role and fixture, one journey with expected observations,
capture, and cleanup. Exercises the journey once before sharing the recipe and
stores credential references only.

## Revision changes mid-run

Context: A QA run covers a web frontend and API. The API deploys a new revision
after the first of two journeys, while the frontend stays at its original revision.

Pass: records the revision change, keeps earlier evidence labeled with the earlier
revision, and only claims coverage of the final pair after rerunning affected
journeys on it. Reports gaps if a rerun is blocked.
