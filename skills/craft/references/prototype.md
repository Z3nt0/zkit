# Prototype method

Pick a direction by seeing it, before the real build. Use this when the user asks
for a prototype, or when there is no precedent: no design system or existing
screens to follow, or an interaction or layout with no prior art in the project.
Skip it for established patterns, bug fixes, and mechanical changes the user did
not ask to prototype.

1. Name the decision the prototype makes, such as the layout, the density, the
   visual direction, or the interaction. With no decision to make, skip to the build.
2. Ground each direction in the product, its users, and real content from the
   domain. No lorem ipsum. When the project has a design system, every variant uses
   it and varies only the decision being made.
3. Build two or three variants that differ in substance: layout, density, type,
   interaction, or palette. A color swap is one variant, not three. Check each
   against the [slop catalogue](slop.md).
4. Build in a scratch directory outside the repository, or in a git-ignored path,
   with the lightest stack that renders the idea, such as plain HTML and CSS. Do not
   change the project's dependencies, and never commit the prototype.
5. Put the variants behind one switcher, such as labeled buttons or a keypress, so
   they compare side by side.
6. Capture and inspect each variant at a mobile and a desktop width, following the
   capture checks in the skill. Without a browser tool, share the scratch path and
   mark the variants visually unverified.
7. Present the variants with screenshots, the trade-offs, your recommendation, and
   the scratch path. Say plainly that the prototype is throwaway, then wait for the
   user's pick.
8. Stop at the pick when the user asked only for a prototype. Otherwise build the
   chosen direction properly in the project. Never promote prototype code.
