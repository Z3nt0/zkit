# Local prompt behavior statistics

Record prompt behavior in the background when local Codex or Claude Code receives a
user-prompt event. Keep data outside the repository and expose a report on demand.

- Store the UTC day, an optional hashed turn key, known cue labels and their
  candidate skills, and an explicit skill mention when present. Source prompt
  text, paths, account IDs, and transcripts stay out of stored events.
- Count a turn once when its session and turn identifiers are available.
  Count uncommon phrasing as unmatched. Ignore fenced and marked pasted content
  when matching cues. A candidate skill is evidence of a phrase match.
- An invalid input or storage error leaves prompt processing able to continue.
- Keep the collector local and silent on success. Use Codex's documented hook
  configuration and native trust step. Use a user settings hook for Claude Code.
  Report verified hook activation separately
  from collector behavior.
