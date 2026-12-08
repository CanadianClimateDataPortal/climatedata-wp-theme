Source: an architecture review of 2026-12-01, kept as evidence in the CLIM-1508 workspace of a working folder outside this repo.
Snapshot date: 2026-12-04
Trimmed: the plan link, the method notes and the section on the removed instrumentation module cut.

# Getter and gate census

Code read on 2026-12-01 at commit `b2f81fc1` (`main` at `e8a525bd` plus the comments of PR 737; the
merged `main`, `46e540e0`, holds the same code). That commit is not in this branch's history, so line
numbers can differ here. Paths are relative to `apps/src/`.

## 1. Getter setup census

| Property (getter) | Files | Notes |
|---|---|---|
| var (`getId`) | 20 | mostly identity checks; `?? ''` in `location-modal-s2d:241`, `median-only-variable-values:45`, `raster-precalculated-climate-variable-values:54,256` |
| freq (`getFrequency`) | 13 | 7 variants: `?? ''` then `getDefaultFrequency(config, section)` in `map-container:144-147`, `interactive-regions-layer:86-92`, `raster-precalculated-…:71-74`; `?? getDefaultFrequency` in `frequencies-dropdown:23`; `lib/google-analytics.ts:171` hard-codes `'map'`; S2D `?? MONTHLY` in `location-modal-s2d:243`, `location-modal-s2d-forecast-summary:219`, `frequencies-dropdown-s2d:67` |
| ver (`getVersion`) | 12 | `?? ''`, `?? undefined`, bare |
| th (`getThreshold`) | 10 | `?? ''`, `?? undefined`, bare |
| dateRange (`getDateRange`) | 10 | 6 fallbacks: `["2040","2050"]` `median-only-variable-values:34-36`; `["2041","2070"]` `raster-precalculated-…:42-44`; `["2040","2070"]` `time-periods-control:27-28`; `'2040'` `time-periods-control-single:44`, `-for-sea-level:33`, `interactive-regions-layer:60`; `?? []` in Download |
| scen (`getScenario`) | 9 | `?? ''`; prop-or-getter copied in `median-only-…:51-53`, `raster-precalculated-…:78-80` |
| fcastDisp (`getForecastDisplay`) | 7 | `?? FORECAST` ×3, `?? null` `time-periods-control-s2d:107` |
| fcastType (`getForecastType`) | 6 | `?? UNUSUAL` `location-modal-s2d:246`, `location-modal-s2d-forecast-summary:126,320`; `?? EXPECTED` `forecast-type-dropdown-s2d:35` |
| cmpTo, unit, decimals | 5 each | decimals = `getUnitDecimalPlaces` `?? 0` everywhere |
| cmp | 3 | `!!(getScenarioCompare() && getScenarioCompareTo())` in `map-container:110` and `map:30` |
| avg | 1 | Download only |
| dataset | n/a | no getter; `state.map.dataset` |

- **Kind A** (guards a missing variable; the getter never returns null): `getId`, `getUnit`,
  `getUnitDecimalPlaces`, `getScenarioCompare`, S2D `getFrequency`, `getForecastType`,
  `getForecastDisplay`, `getDateRange`.
- **Kind B** (the getter can return null with a variable present): `getVersion`,
  `getThreshold`, `getScenario`, `getScenarioCompareTo`, base `getFrequency`.
- **The variable is null** on the Map until the first async load (`use-url-sync`), never
  between switches; on Download also after a reset.
- **Decimals:** `getMaxDecimals` is never configured (always 0); `getDecimalPlace` is the
  Download pick.
- **Tests:** only the scenario getters; `s2d/utils.test.ts:123` stubs `getDateRange` to null.

## 2. Condition checks

- Gates: `app-sidebar.tsx` (S2D vs projection, `hooks/use-s2d.ts`) and
  `sidebar-inner-projection.tsx:25-44`.
- th: gate `> 1` (`:27`) vs URL any truthy (`use-url-sync.ts:173`, `build-map-url-params.ts:50-53`);
  `getClass()==='ReturnPeriodClimateVariable'` ×5.
- scen: gate `getScenariosConfig()` (`:30-31`) vs options `getScenarios()`
  (`emission-scenarios-control.tsx:33-35`); S2D and ahccd override only `getScenarios()`.
- cmp/cmpTo: "≠ main scenario" ×3 (`emission-scenarios-control.tsx:58,83`, `lib/utils.ts:288`).
- freq: gate 4 types, no section (`:36-41`) vs `frequency-select.tsx:59-65` 6 types with
  `isFrequencyEnabled`; default resolved twice (`lib/utils.ts:157`, `frequency-select.tsx:74-96`).
- dateRange: `getId()==='sea_level'` (`:75`) vs the `SeaLevelClimateVariable` class;
  `'rcp85plus65-p50'` ×2; `class === 'S2DClimateVariable'` in the URL writer vs `instanceof`.
- fcast: `isForecast` ×4 (`app-sidebar.tsx:44-46`, `mask-low-skill-control-s2d.tsx:29-30`,
  `time-periods-control-s2d.tsx:79`, `map-legend.tsx:60-61`).
- Map-owned: region gate (`:34`) vs provider keep-rule (`climate-variable-provider.tsx:247-254`);
  colour checks repeated (`map-colors-dropdown.tsx:28,44`; `colourSchemeOfferedBy` vs
  `colour-scheme-dropdown.tsx:87-91`); `hasDelta` checked twice.
- Already one symbol: `lib/utils.ts:144-345` (`isFrequencyEnabled`, `isFrequencyOffered`,
  `*OfferedBy`), tested in `lib/utils.test.ts`; used only by the provider and URL sync.
- Download copies (listed only): `step-variable-options.tsx`, `ui/version-download-fields.tsx`,
  `ui/threshold-select.tsx`, `step-additional-details.tsx`, `build-reset-payload-for-steps-after.ts`.

## 4. Stores

- `climateVariable` slice (both apps): one object mixing static config, data selections,
  Map-owned values (`interactiveRegion`, `dataValue`, `colourScheme`, `colourType`) and
  Download-only values.
- `map` slice: Map-owned values, plus `dataset`, `timePeriodEnd` (a copy of `dateRange`),
  `variableList`, and seven leftovers (`variable`, `decade`, `thresholdValue`,
  `interactiveRegion`, `frequency`, `mapColor`, `pane`).
- `download` slice: Download only, with its own `dataset`.
- `selectMapUrlSearch` (`features/url-sync/url-sync-slice.ts:49-77`) combines
  `climateVariable.data`, `map.dataset` and the Map-owned fields.
- `SectionContext` (`'map' | 'download'`) tells the apps apart in shared code.
- No test covers a sidebar gate, the provider's switch logic, or `use-url-sync`.
