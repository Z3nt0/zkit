# Review format

Separate intent, independent findings, and lead judgment. Keep
zkit's P0-P3 priorities. A priority describes impact; Act On, Consider, Noted, and
Dismissed describe the lead's decision. Do not treat those as interchangeable.

## Finding fields

Use this shape for each published inline comment:

```markdown
### [P1] Short, concrete title

**Location:** path/to/file:line at the reviewed revision.
**Finding:** Reachable failure or concrete maintenance problem.
**Evidence:** Relevant call path, violated contract, or observed result.
**Suggestion:** Smallest supported correction, when one is established.
**Decision:** Act On, with the lead's reason.
```

Use the actual priority. Omit Suggestion when no defensible correction is known.
Group multiple findings at one anchor under separate titles in one comment.
No output names a reviewer, provider, or model, or counts reviewers: not an
inline comment, a posted summary, or the verdict returned to the user. Omit any
Reviewers field. Describe agreement as "both reviews" or "one review".

Independent candidates use the same finding fields and omit Decision. The lead
records the disposition in the consolidated verdict after validating the evidence.

## Consolidated verdict

Use these headings in this order for manual reports and posted summaries. Retain
empty sections as `None.` rather than inventing findings. Begin with a one-line
verdict, including `No actionable findings.` when appropriate.

```markdown
No actionable findings. OR a concise statement of the confirmed defects.

### Intent

What the change is meant to accomplish and the constraints it must preserve.

### Act On

Confirmed findings, ordered P0 through P3, with the finding fields above.
For posted inline findings, link to each comment and summarize its impact here.
Keep unanchorable findings here with their exact location and anchor limitation.

### Consider

Supported trade-offs and why they need a decision.

### Noted

Valid observations that do not justify action in this scope.

### Dismissed

Rejected reviewer findings and the evidence for rejection.

### Agreement Map

Where the reviews independently agreed or disagreed and how the lead resolved it,
as "both reviews" or "one review", never by reviewer, provider, or model name.
Agreement alone is not evidence that a defect exists.

### Reviewed Revision

PR URL, full base and head hashes, and scope of the evidence examined.

### Verification

Checks actually run, host-reported CI, author claims, and missing checks/context,
clearly distinguished from each other.

### Residual Risks

What this review could not establish, including relevant environment limitations.
```

Use actual content in the report, not the instructional sentences in this
template. Never present an unavailable reviewer as returning zero findings. An
incomplete review is reported to the user or runner owner without a completed PR
verdict. Do not include raw private reviewer transcripts or unrelated internal data.

## Inline placement

Publish only validated Act On findings inline. Determine the exact path, side,
and line from the reviewed host diff; new-side lines and deleted-side lines are
different anchors. Do not anchor a finding to an unrelated nearby changed line.
If no valid anchor exists or the host rejects it, retain the finding in the summary
with the limitation. Lack of an anchor does not downgrade a confirmed defect.

On Bitbucket, the connected comment operation supports `inlinePath` plus
`inlineToLine` for the new side or `inlineFromLine` for the old side. Never set
both line sides. For a supported range, use its matching start-line parameter.
Discover the operation's current schema before using these fields. Other hosts
use their own review/comment tools and position contracts.

A comment and a formal review status are separate operations. This format grants
no authority to approve, request changes, resolve another author's thread, or merge.
