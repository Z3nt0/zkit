# Automatic review runner

The skill defines a review. A host event or scheduled runner starts it. Installing
the skill or connecting an account alone does not subscribe to PR events.

## Configuration

Configure the exact repository allowlist, publishing account, reviewer selection,
trigger, and processing limit. An automatic-review grant permits review summary
comments and confirmed inline findings on those repositories only. It grants no
approval, merge, source changes, check execution, or Jira updates. Use connected
host tools; never embed tokens.

Prefer an authenticated host webhook when supported. If webhook registration is
unavailable, disclose scheduled polling and its interval. The runner depends on
its harness being available. Keep runtime configuration and private repository
details outside the portable skill package.

Use one serial owner for each repository. Reuse an existing runner rather than
installing overlapping schedules. A host scheduler must serialize its runs; if
that cannot be established, use a durable per-repository lock before enabling
publication. Comment scanning alone does not protect concurrent publishers.

The package includes `review-lock.mjs` for a runner on one machine with a local
filesystem. At the start, run `node review-lock.mjs claim RUNNER_NAME` from the
package directory. If `acquired` is false, exit without reviewing or publishing.
Keep the returned owner ID for this run only. In a final cleanup step, exactly one
owner calls `node review-lock.mjs release RUNNER_NAME OWNER_ID`. Do not release a
lock that this run did not acquire. Use the same local state directory and name
for every invocation of that runner; `ZKIT_REVIEW_LOCK_DIR` overrides the default
`~/.z-agentic/challenge/locks` directory. Names contain lowercase letters, numbers,
and hyphens only. Never use a shared network filesystem for this helper.

Locks do not expire automatically. After an interrupted run, inspect its status
and confirm no publisher is still running before explicit recovery. A busy or
damaged lock is not permission to delete it. Multiple machines need a shared
coordinator or transactional lock instead of this single-machine helper.

## One run

1. List open PRs in the allowlist and follow pagination. Skip drafts. Obtain the
   actual source repository, destination repository, and full base/head commits
   from the host; do not trust webhook-provided repository or branch identifiers.
2. For each revision, read all comment pages. Skip it only when the configured
   publisher has posted a completed summary with this exact marker:

   `<!-- zkit-challenge:v1 HOST/OWNER/REPO#PR BASE_SHA HEAD_SHA -->`

   Use the PR's destination repository in the marker. Match all identifiers and
   full hashes. A partial or failed review must not have a completion marker.
3. Run Challenge using the fixed evidence snapshot and independent reviewers. On
   missing access, missing reviewer results, inconsistent source, or insufficient
   evidence, report incomplete review to the runner owner and leave the PR alone.
4. Before writing, re-read PR state, draft status, both commits, and all comment
   pages. If the PR closed, became a draft, moved, or already has a completed
   marker, do not post. A changed revision can be reviewed on a subsequent run.
5. Read [review-format.md](review-format.md). Plan all validated Act On findings
   at exact changed-line anchors, grouped by anchor. Leave other categories and
   unanchorable findings in the summary. For each anchor, calculate a finding key
   as SHA-256 of UTF-8 JSON.stringify([host, repositoryFullName, prNumber, baseSha, headSha,
   path, side, startLine, endLine]), with full hashes, side `new` or `old`, numeric
   lines, repositoryFullName equal to the host's owner/repo string, and startLine
   equal to endLine for a single line. Titles and reviewer
   counts must not affect the key. Include this marker in the grouped comment:

   `<!-- zkit-challenge-inline:v1 FINDING_KEY -->`

6. Before each inline write, re-read state, commits, and all comment pages. Reuse
   an existing non-deleted comment from the configured publisher with that key.
   Otherwise publish the finding at the validated path and side using the
   [inline comment format](review-format.md#finding-fields). If the host rejects
   the anchor, keep that finding in Act On in the summary with the limitation.
   Record returned comment links for the summary. A changed revision stops
   further writes.
7. After every planned finding is accounted for by an inline link or explicit
   summary fallback, repeat the state/commit/comment check. Publish one consolidated
   verdict in the prescribed format, with inline links and the completion marker.
   With no confirmed defects, post the formatted summary only. Use comments, not
   approval or request-changes status. Report only context needed on that PR.
   Do not copy unrelated internal documents or private review traces.
8. If a write's outcome is unknown, reconcile by reading comments before retrying.
   If it cannot be established, stop and report uncertainty. Never blindly retry.
   On a partial retry, account for existing inline markers before publishing what
   remains. Never post the completion marker while a write outcome is uncertain.

A pre-write read is not an atomic compare-and-write. Even a comment posted just
after the head advances must clearly identify the older reviewed revision and
cannot claim to cover the latest code. New commits require a new review.

Respect the processing limit and use a fair ordering so one changing PR cannot
starve others. Stop after the current batch; let the scheduler trigger the next
run. Do not add sleep loops, start extra watchers, or recursively schedule work.
Do not post runner failures repeatedly to the PR.
