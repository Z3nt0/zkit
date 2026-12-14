# UI design specification

Adapt this template in the owning project's design-document location. Use one
compact record for the requested increment, fill decisions from evidence, and
remove inapplicable sections. Reference existing design records and theme files.

## Scope and design status

Record the feature or increment, governing requirements, platforms, owner, source
revision, and Draft or Agreed status. Identify what is excluded and who chose the
direction. Keep implementation verification status separate from design agreement.

## Users, tasks, and direction

State the primary users and tasks, each screen's primary action, and the information
hierarchy. Record the design-system source, relevant reference principles,
alternatives explored, selected direction, trade-offs, and unresolved decisions.
Link throwaway prototype evidence if available; do not treat it as production code.

## Foundations

| Concern | Authoritative source or agreed proposal | Use and constraints |
| --- | --- | --- |

Cover applicable semantic colors/themes, type, spacing/layout, shape/depth, icons,
imagery, content rules, and motion. Link existing theme files and tokens rather
than copying values. Describe any proposed addition and its reason.

## Navigation and screen behavior

| Screen and user entry point | Primary action | Components | Interaction and next state | Expected outcome |
| --- | --- | --- | --- | --- |

Describe the main flow and relevant viewport, device, or window adaptation. Include
input methods, focus and navigation behavior, and required responsive transitions.

| Screen | State and precondition | Content or feedback | Available action and recovery |
| --- | --- | --- | --- |

Include loading, empty, error, partial, and success where reachable. Include
additional AI or asynchronous states required by the approved product behavior.

## Component inventory

| Component | Existing source, composition, or custom need | Variants and states | Screens | Constraints |
| --- | --- | --- | --- | --- |

## Motion

| Moment and trigger | Purpose | Token or platform behavior | Interruption and input | Reduced-motion alternative |
| --- | --- | --- | --- | --- |

Identify interactions that remain immediate or stationary. A motion proposal does
not authorize a dependency or new behavior outside the agreed task.

## Accessibility and verification

| Screen, component, or theme pair | Criterion and source | Calculation or user-path check | Status | Revision and evidence |
| --- | --- | --- | --- | --- |

Cover relevant contrast pairs, names, focus, keyboard/non-gesture access, text
scaling, targets, reduced motion, and failure recovery. Use Not run, Pass, Fail,
or Blocked. Distinguish calculated token checks, prototype observations, and
checks of the actual implementation. Record unavailable tooling and coverage gaps.

## Handoff and changes

Identify the implementation units, acceptance checks, and blocking decisions.
After a build, link the tested revision and actual evidence. Record reasons and
approval for material design changes and preserve superseded decisions.
