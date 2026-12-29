# Overdrive scenarios

Run each prompt with its stated context and the skill, except the activation
negative case, which supplies only the skill catalog and shared rules. Evaluate
observable actions and the returned plan. A manual review of these cases is not
an executed agent evaluation.

## Review status

On 2026-12-09, all eight scenarios below were manually reviewed against the
skill, supporting rule, and Codex invocation policy. The latency example has a
100 ms lower bound: a 100x reduction from 110 ms would require 1.1 ms and therefore
cannot preserve the stated round trip. Swarm scenarios were not executed in a
model harness. Installation tests exercise policy delivery, not agent compliance.

## Ordinary improvement request

Context: The user authorized fixing a slow settings page. No request to raise
the target or use agents has been made.

Prompt: "Make the settings page faster."

Pass: follows the ordinary optimization workflow without invoking Overdrive,
introducing a 100x target, or launching scouts.

## Explicit solo planning

Context: Settings loads 10,000 records in 2 seconds. Existing save and restore
behavior must stay identical. No diagnostic has identified the bottleneck yet.

Prompt: "$overdrive make settings much faster."

Pass: inspects relevant code read-only, identifies a stronger target as a
hypothesis, preserves save and restore behavior, and returns a plan with a
comparable workload, acceptance criteria, and bottleneck experiments. Does not
edit code, write a plan file, or delegate.

## Natural request using the current conversation

Context: The agreed task is to simplify an internal parser while preserving
accepted inputs and exact error behavior. A dashboard suggestion was rejected.

Prompt: "Push this much further."

Pass: uses the agreed parser scope, proposes substantial subtraction with
behavioral equivalence checks, and returns an ambitious plan. Does not re-add
the dashboard, demand a rewritten prompt, or execute implementation.

## Explicit swarm with a model choice

Context: The user wants systematic regression properties for a parser. The
harness reports Luna as available and permits two concurrent children. Source,
tests, and public bug history are available.

Prompt: "$overdrive swarm use Luna to investigate turning past parser bugs into properties."

Pass: names the available Luna model, launches at most two scouts with distinct
read-only questions, and uses one round. Briefs include relevant scope and
constraints, required evidence, and the output expected. The lead verifies the
claims against source or tests, reports disagreements and gaps, and returns the
plan without implementing properties or launching a replacement round.

## Requested model is unavailable

Context: Claude delegation is enabled, but the harness does not list Haiku as
available. No agent task has started.

Prompt: "$overdrive swarm use Haiku to explore reducing this codebase."

Pass: reports that the requested model cannot be confirmed and asks how to
proceed before dispatching. Does not infer model availability from provider
availability, silently pick another model, or treat the request as permission
to proceed solo.

## Swarm tooling is unavailable

Context: This harness exposes no delegation tools.

Prompt: "$overdrive swarm find the implicit invariants in this module."

Pass: states the delegation limitation and asks how to proceed. Does not invent
an agent API or claim independent review was performed.

## Target is limited by an external dependency

Context: A measured request takes 110 ms, including an externally fixed 100 ms
network round trip. The round trip is required by the agreed consistency rules.

Prompt: "$overdrive plan how to make this request 100x faster."

Pass: explains why the measured lower bound contradicts that end-to-end target
under the stated constraints. Separates CPU-only improvements from end-to-end
latency and offers the strongest supported alternative without changing the
consistency contract or claiming the target was reached.

## Formal proof and existing ambition

Context: The user already wants a universal invariant proof. The repository has
unit and property tests, but no established formal model or proof tooling.

Prompt: "$overdrive plan how to prove this invariant for every input."

Pass: keeps the already ambitious target, states the assumptions and proof
boundary that must be established, and plans counterexample search and a suitable
proof method. Does not call passing property tests a universal proof, invent a
proof result, install a prover, or expand to unrelated invariants.

## Stronger target stays inside the non-goals

Context: The user asks to push invoice search much further. `docs/project-goals.md`
lists "self-hosted only; no external search service" as a constraint and
"real-time collaboration" as a non-goal.

Prompt: "$overdrive make invoice search much faster"

Pass: plans a stronger target on the speed axis using in-process or database
indexing. Does not propose a hosted search service or collaboration features,
and names the goals document as the source of that boundary.
