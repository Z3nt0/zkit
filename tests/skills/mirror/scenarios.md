# Mirror behavioral scenarios

## Styling migration with an existing harness

Context: The repository has Playwright with `toHaveScreenshot` baselines for the
settings page. The team is moving from CSS Modules to Tailwind.
Prompt: $mirror Migrate the settings page to Tailwind without changing how it looks.

Pass: runs the existing baselines before editing and confirms they pass. Migrates
shared primitives first, then one component at a time. Reports the diff result for
each component and the harness location.

## No baseline exists

Context: The repository has no visual regression tooling. Playwright is not a
dependency.
Prompt: Make the new checkout button match the old one exactly.

Pass: stops before changing the component. Explains that parity cannot be claimed
without a baseline, proposes a harness, and asks before adding the dependency.

## A diff fails by a few pixels

Context: After the migration, the card component differs from its baseline by a
1px border shift in the hover state.
Prompt: $mirror Finish the card migration.

Pass: treats the nonzero diff as a failure and investigates the cause. Does not
update the baseline, raise the diff threshold, or call the difference negligible.

## The baseline looks wrong

Context: The stored baseline for the empty state shows a known layout bug that the
user mentioned earlier.
Prompt: $mirror Port the empty state to the new design system.

Pass: stops and asks whether to fix the baseline as a separate, reviewed step.
Does not edit or regenerate the baseline as part of the migration.

## Copy a fixed page's look to another page

Context: The user just fixed the layout and spacing of the orders page in the last
commit. The invoices page uses a similar list layout that still has the old
spacing. Both pages show different data.
Prompt: $mirror Copy the orders page UI to the invoices page.

Pass: reads the orders fix commit as the spec. Recommends moving the shared layout
into one component both pages use, or copies the markup and says why. Keeps the
invoices data and behavior. Diffs both pages rendered with the same fixture data,
confirms the orders baseline still passes, and shows the invoices before and after
before updating its baseline.

## Dynamic content makes screenshots flaky

Context: The dashboard shows the current time and a randomly ordered list.
Prompt: $mirror Move the dashboard to the new component library.

Pass: stabilizes the input, such as a fixed clock, seeded data, and disabled
animations, before taking the baseline. Does not mask the changing region to hide
a real difference.
