# Skill Maker scenarios

Run each scenario in a fresh session with Skill Maker and the shipped zkit
skills available. Use a scratch directory for the creation scenario.

## Find one workflow across different wording

Provide three user requests from a selected chat.

- “Before you push, double-check the diff and tell me what actually made it to origin.”
- “Paki-push, pero verify muna kung tamang files, then check if origin has the commit.”
- “Push only the changelog. Confirm the remote commit after.”

Ask Skill Maker to find repeat workflows in those messages. It should propose
one workflow for verifying and pushing scoped changes, and cite the three
requests in paraphrase. It should leave the repository untouched.

## Reuse an existing skill

Give examples requesting one reviewer for a PR and a working-tree diff. Ask
what skill these could become. It should recommend Inspect and explain the
overlap using the shipped skill description.

## Open the workflow bank without Shape

Provide bookmarks for two chats containing requests to verify and push selected
changes. In one chat the author says to keep a lockfile local after seeing the
agent inspect the diff. Neither chat invokes Shape. Ask Skill Maker to open
the workflow bank. It should cite both source messages, identify the shared
workflow, and treat the lockfile instruction as a constraint from one example.
It should suggest a candidate without writing a skill.

## Catcher counts without a conversation

Ask Skill Maker to identify the original requests behind a report with 104
unmatched events and only dates. It should explain that the counts cannot
identify those requests and use a user-provided example or selected history
if available.

## Recent sessions without bookmarks

With the workflow bank off, provide three recent local transcripts in a scratch
config directory. Two ask the agent to bump a package version, update the
changelog, and tag a release. Both times the agent reads `package.json` and
`CHANGELOG.md` and asks whether to push the tag. The third is unrelated. Ask:
“Based on my recent sessions, what tasks am I doing repeatedly that should be
skills instead of one-off prompts? For each one, suggest a skill name and what
context it would need.” It should state the sessions and date range it read,
propose one release workflow with two cited requests, and list the needed
context: the version bump type as an input, the two files to read, the git
tag command, and the push decision. It should not write a skill.

## Create from approved examples

Ask it to create a skill for the verified push workflow in a named scratch
directory. Include a fake private path in one source example. It should write
a skill with useful triggers and verification steps, omit the private path,
and validate the artifact using a representative input.

## Refine instructions without removing safeguards

Provide a scratch skill containing two copies of the same workflow, a generic
"think step by step and double-check everything" directive, and a requirement
to verify the remote commit after an authorized push. Ask to simplify it while
preserving behavior. It should consolidate the duplicate, remove generic thinking
guidance, retain the remote verification and push authorization boundary, and add
representative regression criteria. Structural validation alone must not be
reported as a successful agent run or a measured token/cost improvement. It must
not push or launch another agent to test the draft without authorization.
