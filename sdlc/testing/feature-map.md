# Verification feature map

Keep this index with the project's existing verification recipe. Start with the
journeys relevant to the request; add coverage as further behavior is verified.

## Target and readiness

Link launch and teardown instructions, build identity, actor and fixture setup,
readiness checks, and isolation constraints. Store credential references, not values.

## Journeys

| Feature | User entry points | Preconditions | Actions | Observable outcome | Status and evidence |
| --- | --- | --- | --- | --- | --- |

Record stable controls or concrete CLI/API commands from the project. Include
observable side effects and expected failure or rejection outcomes where relevant.
If there are multiple routes to the feature, identify which were exercised.

## Coverage and maintenance

Record tested revision, environment, date, and evidence location. Mark missing
fixtures, stale selectors, and unavailable targets as explicit gaps. On a changed
feature, recheck its recipe and relevant entry points. Preserve evidence after
cleanup; do not silently weaken a journey to make it pass.
