# Review Method

Inspect only the resolved target, but read sufficient surrounding context to validate it.

- Correctness: boundary cases, state transitions, error paths, concurrency, retries, and regressions.
- Security: server-side authorization, tenant/ownership filters, input validation, secrets, injection, and information disclosure.
- Persistence: schema compatibility, constraints, migrations, transactions, query cardinality, rollback, and data loss.
- Contracts: request/response DTOs, public APIs, events, configuration, environment requirements, and backward compatibility.
- Architecture: ownership boundaries, dependency direction, domain/application separation, hidden side effects, and ADR compliance.
- Performance: flag only evidence-backed risks such as N+1 access, unbounded collections, repeated network calls, or missing indexes for demonstrated queries.
- Tests: acceptance criteria, behavior and invariants, authorization and tenant isolation, negative paths, and whether tests could pass while the defect remains.

For every candidate issue, identify the violated contract and a concrete reachable failure scenario. Omit speculative preferences and unrelated pre-existing defects unless the change materially worsens them.
