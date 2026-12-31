# OPEN-ITEMS — CLIM-1456

Target: zero. Each item carries a state and a `Blocks:` line.

## Q-1: should the icon appear in exported chart images (PDF / PNG / print)?

- **State**: open
- **Blocks**: nothing in Atom1. The ticket scope is on-screen legibility. If the answer later is "yes", a follow-up commit adds the same `events.render` hook to `exporting.chartOptions`.
- **Context**: `climate-data-chart.tsx:666-701` defines `exporting.chartOptions` with its own `legend` override. Whether `chart.exportChartLocal(…)` re-fires the on-screen `chart.events.render` hook in the export's own Highcharts instance is not verified. The export override currently passes no `chart.events`.
- **Decision needed from Renoir.**

## Q-2: load the Highcharts a11y module, or handle semantics ourselves?

- **State**: parked — Renoir, 2026-12-31: minimal changes for now, do not load the module in this ticket.
- **Blocks**: nothing in Atom1. The icon is a visual-only aid; the existing group-level click handler still toggles on keyboard activation only through the browser's default handling of an SVG `<g>` (which is none for screen readers).
- **Known limitation recorded as L-1 below.**

## L-1: no screen-reader affordance on legend items (status quo, unchanged by Atom1)

- **State**: accepted for this ticket.
- **Blocks**: nothing.
- **Context**: `highcharts/modules/accessibility` is not imported anywhere in `apps/src/` (verified by `grep`). The live legend is a plain `<g>` with no ARIA attributes. Atom1 does not make this worse and does not fix it. A future ticket can address it (loading the module OR adding `role` / `aria-pressed` by hand).
