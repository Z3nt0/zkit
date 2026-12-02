---
paths:
  - "**/*Auth*.{cs,ts,tsx}"
  - "**/*auth*.{cs,ts,tsx}"
  - "**/*Permission*.{cs,ts,tsx}"
  - "**/*Polic*.{cs,ts,tsx}"
  - "**/*Tenant*.{cs,ts,tsx}"
  - "**/*tenant*.{cs,ts,tsx}"
  - "**/*Webhook*.{cs,ts,tsx}"
  - "**/*webhook*.{cs,ts,tsx}"
  - "**/Middleware/**"
  - "**/middleware/**"
  - "**/middleware.{ts,js}"
  - "**/proxy.{ts,js}"
---

# Security, Authorization, and Integrations

## Authentication vs Authorization

Authentication answers "who is the user?" Authorization answers "what is the user
allowed to do?" Keep the two separate.

For RBAC or scoped access:

- Enforce authorization server-side.
- Prefer explicit permissions over role-name checks scattered through the code.
- Respect tenant, organization, region, department, and resource boundaries.
- Fail closed when authorization context is missing.
- Never trust tenant or ownership identifiers supplied by the client without
  verifying them against the authenticated principal.

## Multi-Tenancy

Tenant boundaries are security boundaries. Every tenant-scoped operation verifies
tenant ownership.

Common cross-tenant leak paths:

- Missing filters on a query.
- Cached authorization context reused across requests.
- Unvalidated IDs taken from the request body or URL.
- Background jobs running without tenant context.
- Administrative endpoints bypassing the normal guards.

Propagate tenant context explicitly. Do not reconstruct it from ambient state.

Prefer a mechanism that fails closed by default: a global query filter, a base
repository that requires tenant context, or row-level security. A convention that
relies on every developer remembering a `WHERE` clause will eventually fail.

## Secrets and Input

Never hardcode secrets, commit credentials, log secrets or tokens, expose internal
stack traces to users, or build SQL through unsafe string concatenation.

Validate all external input. Follow least privilege. Sensitive operations produce
audit records that identify actor, action, target, and time.

## External Integrations

Treat external systems as unreliable. Account for timeouts, retries, duplicate
events, partial failures, invalid responses, rate limits, authentication
expiration, and network interruption.

Set explicit timeouts on every outbound call. A call with no timeout is an
availability incident waiting for a slow dependency.

## Webhooks

- Verify signatures before parsing or trusting the payload.
- Preserve the raw payload when signature verification or replay requires it.
- Implement idempotency keyed on the provider's event ID.
- Persist processing state when reliability matters. Assume every event will be
  delivered more than once and out of order.
- Return quickly; do the work asynchronously if it is slow.
