# Correct skill

When the user calls out a recurring agent mistake, asks to prevent a concrete
one from recurring, or says work the agent built is wrong, repair the immediate
work and make the same failure easier to prevent or detect next time.

## Acceptance criteria

- Explicit invocation and clear prevention requests can start the workflow.
  An implicit recurrence needs a concrete failure and evidence of an earlier
  occurrence or instruction. A neutral clarification or a new requirement goes
  through the normal workflow.
- When the user says work the agent built is wrong, rework it rather than patch
  the symptom. Read back the intent with Shape first: what was asked, what was
  built, and the assumption that separated them. Ask before changing anything
  when the intended behavior is still unclear. Classify the gap as a mistake
  against the request or spec, an unstated decision the agent assumed, or a new
  requirement; record an assumed decision where the project keeps its spec.
  Reproduce the wrong behavior, change everything the wrong assumption shaped,
  and keep the reproduction as a regression test. Heavier safeguards follow only
  recurrence or a prevention request. A slip whose intent is already clear, such
  as an edit to the wrong file, stays on the normal repair path.
- Identify the violated constraint and use only relevant evidence. Reproduce the
  failure with a safe example and reuse the strongest practical safeguard at the
  boundary that owns the behavior. Keep judgment calls in the narrowest applicable
  written guidance.
- Show that the bad case is rejected and a valid case is accepted. Repair and
  verify the original task under its existing authorization. Say when prevention
  could only be proposed or could not be verified.
- The first worked example is recurring agent attribution in Git commit messages.
  With the opt-in hook enabled, Git rejects standalone generation credits naming
  Claude, Codex, or ChatGPT and co-author trailers identifying those tools or their
  bot accounts. Ordinary references to the tools and unrelated trailers pass.
  The hook leaves the proposed message intact for the author to edit.

## Out of scope

- Rewriting history or editing already-sent PR and Jira comments.
- Changing Git configuration through the installer or adding server-side policy.
- Searching unrelated transcript history or making global policy from an isolated
  preference.

## Verification

Run the [skill validator](../../tests/skills/correct/validate-correct.ps1), check
the [behavior scenarios](../../tests/skills/correct/scenarios.md), and run `npm test`
to exercise real commits with the hook in temporary repositories.
