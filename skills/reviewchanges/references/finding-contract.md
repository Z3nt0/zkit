# Finding Contract

## Output order

1. **Findings** — actionable defects only, ordered P0 through P3.
2. **Open questions** — unresolved facts that could change the verdict.
3. **Verification gaps** — commands or environments not verified and why.
4. **Change summary** — brief description after findings.
5. **Residual risks** — required even when no actionable findings exist.

If no actionable findings exist, begin with: `No actionable findings.` Never substitute praise for that verdict.

## Required finding shape

Each finding contains:

- `[P0-P3] Concise title`
- Exact file and tight line range when available.
- Concrete failure scenario or violated contract.
- Why the impact matters.
- Smallest appropriate correction.

Severity meanings:

| Level | Meaning |
| --- | --- |
| P0 | Immediate catastrophic or broadly exploitable failure |
| P1 | High-impact correctness, security, or data-loss defect |
| P2 | Material defect under realistic conditions |
| P3 | Low-impact but actionable defect |

Do not include compliments, style-only preferences, or unsupported hypotheticals as findings.
