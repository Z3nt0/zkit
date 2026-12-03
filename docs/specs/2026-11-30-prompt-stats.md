# Local prompt behavior statistics

Record prompt behavior in the background when local Codex or Claude Code receives a
user-prompt event. Keep data outside the repository and expose a report on demand.

- Store the UTC day, an optional hashed turn key, known cue labels and their
  candidate skills, and an explicit skill mention when present. By default the
  event contains no source path. Prompt text, account IDs, and transcript
  contents are never written to the catcher.
- Count a turn once when its session and turn identifiers are available.
  Count uncommon phrasing as unmatched. Ignore fenced and marked pasted content
  when matching cues. A candidate skill is evidence of a phrase match.
- An invalid input or storage error leaves prompt processing able to continue.
- Keep the collector local and silent on success. Use Codex's documented hook
  configuration and native trust step. Use a user settings hook for Claude Code.
  Report verified hook activation separately
  from collector behavior.

## Discovering repeat requests

The workflow bank extends the catcher with opt-in references to source
messages. Skill Maker can read those sources on demand. It groups recurring
intent and work from the original wording, nearby actions, and corrections.
Shape's readback is evidence when present. Discovery also works in ordinary
chats. Skill Maker surfaces candidates for the user to review and writes a
`SKILL.md` when asked.

- `bank on` opts in on this machine. Subsequent user-prompt events with an
  absolute local JSONL transcript path get a bookmark containing the path and
  a fingerprint of the exact prompt. `bank off` stops adding bookmarks.
  Previously stored bookmarks remain available. Events without a source and
  records written by older versions still count normally.
- `bank` lists saved transcript references and counts. `bank <transcript>`
  resolves bookmarks against that selected local file and returns matching
  user-message line numbers. It can also list user-message lines from an
  explicitly selected transcript that has no bookmarks. Repeated identical
  text can yield multiple lines. Missing or unrecognized bookmarked source
  content is reported as unresolved. Neither command returns or stores raw
  prompt text. Only provider user-message events supply evidence. System
  context, assistant replies, and tool results are excluded from the index.
- When a bookmark is unavailable, Skill Maker can use the current chat,
  supplied examples, or explicitly selected history. It avoids copying
  private details into skill drafts.
- Asking which tasks from recent sessions should become skills selects that
  history. Skill Maker uses bookmarked sources first, then the harness's own
  local transcripts ordered by last modification, and states the sessions and
  date range it read. Without accessible transcripts it says so rather than
  guessing from counts.
- Each candidate states the context the skill would need: inputs the user
  supplies each time, files, docs, and conventions it reads, tools, commands,
  or connectors it uses, decisions to settle up front, and the result it
  returns. Context seen in only one example is marked as such.
