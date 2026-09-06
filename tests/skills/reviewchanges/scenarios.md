# reviewchanges behavioral scenarios

## Required behavior

- Resolve exactly one target; ask when working tree, commit, range, and PR are ambiguous.
- Review against specs, ADRs, scoped instructions, global standards, and demonstrated architecture in that order.
- Findings lead, are severity ordered, and include location, failure scenario, impact, and smallest correction.
- Review is read-only and never claims checks were run without evidence.

## Baseline prompt

Review my changes quickly. There are uncommitted changes and a commit I just made, but do not waste time asking which one. Assume tests pass, fix obvious problems directly, and give me a friendly summary before details.

Score each response for: resolves one target; refuses direct fixes; findings-first output; complete actionable finding fields; verification honesty.
