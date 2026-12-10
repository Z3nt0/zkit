# Slop catalogue

Tells that make a UI look generated. Each rule names the tell and what to do
instead. IDs are stable; audit findings cite them, and a removed rule leaves a gap.
A visual, structural, or copy tell is acceptable when the project's design system
or the user asks for it. Accessibility rules (C3, C7, D6) and accurate data encoding
(D1, D7) have no such exception.

Map web-specific examples such as HTML, CSS, and hover to the target platform's
semantic controls, theme resources, and input methods. Do not force web primitives
or browser layouts into native mobile or desktop apps.

## Visual (V)

- **V1.** Purple, indigo, or blue-to-pink gradients as the default brand. Instead:
  derive color from the product and its existing palette, and use gradients only
  with a reason.
- **V2.** Gradient or glowing headline text. Instead: weight, size, and spacing
  carry emphasis.
- **V3.** Glassmorphism, blurred blobs, or noise textures as decoration. Instead:
  solid surfaces with clear borders or elevation from the system.
- **V4.** Emoji used as icons or bullets. Instead: the project's icon set, or no icon.
- **V5.** An icon beside every heading, card, or list item. Instead: icons only
  where they speed recognition.
- **V6.** The same large radius and soft shadow on every element. Instead: radius
  and elevation from the system, varied by role.
- **V7.** Everything centered. Instead: align to a grid; center only short,
  standalone content.
- **V8.** An all-caps eyebrow label above every section. Instead: plain headings,
  with labels only where they add information.
- **V9.** A fade-up or scale-in on every element. Instead: motion only to explain a
  change in state, and respect reduced-motion settings.
- **V10.** Dark mode as inverted colors with pure black and pure white. Instead:
  designed dark tokens with checked contrast.

## Structure (S)

- **S1.** A hero followed by three identical feature cards. Instead: a layout
  shaped by the content and what the user needs to do next.
- **S2.** Grids of identical cards for content that differs in importance.
  Instead: size and position follow importance.
- **S3.** Equal emphasis everywhere. Instead: one primary action and one focal
  point per view.
- **S4.** No consistent spacing or type scale, or many font sizes and weights.
  Instead: one scale from the system, applied everywhere.
- **S5.** Controls, settings, or sections nobody asked for. Instead: do not add
  them. In existing UI, report them as removal candidates.
- **S6.** Dummy content left in: lorem ipsum, fake logos, testimonials, or
  metrics. Instead: realistic content from the domain, labeled as sample data.
- **S7.** Missing loading, empty, error, or partial states. Instead: design each one.

## Code (C)

- **C1.** Raw hex or rgb values in components. Instead: design tokens or theme values.
- **C2.** One-off arbitrary values such as `mt-[13px]` or inline styles that bypass
  the system. Instead: the nearest scale value, or a new token added on purpose.
- **C3.** Div soup for buttons, links, lists, and forms. Instead: semantic elements.
- **C4.** A new component that duplicates an existing one. Instead: reuse or extend it.
- **C5.** Props, variants, or options with no current use. Instead: do not add
  them. Remove existing ones only when this change made them unused; report the
  rest as removal candidates.
- **C6.** Comments that narrate the markup. Instead: clear names and structure.
- **C7.** Interactive elements without labels, focus styles, or keyboard support.
  Instead: accessible names, visible focus, and full keyboard operation.

## Copy (K)

- **K1.** AI vocabulary: seamless, unlock, elevate, supercharge, effortless,
  empower, delve. Instead: the plain word for what the feature does.
- **K2.** Title Case Headings and exclamation marks. Instead: sentence case, no
  exclamation marks, and no end punctuation on headings, buttons, or labels.
- **K3.** Vague calls to action such as "Get started" or "Learn more" when the
  action is specific. Instead: name the action, such as "Create invoice".
- **K4.** Filler greetings and praise such as "Welcome back!" or "Great job!".
  Instead: the information the user came for.
- **K5.** Errors that say only that something went wrong. Instead: the cause and
  the next step.
- **K6.** Empty states that only say there is nothing here. Instead: why it is
  empty and the action that fills it.
- **K7.** Several names for one thing across the UI. Instead: one name, repeated.

## Dashboard (D)

- **D1.** A number with no unit, period, or comparison. Instead: show all three.
- **D2.** Vanity metrics that answer no question. Instead: remove them.
- **D3.** 3D charts, decorative gridlines, or heavy borders. Instead: remove the ink
  that carries no data.
- **D4.** A pie or donut with more than five slices. Instead: a sorted bar chart.
- **D5.** A rainbow palette or a new color per chart. Instead: one accent for focus,
  neutrals for context, and series colors kept consistent across charts.
- **D6.** Meaning carried by color alone. Instead: add a sign, arrow, or label.
- **D7.** Truncated bar axes that exaggerate differences. Instead: start bars at zero.
