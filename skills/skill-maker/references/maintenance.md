# Create and refine a skill

Keep the trigger specific enough to distinguish this workflow from neighboring
skills. Include task-specific inputs, decisions, outputs, and constraints that
change how the agent works. Assume general model competence; omit generic thinking
directives, repeated self-checks, and copied engineering tutorials.

Keep substantial guidance needed only in one mode in a linked reference. Read it
only in that mode. Keep small workflows self-contained. Do not split files merely
to meet a size target or remove requirements merely to shorten the prompt.

When refining a skill, identify the demonstrated failure, contradiction, or
duplication. Preserve user choices, approval boundaries, and evidence-producing
checks. A requirement such as proving cross-tenant denial is a concrete safeguard.

Add representative requests with explicit pass/fail criteria, including a request
that should not invoke the skill and a case protecting existing behavior. Reuse
the repository's scenario format and artifact checks; avoid assertions on exact
phrasing when the behavior is what matters.

For behavioral comparisons, run baseline and candidate with the same inputs and
model/effort configuration. Record instruction revisions and actual outputs.
Keep final evaluation examples out of tuning; repeat runs when variability could
change the result. Record latency or tokens only when the harness exposes them.
Do not launch agents, buy provider access, or expand side effects beyond the
existing authorization to obtain measurements.

Report separately what was inspected, structurally validated, and exercised by an
agent. A validator passing or a shorter skill does not demonstrate better quality,
lower cost, or reliable adherence. State missing tools or unexecuted cases.
