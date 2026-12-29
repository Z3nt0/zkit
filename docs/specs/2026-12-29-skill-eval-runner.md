# Skill eval runner

Run a skill's behavior scenarios against a baseline and a candidate version of
the skill, have a judge from the other vendor grade both outputs blind, and
report whether the change should ship. Until now every skill change in zkit
ended with "no agent ran the scenarios". This replaces that gap with a repeatable
command. It reverses the earlier exclusion of automatic provider invocation in
[workflow verification](2026-12-03-workflow-test-reliability.md) for this
explicit, on-demand tool only.

The user chose the provider pairing: when Claude Code runs the scenarios, Codex
judges; when Codex runs them, Claude Code judges. The approach follows the
blinded A/B gate in poteto's agent setup, where every skill edit ships only when
a blinded comparison shows no regression.

## Agreed behavior

- `node scripts/skill-eval.mjs SKILL` evaluates `tests/skills/SKILL/scenarios.md`.
  The candidate is the working tree's `skills/SKILL/`. The baseline is the same
  directory at a Git ref, `HEAD` by default; when the skill does not exist at that
  ref, the baseline has no skill.
- A case is a `##` section with `Prompt:` and `Pass:` paragraphs and an optional
  `Context:` paragraph. Sections without both are skipped and listed. Cases with
  several prompts are skipped as multi-turn and listed.
- Each run gets a fresh scratch workspace containing zkit's `AGENTS.md` as
  `AGENTS.md` and `CLAUDE.md`, the `rules/` directory, the variant skill under
  `.claude/skills/` and `.agents/skills/`, and `sdlc/` beside each skills
  directory, plus `tests/skills/SKILL/fixtures/CASE-SLUG/` when it exists. The
  workspace is a Git repository with one baseline commit, so file changes are
  observable. Only the skill directory differs between variants.
- The context, when present, is prepended to the prompt as the situation. A
  leading `$name` skill invocation becomes `/name` for Claude Code.
- Runner isolation, verified on 2026-12-29 with Claude Code 2.1.358 and Codex
  0.180.0:
  - Claude Code runs with `-p`, `--setting-sources project`,
    `--strict-mcp-config`, `--no-session-persistence`, and tools limited to
    reading, searching, the Skill tool, file edits, and `git` commands. This loads
    the workspace skill without the user's installed skills or MCP connectors.
  - Codex runs with `exec`, `--ignore-user-config`, `--ephemeral`, the
    workspace-write sandbox with network off, `approval_policy=never`, the
    elevated Windows sandbox on Windows, apps and plugins disabled, and a
    `skills.config` entry disabling each user-level skill by its exact
    `SKILL.md` path. Name rules are avoided because they would also disable the
    workspace skill.
- The judge is the other vendor, read-only, with no tools. It receives the
  context, prompt, pass criteria, and two outputs labeled A and B in random
  order. Each output is the agent's final message and the workspace's changed
  files with a bounded diff. It returns JSON: pass and reason for A and B, and a
  preference. The runner unblinds the result.
- Per case, the majority over repeats decides pass. A regression is a case the
  baseline passes and the candidate fails; an improvement is the reverse. The
  verdict is `drop` with any regression, `ship` with at least one improvement or
  more preferences for the candidate than the baseline, and `no lift` otherwise.
- The report lists each case's baseline and candidate results, the judge's
  reasons, preferences, skipped cases, models, ref, and verdict. It and the raw
  outputs are written under an output directory, by default a new directory in
  the system temporary folder, and the report path is printed.
- `--dry-run` builds the workspaces and prints the commands without invoking any
  provider. Flags select `--runner claude|codex`, `--ref`, `--repeat`,
  `--case` (title substring), `--runner-model`, `--judge-model`, `--concurrency`,
  `--timeout`, and `--out`.
- A failed or timed-out provider call is recorded as an error for that run and
  never counts as a pass. The command exits non-zero when the verdict is `drop`
  or any run errored.

## Exclusions

- Running inside `npm test` or CI; evals spend provider usage and run on demand.
- Multi-turn scenarios, fixtures generated on the fly, and tool-call tracing
  beyond the final message and file changes.
- Publishing the runner in the npm package.

## Acceptance criteria

1. Scenario parsing returns each case's title, context, prompt, and pass
   criteria, and lists sections skipped for missing parts or multiple prompts.
2. Workspaces for the two variants differ only in the skill directory; a new
   skill's baseline has none.
3. Claude Code and Codex commands carry the isolation flags above, and the Codex
   command disables every user-level skill path without a name rule.
4. Judge prompts never reveal which output is the baseline, and unblinding maps
   the judge's labels back to the correct variants.
5. The verdict follows the regression, improvement, and preference rules, and
   errors never count as passes.
6. `--dry-run` creates workspaces and prints commands without starting a
   provider process.
7. One real end-to-end run against a skill produces a report with a verdict.

## Implementation and verification

`scripts/skill-eval.mjs` exports its pure functions and runs the CLI only when
invoked directly. `tests/skill-eval.test.mjs` covers criteria 1 to 6 without
provider calls and joins `npm test`. `npm run eval -- SKILL` runs it. Criterion 7
is checked by running the command once and reading the report.

## Runtime evidence

- Codex under `--ignore-user-config` still loaded user skills from
  `~/.agents/skills`, because Codex resolves the home folder through the OS on
  Windows. Path-based `skills.config` rules removed them while keeping the
  workspace skill. Without `approval_policy=never` and the elevated Windows
  sandbox, Codex could not read the workspace skill file.
- The first real run skipped five `next` cases whose `Context:` and `Prompt:`
  lines were adjacent. The parser now reads labels per line, with a regression
  case.
- `next` catch-up case, Claude Code running and Codex judging, baseline
  `621167c`: both variants failed because a text-only context offers no real
  branches or PRs to verify, and the judge preferred the candidate's per-decision
  picks and risks. Verdict `ship` by preference. Cases that require verifying
  repository state need a fixture.
- `next` multiple-candidates case, Codex running and Claude Code judging: both
  passed with a tie. Verdict `no lift`, confirming no regression there.
