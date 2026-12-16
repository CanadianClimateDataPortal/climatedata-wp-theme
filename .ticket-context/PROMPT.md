# Task: SVG checkbox icon for Highcharts legend items (climatedata.ca)

## Summary

Each legend item of a Highcharts line chart on climatedata.ca should show an SVG icon that looks like a checkbox: ticked when the series is visible, empty when it's hidden. This is an extra visual signal alongside the existing dimmed style for hidden series.

## Details

### Constraints

- SVG only (e.g. `rect` + `path`). No HTML `<input type="checkbox">`, no `foreignObject`.
- The icon must not overlap the series symbol (dashed line) or the label, and the legend layout must account for its space.
- It must survive Highcharts redraws and stay in sync with the series' visibility.
- Clicking the icon must toggle the series the same way clicking the label does, and exactly once.
- Keep it accessible: no duplicate or misleading semantics for screen readers, and keyboard users can still toggle series.

### Context

Legend item markup observed on the live page (hidden series; the visible one has no `highcharts-legend-item-hidden` class and darker colours):

```html
<g class="highcharts-legend-item highcharts-line-series highcharts-color-undefined highcharts-series-0 highcharts-legend-item-hidden" data-z-index="1" transform="translate(8,3)"><path fill="none" class="highcharts-graph" stroke-width="1.5" stroke-dasharray="4.5,1.5" d="M 0 13 L 16 13" stroke="#cccccc"></path><text x="21" y="17" text-anchor="start" data-z-index="2" style="color: rgb(204, 204, 204); cursor: pointer; font-size: 0.8em; text-decoration: none; fill: rgb(204, 204, 204);">Gridded Historical Data</text></g>
```

### Start by finding out (report before implementing)

1. Where this chart is configured and how its options are put together.
2. The Highcharts version actually bundled.
3. Whether the accessibility and exporting modules are loaded for this chart.
4. From the installed Highcharts source for that version: how legend items are built, laid out and re-rendered, and where the legend's click handling is attached.

### Leads from an earlier discussion (unverified; check against the bundled version)

- Legend options such as `symbolPadding` may be the way to reserve space for the icon.
- `chart.events.render` may be a suitable place to inject or update the icon.
- The legend's own click handling may already catch clicks on the icon, which would make a second handler toggle twice.
- If the accessibility module is loaded, it may already expose legend items as toggle controls, so the icon would only need to be hidden from assistive technology.

### Open questions for me

- Q1: Should the icon appear in exported chart images?
- Q2: If the accessibility module isn't loaded, should we load it or handle semantics ourselves?
