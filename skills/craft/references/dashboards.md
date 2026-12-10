# Dashboard method

A dashboard answers questions. Every element answers one of them or comes out.

## Questions, then metrics

1. Name the users, the decisions they make with the dashboard, and how often they
   look. Write three to five questions it answers.
2. For each metric, define what it counts, its unit, its period, its comparison
   (prior period, target, or baseline), and how fresh the data is.

## Layout

- Put the answer to the main question first: a short row of key numbers, at most
  six, then the primary chart, then supporting breakdowns, then the detail table.
- Size and position follow importance. Align everything to one grid.
- Match density to the users: analysts want more on screen than occasional viewers.

## Choosing a chart

| The question | Use |
| --- | --- |
| How did it change over time? | Line chart. Area only for a cumulative total or a part of a whole. |
| How do categories compare? | Bar chart, sorted. Horizontal when labels are long. |
| What is the share of a whole? | Stacked bar, or a donut with five slices or fewer. |
| How is it distributed? | Histogram or box plot. |
| Are two measures related? | Scatter plot. |
| What is the number now? | Key number with its comparison and a sparkline. |
| What are the exact values? | Table. |

- Apply the dashboard rules D1 to D7 in the [slop catalogue](slop.md). Also avoid
  dual axes.
- Label up to four series directly instead of using a legend.
- Give every chart a title that states the question, formatted tooltips, and a
  text summary or table alternative.

## Libraries

Use the chart and table components the project already has installed. Anything
that adds a package needs approval, including a library's optional chart or table
component, such as shadcn charts, which add Recharts. When nothing is installed,
propose a library that fits the stack and ask before adding it.

## Tables

Right-align numbers with tabular figures. Keep the header visible while scrolling.
Support sorting, filtering, and pagination when the row count needs them.

## Data states

- Loading: skeletons that match the final layout.
- Empty: why there is no data and what fills it.
- Partial: label what is missing instead of plotting it as zero.
- Stale: show when the data last updated.
- Error: fail per widget, not the whole page.

## Filters and formatting

- Keep shareable filters and the time range in the URL for web, or the native app's
  existing navigation/state mechanism. Show the active range and timezone. Keep
  sensitive values, such as an email, a name, or a free-text search, out of shareable
  URLs and deep links. Do not introduce deep linking unless the project needs it.
- Format money from integer minor units with its currency, once, at render.
- Bucket days, weeks, and months on the server in the reporting timezone, usually
  the business's or the store's, return that timezone with the data, and show it.
- Convert point-in-time UTC timestamps to the viewer's timezone at render.
- Abbreviate large numbers consistently and show the exact value on hover and
  focus, a touch-accessible detail view, or the table alternative.
- Aggregate on the server. Do not send raw rows to draw a chart.
