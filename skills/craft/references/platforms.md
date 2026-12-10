# Platform guidance

Read the section for the actual rendering target. Follow the project's framework,
component system, and platform conventions; framework names alone do not establish
whether the screen runs in a browser or a native shell. Keep shared design intent,
task-fit review, and accessibility standards across targets.

## Web

Use semantic HTML, accessible names, keyboard operation, visible focus, and the
existing CSS/theme tokens. Verify the actual page in a browser at mobile and
desktop widths, checking responsive layout and each affected state. A mobile-sized
browser viewport establishes responsive web behavior, not native app behavior.

## Native mobile

Use the project's native controls and accessibility semantics, including when the
framework is cross-platform. Check relevant safe areas, touch targets, text scaling,
screen-reader labels and order, keyboard avoidance, and platform back/navigation
behavior. Test orientations and device sizes the app supports and the change affects.

Render and exercise the app on an available device, simulator, or emulator. When
the harness provides designated device tools, use them according to its rules;
respect session ownership and allowed fallback paths. Do not bypass a tool failure
or restriction through another driver. If the target is unavailable, run permitted
code checks and identify rendering and interaction coverage as unverified.

## Desktop

Use the existing widget toolkit, theme resources, menus, dialogs, and navigation
patterns. Check focus order, keyboard shortcuts, pointer input, resizing, minimum
window sizes, text/display scaling, and accessibility semantics where affected.
Inspect and exercise the running app using permitted desktop automation or project
tooling. Browser access alone does not verify the desktop shell or native controls.

## Hybrid and multi-platform apps

Verify each target in scope in its actual runtime. Shared components do not prove
that host navigation, keyboard behavior, native integrations, or window controls
work everywhere. Report coverage by target rather than treating one screenshot as
proof for all platforms.

## Prototypes

Use the lightest existing stack that can answer the design question. A web sketch
may explore static hierarchy for a native app if clearly labeled conceptual. Use
the target runtime when deciding gestures, native navigation, keyboard behavior,
window interaction, or platform accessibility; do not claim those validated by a
browser sketch. Keep prototypes throwaway and changes to dependencies authorized.
