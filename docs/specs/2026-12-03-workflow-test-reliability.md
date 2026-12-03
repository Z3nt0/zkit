# Workflow verification and documentation maintenance

## Acceptance criteria

- Shape's summary and acceptance criteria distinguish intent-only requests,
  planning-only requests, and clarification before already authorized work.
- Installer acceptance tests preserve the bytes of the checked-in architecture
  fixture. The source-editing scenario works on its own temporary source copy,
  including when an assertion or installer operation fails.
- A repository-owned preparation command creates a unique scratch directory for
  each behavioral run, with six separate workspaces, current shared instructions,
  the original invoice-filter starting module, and minimal scenario context.
  It does not modify the checkout, install dependencies, or invoke an agent.
- The preparation command retains the configured Git author for scratch baseline
  commits and records source hashes, prompts, and context in a run manifest.
- Independent implementation checks live outside agent workspaces and can be run
  against the generated implementation fixture. The starting module fails the
  three persistence checks and passes the three existing isolation/copy checks.
- Behavioral results distinguish the earlier observed agent run from later
  tooling checks. Fixture preparation and static validation do not count as a new
  agent behavior run.
- The real README describes rough-request clarification and continuity in its
  existing voice, based on source and observed behavior. The alternate
  `README.overview.md` is removed, as requested, and is absent from the npm payload.

No new dependencies, automatic provider invocation, production authorization
changes, publishing, or source-repository commits are included.

## Runtime evidence

The installer fixture regression initially failed because AC8 rewrote the source
file with LF line endings and restored it only after assertions. AC8 now edits
an independent temporary copy, while a suite hook verifies the original bytes.

Nested Node test processes initially inherited the parent runner's
`NODE_TEST_CONTEXT` and skipped executing tests. Their environment now omits that
runner context, and assertions verify the actual test counts as well as exit
codes. Node documents that this variable affects runner output and provides no
stability guarantees for arbitrary values:
[Node CLI documentation](https://nodejs.org/docs/latest-v24.x/api/cli.html#node_test_contextvalue).

With npm 11.6.2, the package dry run included `README.overview.md` even though it
was absent from the package's `files` list. npm documents README files as always
included regardless of settings:
[npm package files documentation](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#files).
Removing the alternate file as requested resolves that payload issue without
changing packaging scripts or ignore rules.

## Verification

- The fixture-preservation hook failed against the old test, then passed after
  moving AC8's edit to a temporary source copy. Existing installer assertions
  remain in place.
- `npm test` passed all 40 tests, including three new tooling tests. The generated
  baseline runs both original fixture tests and all six independent checks;
  explicit counts prevent a skipped nested runner from appearing successful.
- The preparation CLI created a fresh six-workspace run. Its independent checks
  reported three expected persistence failures on the starting module, then all
  six passed after replaying the implementation from the recorded agent run.
  This was a tooling replay, not another agent behavior evaluation.
- `npm pack --dry-run --json` contained the main README and excluded the deleted
  alternate README, tests, and design documents. `npm run check` passed.
- Syntax checks for changed JavaScript, the Shape structure validator, local
  README links, the 199-line global instruction limit, and `git diff --check`
  passed. No build, lint, or typecheck scripts are configured at the package root.
