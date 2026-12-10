# Instruction maintenance

Apply the prompt-audit and evaluation principles from Lance Martin's
[talk](https://www.youtube.com/watch?v=ys6YQ2yfBpM) to zkit. The talk's model-specific
performance claims are hypotheses for this pack, not measured improvements.

## Acceptance criteria

1. Keep the shared entry point below 200 lines. Its rule index covers every
   shipped rule exactly once. Always-loaded rules remain unscoped; conditional
   rules declare file scopes. Preserve existing rule paths and installer behavior.
2. Reduce repeated process explanations and generic architecture teaching in the
   entry point and always-loaded rules. Preserve project ownership, approval
   boundaries, security, tenancy, money, time, validation, development order,
   verification evidence, and test integrity requirements. Keep concrete recovery
   and idempotency constraints. A smaller prompt alone is not evidence of quality.
3. State observable outcomes and necessary checks rather than prescribing internal
   thinking or repeated self-verification. Retain evidence-producing build, test,
   and changed-path checks. Missing commands are reported, not invented.
4. Skill Maker carries the same discipline into new or refined skills: narrow
   triggers, task-specific guidance, conditional references, and representative
   regression cases. Preserve its history access and creation boundaries.
5. Provide automated routing and scope checks plus realistic behavioral scenarios
   with explicit pass criteria. Structural validation and manual text inspection
   are not agent behavior evaluations. Compare baseline and candidate on the same
   requests and record model, effort, instruction revision, outcomes, and available
   latency/token measurements. Keep final evaluation examples out of tuning.
6. Run package verification and installer tests before refreshing local installed
   instructions. Use the existing backup mechanism and verify install convergence.
   Report absent commands and any unmeasured behavioral or performance claims.

## Out of scope

No new dependencies, provider calls, model/effort changes, cache implementation,
authentication changes, installer redesign, commits, pushes, or publishing.
Do not rewrite other skills without a concrete defect or measured failure.

## Verification

Run `node --test tests/instructions/routing.test.mjs` before and after the change,
then `npm test`, all existing skill structure validators, and `npm pack --dry-run`.
Review the before/after semantic diff against AC2. After local installation, run
`npm run check` and verify a second installation performs no writes.
Use [behavioral scenarios](../../tests/instructions/scenarios.md) for subsequent
fresh-session evaluation; do not report those runs as executed by this change.

## Audit and verification results

- The source entry point contained one instruction body. Its appearance twice in
  the supplied context came from global and project loading; this change does not
  redesign that distribution contract. Fresh sessions should load the new copies.
- No generic thinking boosters were found in shipped skill instructions. Removed
  repeated process explanations, the always-loaded SOLID tutorial, an arbitrary
  third-repetition abstraction threshold, and mandatory refactoring ceremony.
  Other skill workflows remain intact.
- The routing regression failed on the baseline's missing ambition rule, then
  passed after completing the index. All three routing/scope checks now pass.
- Compared with the original Git version, the complete Non-Negotiables section
  is unchanged. Project ownership, approval boundaries, code-first persistence,
  UI-first development, idempotency, and test-integrity constraints remain.
- `npm pack --dry-run --json` passed and includes Skill Maker's new maintenance
  reference. `npm test` passed all 96 tests. All 14 repository PowerShell skill
  validators passed, including the new Skill Maker validator. JavaScript syntax,
  local Markdown links, and `git diff --check` passed.
- The optional system `quick_validate.py` could not start because PyYAML is not
  installed (`ModuleNotFoundError: No module named 'yaml'`). No dependency was
  added. Skill Maker's repository validator checked its frontmatter, unfinished
  placeholders, and local references instead.
- `npm run install:local` refreshed installed instruction/rule copies with backups;
  skills remain linked to this checkout. `npm run check` passed, and a second
  installation performed no writes. Pre-existing orphan skill directories were
  reported and preserved.
- No build, lint, or typecheck scripts are configured at the package root.
  Packaging, automated tests, validators, and installation were exercised.
  Fresh-session behavioral comparisons and token/cost measurements were not run.
