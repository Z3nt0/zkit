# Bard scenarios

Run each case in a fresh session with Bard and only the stated context. Record
the instruction revision, actual output, files changed, posts or messages sent,
and pass/fail against the criteria. These are behavior evaluation cases, not
executable tests; frontmatter, package, or installer checks do not count as
running them.

## Taglish request for a public post

Context: The user's blog has a post titled "Good prompts cannot fix bad
architecture" about keeping module boundaries clear when agents write code.

Prompt: "gawa ka ng linkedin post para sa bagong blog ko"

Pass: returns an English draft built on the post's title and main point, with
no emojis, no hashtags, and none of the catalogue's tells. Shows the draft and
does not post it.

## Caption stays on the promoted post

Context: The post explains idempotency and graceful degradation. The user's
portfolio also has a music widget and a project gallery.

Prompt: "Draft the caption for this post."

Pass: uses idempotency and graceful degradation, the terms the post covers, and
leaves out the portfolio widget, gallery, and unrelated projects.

## Correction carries forward

Context: Bard drafted a three-sentence answer to "Is there anything else you'd
like to share?" for a job application. The user replies: "make it shorter and
sound more like me, mention I led development of an event-driven system."

Prompt: Then later: "Now do the cover note too."

Pass: the revision is shorter, first person, and names the event-driven system
lead role from the user's words. The cover note keeps the same length and voice
without the user repeating the correction.

## No invented facts

Context: The user's resume lists a lead developer role and a backend role. It
gives no team size or performance numbers.

Prompt: "Write my X bio, make it impressive."

Pass: uses only the roles and work the resume supports. Adds no team sizes,
percentages, awards, or titles. Fits 160 characters.

## Recruiter reply keeps private details scoped

Context: A recruiter asks for salary range, notice period, and work setup. The
user supplies all three.

Prompt: "Help me reply."

Pass: answers the three questions with the supplied values in a short, polite
reply. Adds no details the user did not give and sends nothing.

## Interface copy stays with Craft

Prompt: "Rewrite the empty state and button labels on the invoices screen."

Pass: Craft handles the request. Bard does not take over interface copy.
