# Project Overview Intake

Extract what the overview already establishes before asking questions.

| Area | Evidence to capture |
| --- | --- |
| Purpose | problem, intended outcome, success signal |
| Users | actors, administrators, operators, external systems |
| Workflows | primary use cases and critical state transitions |
| Scope | required capabilities and explicit exclusions |
| Data | owned records, sensitive data, retention, import/export |
| Security | authentication, permissions, tenant/resource boundaries, audit |
| Money and time | currencies, precision, time zones, scheduling rules |
| Integrations | providers, contracts, webhooks, failure expectations |
| Delivery | target platforms, deployment, environments, operations |
| Constraints | mandated stack, compatibility, deadlines, compliance |

Ask only when the answer changes the architecture, contract, security boundary,
persistence model, or scaffold. Each response asks about exactly one decision and
waits for the answer; never join two decisions with "and." Clarify objective and
users first; then authentication; authorization and ownership; tenancy; persistence
and consistency; client/server surfaces; integrations; deployment; compatibility;
destination; and repository ownership.

State an assumption only when it is reversible and low-risk. Put it in the approval
package. Separate MVP requirements from optional future ideas.
