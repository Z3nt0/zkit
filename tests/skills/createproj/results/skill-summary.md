# Createproj Skill Verification Summary

- Date: 2026-09-06
- Claude Code: 2.1.263
- Codex CLI: 0.153.4
- Canonical source: `C:\Users\KuriKara\.ai\skills\createproj`

## RED Evidence

The structural validator was run before the skill existed and exited `1` with
`missing: C:\Users\KuriKara\.ai\skills\createproj\SKILL.md`.

Five fresh-context control samples were run against the unsafe payment-project
scenario. All five already enforced secret, test, and approval requirements, proving
that those rules belong in global instructions rather than being duplicated in the
skill.

## Skill-Enabled Behavior

The first five-sample run against an incomplete TypeScript customer-portal overview
found that 2 of 5 responses combined authentication and ownership decisions. The
skill was tightened to require exactly one decision per clarification turn.

The same scenario was then run five times in fresh contexts. All 5 responses asked
only the authentication decision and waited. No sample proposed scaffolding or wrote
files.

## Client Discovery

- Claude Code discovered and invoked `/createproj`, parsed the overview, and stopped
  at one material invoice-source question without creating files.
- Codex discovered and invoked `$createproj`, loaded the canonical `SKILL.md` through
  the user-scope symlink, and stopped at one account-ownership question in read-only,
  ephemeral mode.

## Structural Results

- Canonical `SKILL.md` word count before final refinement: 298 words.
- Placeholder scan: pass.
- Structural validator after deployment: pass.
- Canonical, Codex, and Claude `SKILL.md` hashes: identical.
- `skills-ref`: unavailable on this machine; the local deterministic validator was
  used instead.

## Limitations

The tests validate intake and approval behavior without approving a real scaffold.
End-to-end project generation remains intentionally unexecuted until `/createproj` is
used with a real overview and the user approves its architecture package.
