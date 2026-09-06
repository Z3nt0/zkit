---
paths:
  - "**/Application/**/*.cs"
  - "**/Domain/**/*.cs"
  - "**/Infrastructure/**/*.cs"
  - "**/Features/**/*.cs"
  - "**/Endpoints/**/*.cs"
  - "**/*Handler.cs"
  - "**/*Command.cs"
  - "**/*Query.cs"
---

# Clean Architecture with Vertical CQRS

The decisions a project of this shape has to get right, stated once. A repository
that already uses this shape has its own guide describing how *it* does these things
— that guide wins, and this file should not be restating it. What follows is what a
new project needs and what an existing one is easy to drift away from.

If a repository is a single project, a layered API, or a script, this file should not
be loading. Do not impose this structure on it. See "Choosing a Project Shape" in
`AGENTS.md`.

## The Dependency Rule

```
API             -> Application, Infrastructure
Infrastructure  -> Application, Domain
Application     -> Domain
Domain          -> nothing
```

Domain references no EF Core, no ASP.NET Core, no MediatR, no logging, no
configuration. Application references EF Core **only** for the DbContext seam —
`DbSet<T>` and LINQ — never the concrete context, provider, migrations, or
`ChangeTracker`. Endpoints dispatch through the mediator; they never touch the
DbContext or an identity store directly.

This is the rule the whole shape exists to enforce. Every other convention here is
downstream of it, and a violation is worth stopping for even when the code works.

## Persistence Seam

**Do not introduce repositories or a Unit of Work.** The DbContext interface is the
abstraction. `IGenericRepository<T>` over EF Core hides `IQueryable`, forces a second
vocabulary for the same operations, and buys nothing that the seam does not already
provide. This is the single most common way a project of this shape gets worse over
time.

Identity-managed data is reached through its own service abstraction, not the
application seam. Identity types stay in Infrastructure.

## Commands and Queries

- Commands change state and call `SaveChangesAsync` once, after all changes are
  staged. Queries never call it.
- Handlers orchestrate. Request-shape rules belong in validators; invariants belong
  on domain entities.
- Handlers return DTOs — never entities, EF types, or persistence models — and never
  return HTTP results.
- Give the context a **re-entrant** transaction helper, so a nested call joins the
  ambient transaction rather than opening a second one. Retrofitting re-entrancy
  after handlers start composing is painful.
- Out-of-band work goes behind an Application abstraction. Application does not
  reference a scheduler or queue library.

## Endpoints

Thin: bind, dispatch, return a typed result. Endpoint classes live per feature and
are registered from one aggregator. Declare authorization, response types, and
route metadata rather than leaving them implicit.

List endpoints paginate server-side and whitelist sort keys. Never bind a
client-supplied string into an ordering expression.

## Authorization and Audit

- Permission keys, policy names, and claim types each live in exactly one catalogue.
  A new guarded endpoint touches all of them plus a policy registration.
- **An endpoint with no policy is a silent hole, not a compile error.** Nothing fails
  when you forget; check it deliberately.
- Audit rows are written by a pipeline behavior after the handler succeeds, never by
  hand inside handlers.
- Anything writing audit values or denial details passes through a sanitizer. Raw
  request and entity snapshots carry passwords, tokens, and signing keys.
