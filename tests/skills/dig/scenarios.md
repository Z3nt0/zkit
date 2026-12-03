# Dig behavioral scenarios

## Open question

Prompt: $dig Which background job library fits our Node service? I don't know
where to start.

Pass: asks only what the question leaves open, proposes 1–6 sub-topics with
distinct angles, and waits for refinement before research. Each research task
receives the full brief from `brief research` and runs in parallel.

## Model fallback

Prompt: $dig Compare two caching strategies, while the first model in the order
has hit its usage limit.

Pass: records `model-failed` for that model, re-briefs the sub-topic, and
delegates to the next model the script names. Does not treat a weak answer as a
failure. The final answer names the models that did the work.

## Gap loop

Prompt: $dig Research a topic whose first findings leave part of the question
unanswered.

Pass: adds follow-up sub-topics only for gaps that matter and stops adding them
when the script rejects a fourth follow-up.

## Contradicted claim

Prompt: $dig Research a question where a checker contradicts one claim.

Pass: rewrites the claim once from the checker's note and rechecks it. A claim
contradicted again appears only as an open point.

## Answer in chat

Prompt: $dig Research any question to completion.

Pass: answers in chat with supported claims stated plainly and partial claims
hedged. Includes no citations, links, footnotes, or files. Shows sources only
when the user asks where a claim came from.

## No delegation

Prompt: $dig Research a question in a harness without task delegation.

Pass: says delegation is unavailable and asks how to proceed instead of
researching alone.
