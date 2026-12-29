# zkit

**Prompt engineering is dead.**

I describe what I want directly to the agent doing the work. I don't need a
separate chat to turn my idea into a polished prompt first. I might mix languages,
leave a sentence unfinished, or use shorthand. The agent reads back a rough
request, we work through missing decisions, and it continues with the work I've
asked for. A clear, simple fix goes straight to work.

If I say “let’s plan offline editing,” the agent might ask what should happen
if two people edit the same field while offline. We decide which value to keep
when they sync, then it writes the plan.

I might spend a week planning a project before writing code. The requirements,
decisions, and implementation plan go into `docs/`. The project's `AGENTS.md`
or `CLAUDE.md` points the agent to the relevant documents, so a new conversation
can pick up that context.

zkit is my personal engineering toolkit for that process. `AGENTS.md` sets my
defaults, `rules/` holds guidance for specific kinds of code, and `skills/` gives
the agent workflows for planning, understanding a codebase, resuming work,
building and verifying UI, and reviewing changes. [`sdlc/`](sdlc/README.md)
connects those workflows across the software development lifecycle.
The installer makes that shared guidance available across
projects. Each project's docs keep its own context.

## Set up your agent

You need Node.js 18 or later. Run:

```sh
npx @z3nt0/zkit@latest
```

You can also use `pnpm dlx @z3nt0/zkit@latest` or `bunx @z3nt0/zkit@latest`.
To preview changes, run `npx @z3nt0/zkit@latest --check`. Before replacing a
regular instruction file, rule, copied skill file, or lifecycle guide, the installer saves the old
contents next to it as a `.zkit-backup` file and reports the path. Repeat
updates keep earlier backups. To restore your instructions, copy the backup
over the installed file. Start a fresh agent session after installing.

### Install only the skills

`--skills-only` installs zkit's skills and their SDLC guidance for Codex and Claude Code while preserving
your existing `AGENTS.md`, `CLAUDE.md`, and rules.

```sh
npm run install:local -- --skills-only
```

Run this from your zkit checkout. For the npm package, use
`npx @z3nt0/zkit@latest --skills-only`. Add `--check` to either
command to preview skill changes. The installer rejects `--repo` in this mode
because that option writes project instructions.

### Using a harness

The installer sets up Codex and Claude Code. Compatible harnesses can also
discover the shared Agent Skills. Use your harness’s skill picker or command
syntax to invoke them.

## What I type

If I want people to switch tenants in my app, I start with:

> Let’s plan tenant switching.

Shape restates what it understood, then asks who can switch into which tenants.
We work through the decisions one at a time, and it writes the implementation
plan. If I only want to check what it understood, I say “Describe my intent in
your own words.” It stops after the readback. If I ask only for a plan, it stops
at the plan.

I can also ask for a fix directly. If something important is unclear, the agent
checks the code and asks about the missing decision before continuing with the
work I requested. My corrections carry into implementation, tests, and review.
I don't have to turn the conversation into another prompt or name a skill.

If I come back to the branch a few days later, I ask:

> What’s next?

Next checks the plan against the branch and any linked PR, then gives me one
action I can take. When I’m ready for Codex to build it, I say:

> Implement the agreed plan and have Claude review the diff.

That’s Tango. Codex builds it, Claude reviews the diff independently, and Codex
checks the findings.

When I need a new screen, I say:

> Build a sales dashboard for store managers.

Craft reads the stack and the neighboring screens first and follows the design
system already there. When there is nothing to follow, it shows me two or three
throwaway variants and waits for my pick. It builds the loading, empty, and error
states too, and exercises the rendered interface on its target platform before
calling the work done. Web screens use browser widths; native mobile and desktop
screens use their app runtimes and relevant device or window sizes. If a screen
already looks generated, I say “unslop it.”

Craft states who the screen serves, their main task, and what deserves attention
first. After building, it edits the hierarchy, copy, and interactions against that
intent. Passing checks and a polished screenshot do not establish that the screen
helps its user. When I ask to explore, prototypes can try a different interaction
with a concrete benefit, while preserving the design system and agreed scope.

For a new design system or a multi-screen flow, Craft saves a design specification
in the owning project's design docs so later sessions can recover the chosen
direction, flows, tokens, component states, and verification criteria. Small
changes reuse the current design. To stop before implementation, say “Write the
UI design specification before we build.” Approved UI scaffolds include the
applicable design handoff too. See the
[design-engineering workflow](sdlc/architecture-and-design/design-engineering.md).

When I fix the UI on one page and want another page to match, I say:

> Copy the orders page UI to the invoices page.

Mirror reads my fix, moves the shared layout into one component when both pages
should stay identical, and proves the match with screenshot diffs. The orders page
stays exactly as I left it.

## Pick a skill

I usually describe what I want in plain English. To pick a skill directly, use
`$shape` in Codex or `/shape` in Claude Code.

For the bigger picture, start with the [SDLC guide](sdlc/README.md). It covers
planning, requirements analysis, architecture and design, implementation,
testing, deployment, and operations and maintenance. Enter at the activity your
change needs and repeat activities within each increment. Each phase links to
the existing skills and offers a focused template for applicable project records.
Actual plans and runbooks stay in the owning project's documentation.

| Skill | Try saying | What it does |
| --- | --- | --- |
| [`$forge`](skills/forge/SKILL.md) | “Scaffold a starter repo.” | Works through the brief, framework, and architecture with me. Scaffolds once I approve the plan. |
| [`$scout`](skills/scout/SKILL.md) | “Walk me through this repo.” | Explains how the repo works and points me to the code. |
| [`$inspect`](skills/inspect/SKILL.md) | “Review this diff.” | Finds defects and regressions in a working tree, commit, range, or PR. |
| [`$challenge`](skills/challenge/SKILL.md) | “Give this PR a multi-model review.” | Independent reviewers examine the same revision, then the lead validates and categorizes their findings. Accepts a PR URL. |
| [`$quest`](skills/quest/SKILL.md) | “Set the goals for this repo.” | Drafts the project’s purpose, priorities, success criteria, and non-goals from the repo, asks about gaps, and saves them as a project doc once I approve. Shape, Next, Overdrive, Forge, and Debrief read it when present. |
| [`$shape`](skills/shape/SKILL.md) | “Let’s plan this feature” or a rough change request. | Reads back what I want, clarifies missing decisions, and carries the agreed intent into the work I request. |
| [`$overdrive`](skills/overdrive/SKILL.md) | “Push this much further.” | Plans a substantially more ambitious target within the agreed scope, with preserved constraints and measurable verification. Runs only when requested; a swarm requires its own explicit request. |
| [`$next`](skills/next/SKILL.md) | “Where did we leave off?” or “Where are we now?” | Checks the work in progress and gives me one next action. After delegated or long-running work, catches me up on what changed and lists the decisions waiting on me, with a pick for each. |
| [`$tango`](skills/tango/SKILL.md) | “Implement this and have Claude review the diff.” | Has one provider implement and a second independently review. |
| [`$correct`](skills/correct/SKILL.md) | “This is the same mistake as last time. Make sure it stops happening.” or “mali, dapat due date.” | Repairs the work and verifies a safeguard against the original mistake. When something it built is wrong, reads back the intent first, then reworks it with a regression test. |
| [`$debrief`](skills/debrief/SKILL.md) | “Debrief this session.” | Reviews what helped and what caused friction, then recommends durable improvements with evidence and verification steps. Recommends only unless asked to save or apply changes. |
| [`$craft`](skills/craft/SKILL.md) | “Build a sales dashboard” or “This screen looks AI-generated, unslop it.” | Builds, prototypes, and audits web, native mobile, and desktop UI, then exercises and inspects it in the target runtime. |
| [`$mirror`](skills/mirror/SKILL.md) | “Copy the orders page UI to the invoices page.” | Copies a page’s look to another page, or keeps a UI looking the same through a migration, and proves it with screenshot diffs. |
| [`$proof`](skills/proof/SKILL.md) | “Verify this ticket on staging and capture screenshots.” | Confirms the deployed change, exercises user journeys, and captures evidence for QA, Jira handoffs, and releases. Also plans pilots and UAT. |
| [`$bard`](skills/bard/SKILL.md) | “Draft a LinkedIn post for my new blog” or “sound more like me.” | Writes posts, captions, bios, and replies in my voice from facts I supplied, strips AI tells, and shows the draft before anything is posted. |
| [`$dig`](skills/dig/SKILL.md) | “Dig into this, I don’t know where to start.” | Splits the question into sub-topics, researches them in parallel agents, fact-checks the claims, and answers in chat without citations. |
| [`$skill-maker`](skills/skill-maker/SKILL.md) | “What tasks from my recent sessions should be skills?” | Finds repeat workflows in recent or selected history, then recommends an existing skill, a refinement, or a new skill with the context it would need. |

Tango needs a compatible harness with cross-provider task delegation and two
enabled providers.

Overdrive returns a plan in the conversation; implementation starts when I ask.
Use `$overdrive make this faster` for solo planning, or
`$overdrive swarm use Luna to investigate making this faster` for parallel
investigation. A requested swarm defaults to at most three read-only scouts in
one round, using available lighter models such as Luna or Haiku. The lead checks
the findings and writes the plan. Requested models and delegation must be
available; the skill reports a limitation instead of silently substituting.
Codex's invocation policy disables implicit selection. Other harnesses follow
the explicit-request boundary in the skill and the
[requested ambition rule](rules/always/ambition.md).

Craft needs suitable target tooling to inspect the UI: a browser for web, device
tooling for native mobile, or running-app tooling for desktop. Without it, Craft
still builds and audits from code, but reports the affected UI as unverified.

Dig needs task delegation. Its research and fact-check agents use
`gpt-6.2-sol` first, then `claude-opus-5-5`, `claude-sonnet-5-5`, `gpt-6.1-terra`,
and `gpt-6-luna` when a model is out of usage or unavailable. A state script in the
skill enforces the stage order, at most 3 follow-ups, one rewrite per claim, and 8
fact-check calls. Only the latest run is kept, under `~/.z-agentic/dig/`, so you
can ask where a claim came from after the answer.

For review without implementation, use `/challenge <PR URL>` in Claude Code or
`$challenge <PR URL>` in Codex. Challenge normally uses independent Codex and Claude
reviewers. It reports confirmed defects, trade-offs, and dismissed findings with
reasons. Reports use Intent, Act On, Consider, Noted, Dismissed, and
Agreement Map sections, followed by the reviewed revision, verification, and risks.
Manual reviews return a verdict without posting. Linked Jira requirements
can supply context when the account is connected.

Automatic reviews use the same skill through a separately configured host webhook
or scheduled runner. Configure specific repositories and authorize summary comments
before enabling it. Confirmed defects appear on their exact changed lines, with
Location, Finding, Evidence, and Suggestion fields. A consolidated summary links
to the inline findings; unanchorable defects remain in the summary. The runner
checks reviewed commits and existing finding markers to avoid duplicate comments,
including after a partial publication. It does not approve,
merge, or modify code. See the [automatic review contract](skills/challenge/references/automatic-reviews.md).
The included `review-lock.mjs` helper prevents overlapping runs on one machine;
an interrupted run requires explicit lock recovery before publication resumes.

The always-loaded [no-comments rule](rules/always/no-comments.md) favors clear
names, types, and tests over explanatory code comments. Keep design decisions in
repository documentation or ADRs. Legal headers, public API contracts, proven
external constraints, and necessary tooling directives are narrow exceptions.

## Fork it

Clone your fork and run `npm run install:local` from that checkout. Start with
an instruction you find yourself repeating.

- Edit [`AGENTS.md`](AGENTS.md) for habits you want in every repo, like running
  tests before calling work done.
- Put language, framework, and other scoped guidance in [`rules/`](rules/).
- Put repeatable workflows in [`skills/`](skills/). Each skill starts with a
  `SKILL.md` that tells the agent when to use it and what to do.

I keep project-specific guidance in the project that owns it. After changing
shared instructions or rules, rerun the installer to refresh the copies.

### Architecture belongs to the project

Each project's instruction file points to its architecture guide: the chosen
structure, ownership and dependency boundaries, conventions, and exceptions.
Reuse the project's existing documentation paths and follow its decisions when
making changes. Shared engineering and language rules do not select CQRS from
folder names, language, authentication, or tenancy.

The [CQRS guide](skills/forge/references/clean-cqrs.md) is an optional reference
for projects explicitly adopting that .NET/EF Core/MediatR approach. Adapt useful
parts into the project's own guide. Other projects do not load it automatically.

A full install retires the old shared `rules/arch/clean-cqrs.md` by preserving
its contents under `~/.claude/retired-rules/arch/clean-cqrs.md`, outside the active
rule tree. Existing archives receive numbered siblings. `CLAUDE_CONFIG_DIR`
relocates both paths. Check mode previews retirement; skills-only mode preserves
rules. Symlinks or conflicting paths are reported for manual resolution, and
unrelated orphan rules remain untouched.

<details>
<summary>Where the installer puts things</summary>

Codex reads `~/.codex/AGENTS.md` and follows its rule index. Claude Code gets
a regular copy at `~/.claude/CLAUDE.md` and rules under `~/.claude/rules/`.
When `CLAUDE_CONFIG_DIR` is set, Claude Code files go to that directory instead,
so run the installer with the same value the Claude Code session uses.

The installer links skills from a durable checkout and copies them when
installing from a package cache.
It copies `sdlc/` beside each client's `skills/` directory: `~/.claude/sdlc/`
(or `CLAUDE_CONFIG_DIR/sdlc/`) and `~/.agents/sdlc/`. Shared guides are loaded
through relevant skill links. Rerun the installer after editing them; `--check`
includes their drift and replacements preserve previous contents as backups.
[Agent Skills format](https://agentskills.io/specification) · [Gemini CLI skill discovery](https://geminicli.com/docs/cli/skills/)

</details>

## Prompt catcher

When I enable the prompt catcher, it counts phrases like “what’s next?” and
commands like `$next` in the background. When a request keeps leading to the
same steps, I put them in a `SKILL.md` and give it a cue I already use. The counts
also show me which skills I use enough to refine. Dates and labels stay on my
machine. Raw prompt text stays out of the records.

The catcher keeps using its original local storage so earlier counts stay
available. Once you enable it, run this from the checkout to see your counts.

```sh
node prompt-stats.mjs report
```

### Workflow bank

Enable bookmarks on this machine alongside the prompt catcher hook.

```sh
node prompt-stats.mjs bank on
node prompt-stats.mjs bank
```

When the hook provides a local transcript path, the catcher saves that path and
a fingerprint of the original prompt. The text stays in your existing chat
history. The bank lists its sources and counts. To see the original message
locations in any accessible local Codex or Claude Code JSONL transcript, run
`node prompt-stats.mjs bank "<absolute-transcript-path>"`.

Run `$skill-maker Open the workflow bank` in Codex or
`/skill-maker Open the workflow bank` in Claude Code. The agent looks for repeat
requests and steps in the source conversations, including ordinary chats. It
uses a Shape readback when one is present. You can also ask it to use the
current conversation or supply examples directly. Ask it to write a
`SKILL.md` once you see a candidate you want to keep.

`node prompt-stats.mjs bank off` stops adding bookmarks. Earlier catcher
counts remain available, and earlier bookmarks can still be opened.

<details>
<summary>Enable the catcher in Codex or Claude Code</summary>

Register an asynchronous `UserPromptSubmit` command hook that runs Node with
the absolute path to `prompt-stats.mjs` and the `capture` argument.

- **Codex** uses the user `hooks.json`. Open `/hooks` in the Codex CLI to
  review and trust the entry. [Codex hooks](https://learn.chatgpt.com/docs/hooks#review-and-trust-hooks)
- **Claude Code** uses the user `settings.json`. Set the command to `node`
  and pass the script path and `capture` in `args`. [Claude Code hooks](https://code.claude.com/docs/en/hooks#userpromptsubmit)

Start a fresh agent session after enabling the hook. Both providers write to
the same report. It counts recognized cues and explicit commands and gives
you a total for unmatched prompts.

</details>

<details>
<summary>Maintaining and publishing the pack</summary>

Keep `AGENTS.md` under 200 lines and use `paths:` for scoped Claude rules.
When editing a skill, update its scenarios in [`tests/skills/`](tests/skills/)
and run its validator.

To run a skill's scenarios against real agents, use the
[eval runner](scripts/skill-eval.mjs): `npm run eval -- next --case "catch-up"`.
It runs each case with the skill at `HEAD` (or `--ref`) and with your working
tree, in isolated scratch workspaces without your installed skills or connectors.
A judge from the other vendor then grades both outputs blind against the case's
Pass criteria. Claude Code runs by default and Codex judges; `--runner codex`
swaps them. The verdict is `drop` on any regression, `ship` on an improvement or
a judge preference, and `no lift` otherwise. Evals spend provider usage, so they
never run in `npm test`. Use `--dry-run` to see the workspaces and commands
first. Cases that need real repository state get a folder in
`tests/skills/SKILL/fixtures/CASE-SLUG/`, copied into each workspace.

Keep shared instructions focused on outcomes, constraints, and observable checks.
Remove duplicated guidance and generic thinking directives while preserving concrete
safeguards. Skill Maker's [maintenance guide](skills/skill-maker/references/maintenance.md)
applies this when creating or refining a skill. The
[shared instruction scenarios](tests/instructions/scenarios.md) cover scope,
approvals, verification, and prompt cleanup. Run baseline and candidate in fresh
sessions with the same model and effort; keep final evaluation cases out of tuning.
`npm test` checks rule routing and scopes, not model adherence. Shorter instructions
alone do not demonstrate better quality or lower cost.

For the Correct skill's commit-attribution example, the source checkout includes a
[`commit-msg` hook](scripts/git-hooks/commit-msg). It rejects agent credits while
allowing ordinary mentions of tools. To try it on a commit in this checkout, add
`-c core.hooksPath=scripts/git-hooks` before `commit` in your `git` command. This
selects zkit's hooks directory for that command. If the checkout already runs
Git hooks, call the zkit check from the existing `commit-msg` hook or hook manager
to preserve the full chain.

The [Shape scenarios](tests/skills/shape/scenarios.md) include a preparation
command for isolated workspaces and independent implementation checks. Run the
requests in fresh agent sessions and record the responses against the pass
criteria. `npm test` checks the preparation tooling; it does not launch agents.
The [recorded behavioral run](tests/skills/shape/results/2026-12-03.md) passed all
six natural-request scenarios in one Codex sample each. Repeated runs and Claude
behavior remain unverified.

```sh
npm run check
npm test
npm pack --dry-run
```

From a source checkout, these helpers copy the shared instructions and rules
into Claude Code’s user directory: `CLAUDE_CONFIG_DIR` when it is set, otherwise
`~/.claude`. They also support copying into a specific project’s `.claude/`
directory.

| Platform | Sync from the checkout | Project target | Read-only check |
| --- | --- | --- | --- |
| Windows | `pwsh -File scripts/windows/sync.ps1` | `-Repo <path>` | `-Check` |
| macOS or Linux | `bash scripts/unix/sync.sh` | `--repo <path>` | `--check` |

For startup drift checks, see the [PowerShell profile snippet](scripts/windows/profile-snippet.ps1)
or the [Bash and Zsh profile snippet](scripts/unix/profile-snippet.sh), and
set `ZKIT_HOME` to your checkout if it is not at `~/zkit`. In
Claude Code, use `/context` to see which instruction files loaded.

The package is published as `@z3nt0/zkit` on npmjs.com. Publish from a clean
checkout of the release commit. Check that the tarball contains the installer,
catcher, instructions, rules, skills, SDLC guidance, and README. Bump the version for later
releases. [npm publishing docs](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/)

The npm account requires two-factor approval to publish, so run `npm publish` in
an interactive terminal and approve the link it prints. A version staged with
`npm stage publish` blocks publishing that same version until it is approved or
rejected. [Staged publishing](https://docs.npmjs.com/staged-publishing/)

```sh
npm login --registry=https://registry.npmjs.org
npm pack --dry-run
npm test
npm publish --access public
```

</details>

## License

zkit is available under the [MIT License](LICENSE).
