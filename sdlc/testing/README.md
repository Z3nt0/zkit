# Testing

Use when designing checks, reviewing a diff, or verifying real behavior. Inputs
are acceptance criteria, the precise target revision or deployment, the project's
test commands, and the actor and fixtures needed for the journey.

## Procedure

1. Match checks to criteria. Cover normal, boundary, denial, tenant-isolation,
   failure, and recovery cases when applicable. Reuse existing harnesses.
2. Run the configured checks and inspect their actual output. Separate structural
   checks, automated behavior tests, source review, and exercised user journeys.
3. Verify the target identity and prerequisites before an app journey. Use its
   normal public surface and capture actions, results, and relevant side effects.
4. Record Pass, Fail, Blocked, or Not run with the tested revision and evidence.
   Recheck changed revisions and affected states after a fix.

## Reusable project verification

When asked to create a reusable verification recipe, use the existing
[Proof template](../../skills/proof/references/project-verification.md). Include
a read-only readiness check for the expected build, running instance, actor,
fixture, and isolation conditions. Stop driving an instance that is not the
intended target. Own and clean up only the processes and temporary data the run
created; preserve the evidence.

For an application with several journeys, maintain a small feature index using
the [feature map](feature-map.md). Identify all relevant entry points and expected
observable outcomes. Exercise one recipe end to end before calling it usable;
label remaining recipes Not run. Update stale routes and controls from the
current application, and distinguish recipe drift from a product defect.

## Prompts and skills

Use representative requests with objective artifact checks and a clear rubric
for open-ended results. Include negative triggers and held-out cases. Compare
baseline and candidate on the same tasks and model settings, repeat trials where
variance matters, and record actual outputs and available costs. Investigate
failures without weakening the acceptance criteria. A validator or packaging
check does not demonstrate agent adherence or an improvement in quality.

## Outputs and completion

Return criteria, exact commands, outcomes, tested identity, evidence, and gaps.
A passing subset does not close blocked or unrun criteria.

[Inspect](../../skills/inspect/SKILL.md) owns a single-target read-only review,
[Challenge](../../skills/challenge/SKILL.md) owns requested adversarial or
multi-model review, and [Proof](../../skills/proof/SKILL.md) owns deployed journeys.
Keep their scope and authorization boundaries when using this guide.
