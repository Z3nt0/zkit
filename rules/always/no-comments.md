---
description: Avoid code comments; express intent in code and decisions in documentation
alwaysApply: true
---

# No code comments

Do not add explanatory code comments, narration, section banners, commented-out
code, or comments that justify a workaround. Use clear names, small functions,
types, validation, and tests to express intent and enforce constraints. Record
non-obvious design decisions in repository documentation or an ADR.

When changing code, remove redundant or stale comments within the requested scope.
Investigate workaround comments and fix the underlying cause when in scope;
otherwise report the unresolved issue. Never delete a comment in a way that hides
an unresolved correctness or safety constraint. Avoid unrelated comment cleanup.

Keep only these necessary exceptions:

- Legal and license headers.
- Public API documentation that defines a contract.
- Proven external platform, dependency, vendor, or protocol constraints that code
  cannot express; keep the explanation brief and reference the authoritative source.
- Issue or RFC links for constraints that code cannot express.
- Required interpreter, compiler, generator, formatter, or tooling directives.
  Correctness and safety suppressions require fixing the cause, not silencing it.

Document circular-dependency exceptions and reasons for unavoidable unsafe typing
or nullability assertions outside the code. A comment is not proof of safety.
