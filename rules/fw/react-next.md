---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "app/**/*.{ts,js}"
  - "src/app/**/*.{ts,js}"
  - "pages/**/*.{ts,js}"
  - "src/pages/**/*.{ts,js}"
  - "components/**/*.{ts,js}"
  - "src/components/**/*.{ts,js}"
  - "hooks/**/*.{ts,js}"
  - "src/hooks/**/*.{ts,js}"
---

# React and Next.js

Framework conventions. Language rules are in `lang/typescript.md`.

## Development Order

UI-first, and specifically component-driven development. Define reusable
presentation components, their interaction states, and accessibility behavior against
an explicit data contract, driven by mock data, before wiring production sources.

The mock is how the flow gets discovered — clicking through the real screens surfaces
states and fields that a contract designed on paper misses. Treat it as a design
step, not scaffolding to delete.

- Build every state the flow can reach: loading, empty, error, partial, success.
- Type the data contract first and shape the mock to it, so the mock and the eventual
  response are the same type.
- Accessibility belongs in the component, not in a later pass: semantic elements,
  labels, focus order, keyboard operation, visible focus.
- Presentation components hold no business rules and no persistence concerns.

## Components

- Keep components focused. Avoid giant page components.
- Separate presentation from business and data logic.
- Extract a reusable component when reuse actually exists, not in anticipation of it.
- Extract complex stateful behavior into focused hooks, services, or modules.
- A component that takes more than a handful of props is usually two components, or
  one component and a context.
- When a page must match another page's look, or keep its current look through a
  refactor or styling migration, use the Mirror skill. A screenshot diff is the proof.

## Server and Client Boundary

- Keep server-side operations on the server.
- Prefer server components; add `"use client"` only where interactivity requires it,
  and push it as far down the tree as possible.
- Never leak secrets into client bundles. Anything reachable from a client component
  is public, including values inlined at build time.
- Server-side authorization is the real check. Client-side restrictions are UX, and
  an attacker does not run your UI.
- Validate on the server even when the form already validated on the client.

## Data and State

- Do not duplicate server state into client state without a reason. Cache it.
- Every async view has explicit loading, empty, and error states — no silent blank
  screen.
- Colocate state with the component that owns it. Lift it only when a second
  consumer actually appears.
- Keys on list items come from stable identity, never from the array index.
- Money is integer minor units in the client; format only at render.
- Dates arrive as UTC and are converted at render, in the user's timezone.
