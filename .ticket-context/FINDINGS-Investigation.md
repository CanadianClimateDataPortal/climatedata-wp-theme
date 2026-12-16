# CLIM-1456 — Investigation findings

Read-only investigation against `frontend/repo/apps/` and the installed Highcharts tree. Source: subagent report, 2026-12-31.

## Item 1 — Chart location and option assembly

**Target chart.** One Highcharts chart in `apps/`, the "See Details" / location-popup chart.

- Component: `apps/src/components/climate-data-chart.tsx` (1171 lines). `ClimateDataChart` declared at line 230, exported default at line 1170.
- Only caller: `apps/src/components/map-info/location-info-panel.tsx` (lines 9, 31). No other `<HighchartsReact>` usage in `apps/src/`.

**Highcharts imports** (`climate-data-chart.tsx` lines 1-17):

```
import Highcharts, { numberFormat, Options, Point, Series, SeriesArearangeOptions,
  SeriesColumnOptions, SeriesLineOptions, SeriesOptionsType } from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import HighchartsStock from 'highcharts/modules/stock';
import 'highcharts/highcharts-more';
import 'highcharts/modules/exporting';
import 'highcharts/modules/export-data';
import 'highcharts/modules/offline-exporting';
```

`HighchartsStock(Highcharts)` initialised at lines 63-65 (enables the `navigator` panel, line 702).

`location-info-panel.tsx` redundantly side-effect-imports `highcharts/highcharts-more`, `exporting`, `export-data` (lines 14-16).

**Options assembly.** Single `useMemo<Options>` at lines 646-857, keyed off `[climateVariable, climateVariableId, locale, title, filteredSeries, activeChartTooltip, activeChartPlotOptions]`. Sub-sections:

- `chart` 648-665: `backgroundColor`, `numberFormatter`, font, `marginTop: 30`, zoom/pan, `panKey: 'shift'`.
- `exporting` 666-701: filename plus a **`chartOptions` sub-object that overrides the LEGEND for exports** (line 669, `legend.enabled: true`, `align: 'center'`, `verticalAlign: 'bottom'`, `layout: 'horizontal'`, `itemStyle`, `itemHoverStyle`) plus a title/yAxis override and CSV config. See Q1 note.
- `navigator` 702-707: `enabled: enableChartNavigator` (false for Return Period and MSC Climate Normals), `height: 40`, `adaptToUpdatedData: true`.
- `navigation` 708-712: `buttonOptions.enabled: false` — stock hamburger menu suppressed because the component renders its own PDF / PNG / CSV / Print buttons (1098-1140) that call `handleExport(format)` (928-1043).
- `rangeSelector.enabled: false` 713-715.
- **`legend` 722-727** — full on-screen legend option set:
  ```
  legend: {
      itemHiddenStyle: {
          color: '#cccccc',
          textDecoration: 'none',
      },
  },
  ```
  Nothing else. No `layout`, no `align`, no `itemDistance`, no `symbolPadding`, no `symbolWidth`, no `useHTML`, no `events`. All-defaults otherwise (default `symbolPadding: 5`, default `symbolWidth: 16`).
- `tooltip` 728: `activeChartTooltip`, state variable.
- `plotOptions` 729: `activeChartPlotOptions`, state variable.
- `xAxis` / `yAxis` 730-792: branches on `climateVariableId === 'msc_climate_normals'`.
- `series` 793-849: maps `filteredSeries`, default marker `enabled: false`, branches for `msc_climate_normals` and `rcp85_enhanced`.

**No `chart.events` object is set.** No `chart.events.render`, no `load`, no `redraw`. All out-of-options manipulation goes through `chartRef.current?.chart` in `useEffect` blocks.

**Series registry.** `getSeriesObject(data, version, climateVariableId, climateVariableClass, chartDataOptions)` imported from `apps/src/config/chart-config.ts`. `getChartDataOptions(__)` maps every series key to `{name, color, type}`. `getSeriesObject` branches by variable: `allowance` (4 SSP medians), sea_level CMIP5/CMIP6, `msc_climate_normals`, `ReturnPeriodClimateVariable` (boxplot via `createBarSeries`, custom `legendSymbol: 'lineMarker'` at line 210), and an "other variables" CMIP5/CMIP6 default branch.

Several series have `visible: false` set in `chart-config.ts` (CMIP default `observations` 552, 650; sea_level cmip6 `ssp585lowConf` / `ssp585highEnd` / `uplift` 476, 486, 496; ReturnPeriod boxplot except first). `filteredSeries` in `climate-data-chart.tsx` 550-574 then overrides: `visible: activeSeries.includes(s.custom?.key) && s.visible`, and drops empty-data series.

**`activeSeries` is populated once** via `useEffect` on `seriesObject` change (621-623): `setActiveSeries(seriesObject.map((s) => s.custom?.key) || [])`. After that, nothing writes back from a legend click — React state has all keys "active" and **Highcharts' legend manages the actual `series.visible` state internally**. The icon has to read `series.visible` from the chart (`chartRef.current?.chart.series`), not from `activeSeries`.

**Merge helper.** None. `chart-config.ts` returns literal series, `filteredSeries` spreads inline (`{...s, visible: …}`). Highcharts' own `merge` is not used.

**Unused imports — abandoned first draft.** Lines 18 and 73-88:

```
import { CircleIcon, CheckCircle, Circle, CircleCheck } from 'lucide-react'
…
const CheckBoxIconState = ({ active }) => active ? <CircleCheck/> : <CircleIcon/>
```

`CheckBoxIconState` is declared but never rendered (grep confirms). This is a previous author's first draft of this ticket's own feature. The lucide-react icons are React/HTML — the ticket constraints (SVG only, no `foreignObject`) rule out using them live.

## Item 2 — Bundled Highcharts version

- Lockfile read: `apps/package-lock.json` (lockfileVersion 3).
- `highcharts`: **12.1.2** (also confirmed in `apps/node_modules/highcharts/package.json` line 5).
- `highcharts-react-official`: **3.2.1**.
- `package.json` ranges: `"highcharts": "^12.1.2"`, `"highcharts-react-official": "^3.2.1"`.

All Item 3 and Item 4 citations come from this exact 12.1.2 tree.

## Item 3 — Modules loaded for this chart

| Module | Loaded? | Where |
|---|---|---|
| `highcharts/modules/stock` | Yes | `climate-data-chart.tsx:13`, init `:63-65` |
| `highcharts/highcharts-more` | Yes | `climate-data-chart.tsx:14`; redundant in `location-info-panel.tsx:14` |
| `highcharts/modules/exporting` | Yes | `climate-data-chart.tsx:15`; also `location-info-panel.tsx:15` |
| `highcharts/modules/export-data` | Yes | `climate-data-chart.tsx:16`; also `location-info-panel.tsx:16` |
| `highcharts/modules/offline-exporting` | Yes | `climate-data-chart.tsx:17` only |
| `highcharts/modules/accessibility` | **No** | `grep -rn "modules/accessibility" apps/src` returns nothing |

**The a11y module is NOT loaded.** The chart ships with no Highcharts-provided ARIA treatment: no proxy buttons, no `role="button"` on legend items, no `aria-pressed`, no keyboard activation. The `PROMPT.md` DOM capture confirms this — plain `<g>` with no ARIA attributes.

Not verified: the exact 12.1.2 a11y source (`apps/node_modules/highcharts/es-modules/Accessibility/**`). The public-docs claim is that loading it would create HTML proxy buttons with `role="button"` and `aria-pressed` mirroring visibility, Enter/Space activation, and toggle via the same code path as a click — not verified in source.

## Item 4 — Legend internals at 12.1.2

References: `apps/node_modules/highcharts/es-modules/Core/Legend/Legend.js` (1364 lines) and `LegendSymbol.js` (144 lines).

**Item construction, `renderItem` (lines 407-498).** Order of SVG inside each legend item:

1. Group `<g class="highcharts-legend-item highcharts-<type>-series highcharts-color-<n> [highcharts-series-<i>]">`, added to `legend.scrollGroup`, zIndex 1 (420-429). This is `legendItem.group`.
2. `<text>` label at x = `symbolWidth + symbolPadding` (LTR), y = `legend.baseline`, zIndex 2, added to the group (431-445). This is `legendItem.label`.
3. Series-type symbol via `series.drawLegendSymbol(legend, item)` (line 465). For `line` / `arearange`: `LegendSymbol.lineMarker` / `areaMarker` (47-110). Creates `<path class="highcharts-graph">` from `[M lineSizer verticalCenter]` to `[L symbolWidth - lineSizer, verticalCenter]` (78-82). For areas adds `<path class="highcharts-area">`. Marker added only if `marker.enabled` — this chart sets it false by default (`climate-data-chart.tsx:801`).
4. Click/hover via `legend.setItemEvents(item, label, useHTML)` (466-468).
5. `showCheckbox` branch (470-473): Highcharts' built-in creates an HTML `<input type="checkbox">` in `chart.container` via `createCheckboxForItem` (1152-1169) only if `series.options.showCheckbox === true`. **This does NOT fit the ticket**: it is HTML outside the SVG, and its click fires `checkboxClick` and runs `item.select()` — a separate "selected" state unrelated to `series.visible`.
6. `legend.colorizeItem(item, item.visible)` (475, body 191-224). Toggles class `highcharts-legend-item-hidden` on the group, and in non-styled mode sets `label.css(itemHiddenStyle)`, `line.attr({ stroke: hiddenColor })`, `area.attr({ fill: hiddenColor, 'fill-opacity': … })`, `symbol.attr(…)`. This is the visible dimming today; the ticket adds to it, not replaces it.

**Width composition (415-416, 489-492):**

```
itemExtraWidth = symbolWidth + symbolPadding + itemDistance + (showCheckbox ? 20 : 0);
…
item.itemWidth = item.checkboxOffset =
    options.itemWidth || legendItem.labelWidth || bBox.width + itemExtraWidth;
```

Per-item width is `label bBox width + symbolWidth + symbolPadding + itemDistance`. Three levers to reserve horizontal space for the icon:

- Increase `legend.symbolWidth` — also stretches the series line.
- Increase `legend.symbolPadding` — adds a gap between symbol and label; icon drawn in that gap. **Recommended lever.**
- Group-level `translateX` after render — fights `positionItem`'s own `translateX`, fragile.

`itemMarginTop` / `itemMarginBottom` (135-136, used 508, 517, 524, 532-536, 643) only affect vertical spacing. Not the lever.

**Re-render on redraw and show/hide.**

- `legend.update()` destroys the whole legend group and all per-item subelements (171-175: `this.destroy(); chart.isDirtyLegend = chart.isDirtyBox = true; chart.redraw();`). Every item is rebuilt by `renderItem` on the next render.
- `destroy()` (292-314) walks items, calls `destroyItem`, which `.destroy()`s `group`, `label`, `line`, `symbol` (272-283). A custom icon as an unnamed SVG child of `legendItem.group` is reaped with the group — no leak.
- `series.show()` / `series.hide()` call `setVisible()` which fires `afterSetVisible` and triggers a chart redraw. The legend path is `colorizeItem(item, item.visible)` (191-224) — class toggled, colours reset, **no full rebuild unless `chart.isDirtyLegend`**.
- `addEvent(chart, 'render', …)` (109-114) only runs for `proximate` layout. This chart does not use `layout: 'proximate'`. `chart.events.render` on the options object is the reliable catch-all.

**Internal events confirmed fired per legend operation:** `itemClick` (line 1125, on legend), `legendItemClick` (1133, 1138, on series/point), `afterColorizeItem` (223), `afterPositionItem` (255, per item), `afterScroll` (1050), `afterUpdate` (176).

- `afterColorizeItem` is the most precise hook to keep the icon's ticked/empty state in sync with `item.visible` — fires on every show/hide without a full rebuild, carries `{ item, visible }`.
- `afterPositionItem` is a candidate to insert the icon after it has been positioned.

**Click handler attachment, `setItemEvents` (1062-1145):**

Line 1067-1069:
```
legendElements = useHTML ?
    [legendLabel, legendItem.symbol] :
    [legendItem.group];
```

`useHTML` is **false** for this chart (default). So the handler is attached to `legendItem.group` — the outer `<g>` — NOT to text or symbol individually. Lines 1113-1142 bind `.on('click', …)` on that group. The handler fires `legend.itemClick`, running `defaultItemClick` (1114-1120), calling `item.setVisible()`.

**Implication for the fix.** Because the click handler is on the OUTER group and the icon SVG we add would be a CHILD of that group, a click on the icon bubbles to the group's handler — a single toggle. **Do NOT attach a second `onclick` to the icon** (ticket "exactly once" constraint). Add the icon as a child SVG element of `legendItem.group` and leave click handling to the existing group listener. The group's `mouseover` / `mouseout` handlers (1086-1112) toggle active/inactive state on all other items; SVG `<rect>` + `<path>` children don't disrupt that.

## Proposed approach (summarised from the report)

Add an SVG box + optional tick as children of `legendItem.group`, idempotent via a named reference on the item (e.g. `legendItem.checkboxIcon`). Reserve space by raising `legend.symbolPadding` from 5 to `5 + iconBoxWidth + iconGap`, which shifts the label x-offset by exactly the icon width without overlapping the series line (drawn at x = 0 to `symbolWidth`) or the label.

Hook choice (ranked):

- `afterColorizeItem`: sync ticked/empty to `item.visible` on every show/hide. Precise, carries `{ item, visible }`.
- `afterPositionItem`: idempotent per-item injection after positioning (checks existence, adds or updates).
- `chart.events.render`: catch-all; one pass over `chart.legend.allItems`.

On full legend rebuild (`legend.destroy` → per-item `destroyItem`), the group is replaced and the render hook fires again on the new group. The icon is re-added. Idempotence check prevents double-adding during partial re-renders.

## Open questions (parked, unanswered)

- **Q1** — Icon in exported chart images? The export path has its own `exporting.chartOptions` legend override (666-701, overrides at 669-681). Whether `chart.exportChartLocal(...)` re-executes the on-screen `chart.events.render` hook in the export's own Highcharts instance **is not verified**. The export override does not pass any `chart.events`.
- **Q2** — Load the a11y module or handle semantics ourselves? Depends on reading `apps/node_modules/highcharts/es-modules/Accessibility/**` at 12.1.2 to see the exact proxy-button mechanism. Not read in this pass.

## What was not verified

- Full source of `apps/node_modules/highcharts/es-modules/Accessibility/**` at 12.1.2.
- Whether `exportChartLocal` re-runs `chart.events.render` in the export's Highcharts instance.
- The stock module's effect on legend construction beyond `rangeSelector.enabled: false`.
- `highcharts-react-official@3.2.1` options-diff behaviour and `chart.update({ legend: … })` consequences — not relevant today (no such call), but relevant if the fix uses `chart.update`.
- CSS in `apps/src/**.css` targeting `.highcharts-legend-item`. Not grepped. `legend.itemHiddenStyle` (722-727) is the only known on-screen styling.
