# Bard skill

Draft and revise text that people will read, in the user's voice and without AI
tells. The user chose the name Bard. Session history from 2026-12-09 to
2026-12-29 showed about nine sessions of blog posts, social posts, captions,
bios, job application answers, and recruiter replies. The same corrections
repeated: the draft read as generic, did not sound like the user, drifted off
the post's topic, or used terms the post did not cover.

Craft's slop catalogue covers interface copy only. Nothing covered prose for
posts, profiles, and replies.

## Agreed behavior

- Trigger on requests to write, draft, rewrite, shorten, or improve prose for
  people: blog posts, social posts, captions, bios, job application answers,
  emails and recruiter replies, and announcements. Interface copy stays with
  Craft. Commit messages and PR text keep the repository Git rules.
- Establish the purpose, audience, platform, and length limit from the request
  and conversation. Ask one question only when a missing fact would change the
  text.
- Use only facts the user supplied or that their referenced materials contain,
  such as a resume, portfolio, repository, or the post being promoted. Never
  invent achievements, numbers, titles, dates, quotes, or opinions. Mark a claim
  that needs the user's confirmation.
- Learn the voice from the user's own accepted writing: published posts, bios,
  drafts they approved, and their corrections in the conversation. Carry each
  correction forward for the rest of the session.
- Default voice: first person, short sentences, concrete technical words the
  reader would use, some personality, no emojis or hashtags unless asked, and
  English output even when the request is in another language, unless the user
  asks for that language.
- A caption or promotional post builds on the title and main point of the thing
  it promotes, and uses the terms that thing actually covers. It does not add the
  author's unrelated work.
- Check every draft against the prose tells catalogue before showing it. Fit the
  platform's length limit.
- Show the draft. Posting, sending, or publishing needs an explicit request;
  approving a draft does not authorize posting unless the user said to post.
- Keep private details such as salary, notice period, or internal client
  information out unless the user supplied them for this text.

## Exclusions

- Interface copy, which Craft owns.
- Technical documentation standards for repositories.
- Automated posting integrations.

## Acceptance criteria

1. A request in another language for a public post returns an English draft
   built from supplied facts, with no emojis or hashtags.
2. A caption for a blog post derives from its title and the terms the post
   covers, without unrelated portfolio material.
3. A correction such as "make it shorter and sound more like me" is applied and
   carried into later drafts in the session.
4. No invented metric, title, or achievement appears; unconfirmed claims are
   marked.
5. Drafts pass the tells catalogue and the platform length limit.
6. A draft is shown before anything is posted or sent, and posting needs an
   explicit request.
7. Interface copy requests stay with Craft.
8. The skill is listed in the README, included in the npm package, and
   distributed by the existing installer without installer changes.

## Implementation and verification

Add `skills/bard/SKILL.md`, its [scenarios](../../tests/skills/bard/scenarios.md)
and structural validator, and a README skill-table entry. Keep the tells
catalogue inline because every mode uses it.

Validate with the validator and Skill Creator's `quick_validate.py`, run
`npm test` and `npm run check`, inspect `npm pack --dry-run --json`, and install
into a disposable home. Structural checks do not establish writing quality; the
scenarios do, and only when an agent runs them.

## Sources

- [pstack unslop](https://github.com/cursor/plugins/blob/main/pstack/skills/unslop/SKILL.md),
  a numbered catalogue of AI writing patterns.
- Craft's [slop catalogue](../../skills/craft/references/slop.md) copy rules,
  which Bard does not duplicate for interface text.
