# Design engineering

Turn agreed product behavior into a design handoff that another session can use
to build and verify the interface. Use for a new design system, a multi-screen
flow, an applicable approved UI scaffold, or an explicit UI design-planning request.
Small changes reuse the current design. Read-only audits and prototype-only
requests retain their own outputs and do not automatically create project docs.

## Start from the project

Read the requirements, primary user tasks, target platforms, screen or navigation
map, existing design records, theme files, and shared components. Resolve facts
from them before asking questions. Reuse the project's documentation paths. With
no existing convention, save one compact `docs/design/design-spec.md`; link it
from the project's instruction file. Split into separate system, screen, or motion
documents only when the project already does so or complexity makes that useful.

A request to write or save a design specification authorizes that document and
its project instruction link. A chat-only discussion remains in chat. For an
approved substantial UI build, create or update the applicable specification as
part of the work. Forge includes it in the concrete scaffold plan before approval.
Keep unfinished feature decisions in the scaffold's draft handoff; documentation
does not expand a scaffold into implementation of application features.

## Establish the design source and task

1. Use the project's existing system, including supplied project brand material.
   If it has none, use a supplied personal system. Otherwise establish a direction
   with the user. Record the source and any agreed exceptions.
2. State who uses the flow, what they must accomplish, the primary action of each
   screen, and what information deserves attention first. Preserve approved
   permissions, data contracts, behavior, and the platform's interaction conventions.
3. Ask one unresolved material design question at a time. Reuse answers from the
   conversation or project. References can identify density, typography, layout,
   interaction, or motion principles to borrow or avoid. Record why a reference
   fits instead of copying its assets or assuming a visual style.
4. When an unresolved choice needs a rendered comparison, use Craft's existing
   [prototype method](../../skills/craft/references/prototype.md). Name the decision,
   compare meaningful alternatives with representative content, and record the
   selected direction and trade-offs after the user's pick. Prototypes stay
   throwaway; use the target runtime to evaluate native interactions.

An established system or supplied direction is reused without another style
approval. Material unresolved choices remain explicit; do not invent a user's
selection, a design interview, or evidence that was never collected.

## Write the handoff

Adapt the [UI design specification](ui-design-spec.md) to the requested increment.

- **Foundations:** link authoritative theme/token files and components, recording
  their revision or relevant source. Document proposed token additions only when
  the selected direction needs them. Keep values authoritative in one place;
  before code exists the specification can hold the agreed values, and once theme
  files implement them link those files instead of maintaining duplicate tables.
- **Flows and screens:** name the user entry points, transitions, components,
  actions, and outcomes. Specify required loading, empty, error, partial, and
  success states with meaningful copy and recovery. For AI features, also cover
  waiting/streaming, refusal or uncertain output, cancellation, correction, and
  retry when the agreed behavior requires them.
- **Component inventory:** identify existing, composed, or custom components,
  variants, states, and intended screens. A missing component does not authorize
  a new dependency or a change of foundation.
- **Adaptation:** describe relevant web viewport, native device, or desktop window
  behavior. Use project-supported sizes and input methods. Do not apply browser
  breakpoints or web semantics as native specifications.
- **Accessibility:** specify accessible names, focus order and visibility,
  keyboard and non-gesture alternatives, target sizes, text scaling, and errors
  as applicable. Use the relevant platform's accessibility guidance. Compute
  contrast for the actual text/surface and control pairs affected in the active
  themes using permitted existing tools or calculations, recording the pair,
  applicable criterion, result, and evidence. A calculation does not verify
  screen-reader behavior, actual focus visibility, or gesture usability.
- **Motion:** for useful motion, record the trigger, purpose, named token or
  native behavior, interruption/input behavior, and reduced-motion alternative.
  Identify high-frequency interactions and information that should remain still.
  Omit an inapplicable motion section instead of inventing animations.

Load [recommended companion skills](../../skills/craft/references/recommended-skills.md)
only when installed and useful for the actual task. Craft's workflow remains
complete without them.

## Review, build, and keep the record true

Check that the handoff covers the requested tasks, screens, required states,
design source, decisions, and testable criteria. Record Draft or Agreed design
status separately from implementation verification. Mark checks Not run, Pass,
Fail, or Blocked with evidence. Missing target tooling leaves the affected runtime
claims unverified; the written design can still be reviewed and completed.

For design-planning requests, return the specification path, material decisions,
evidence, and open questions, then stop before production implementation. Honor
chat-only or no-file constraints. For an authorized build, carry agreed decisions
into Craft's build, capture, and editorial review; retain the user's scope and
existing approvals. Additional agents or external actions require their own
authorization under the existing workflow.

After implementation, tie actual checks to the final revision and update relevant
technical references within scope. An implementation mismatch does not authorize
rewriting approved design intent. Resolve whether it is a defect or an agreed
change using the [reconciliation method](../operations-and-maintenance/README.md#reconcile-documentation).
