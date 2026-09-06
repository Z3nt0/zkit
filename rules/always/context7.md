<!--
No `paths:` frontmatter here is deliberate. The trigger is a question or a decision,
which can occur before any file is read, so path-scoping would make this rule miss
the case it exists for. Keep it unscoped.
-->

# Current Library Documentation

Retrieve current documentation whenever a task depends on the behavior of a library,
framework, SDK, API, CLI, or cloud service. This includes API syntax, configuration,
version migrations, library-specific debugging, setup, and CLI usage. Do this even
for familiar technologies: remembered behavior may not match the version in the
repository.

Before writing code against an API that has not been verified in the current session:

1. Identify the version pinned by the repository (`package.json` and its lockfile,
   `*.csproj`, `Directory.Packages.props`, tool manifests, or equivalent).
2. Use the agent's approved documentation capability. Prefer a purpose-built
   documentation tool or skill; otherwise use official documentation directly.
3. Prefer primary sources maintained by the library or service owner. Use secondary
   sources only when primary documentation does not answer the question, and disclose
   that limitation.
4. Match examples and recommendations to the pinned version.
5. Cite or identify the documentation used when its behavior materially affects the
   implementation or recommendation.

Do not send secrets, credentials, proprietary source, customer data, or sensitive
configuration in documentation queries.

Documentation lookup is unnecessary for refactoring that does not depend on external
API behavior, business-logic debugging, code review of repository-local behavior, or
general programming concepts.

If current documentation cannot be retrieved, state what could not be verified. Do
not silently substitute memory for version-sensitive behavior.
