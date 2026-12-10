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
   When exploring a new interaction, consider an alternative to the existing
   workflow if it can improve the user's task, such as manipulating a schedule
   directly instead of repeating a form. Explain the benefit and trade-off; novelty
   alone is not a benefit. Preserve accessibility, permissions, data contracts,
   the existing design system, and the requested feature scope.
4. Build in a scratch directory outside the repository, or in a git-ignored path,
   with the lightest existing stack that answers the design question. Follow the
   [platform guidance](platforms.md): HTML/CSS may suit web or conceptual sketches,
   but native interaction decisions need the target runtime. Do not change the
   project's dependencies, and never commit the prototype.
5. Put the variants behind one switcher, such as labeled buttons or a keypress, so
   they compare side by side.
6. Capture and inspect each variant in the relevant runtime and sizes, following
   the skill's capture and platform checks. Without suitable target tooling,
   share the scratch path and mark the affected visuals/interactions unverified.
7. Present the variants with screenshots, the trade-offs, your recommendation, and
   the scratch path. Say plainly that the prototype is throwaway, then wait for the
   user's pick.
8. Stop at the pick when the user asked only for a prototype. Otherwise build the
   chosen direction properly in the project. Never promote prototype code.
