# Change impact

## Changed behavior

Record the target diff and base, changed contracts, and behavior outside the diff
that callers or stored data rely on.

## Critical assumption

State the fact the change's safety depends on. Cite code, the pinned dependency,
or the contract. Distinguish source inspection from an executed check.

## Proof and risks

| Scenario or consumer | Failure mechanism | Check or reproduction | Result and evidence |
| --- | --- | --- | --- |

Run the cheapest permitted test against real code that could disprove the
assumption. Record unproven assumptions explicitly. A missing search result does
not prove that a wire-format or runtime consumer does not exist.

## Cleared cases and remaining action

Identify what was checked and cleared, what remains unverified, and the next
targeted check required before release. Do not invent hypothetical consumers.
