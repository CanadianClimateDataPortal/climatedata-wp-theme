Source: the vault note on data selection field mappings, modified 2026-11-14.
Snapshot date: 2026-12-04
Trimmed: write-rule cells corrected to the code of 2026-12-04 (simple fields compared with the static config; opacities only when picked).

# Data selection fields: mappings

## Summary

This note is a lookup table with one row for each URL parameter of the Map, that is, each key of `URL_PARAMS` (`apps/src/lib/url-params/param-names.ts`). A row says where the value lives (the climate variable config, read through a getter of `ClimateVariableBase` in `apps/src/lib/climate-variable-base.ts`, or the `map` slice, which has no getter), which setter changes it, which sidebar component shows it, and the URL rule. In that rule, R means that the load reads the key from the URL, and W means that `buildMapUrlParams` (`apps/src/lib/url-params/build-map-url-params.ts`) writes it. The last column, FL, is only a row number of an earlier field inventory (not copied). The note stops at the names. When a field renders, hides or disables, and where its options come from, DATA-SELECTION-FIELDS.md (in 3-fields) holds that. "Which data" groups the fields that change which data the Map shows. "How to see" groups the fields that change how the person sees it. The group of `region`, `dataVal`, `avg`, `fcastDisp` and `maskLowSkill` is a judgment, not a fact of the code.

## Details

### Which data

| URL | Constant | Value lives in | Setter | Sidebar | URL rule | FL |
|---|---|---|---|---|---|---|
| `var` | `VARIABLE_ID` | `id`, `getId()` | `selectClimateVariable` | `VariablesMenuItem`, `VariablesPanel` | R (no match drops every other climate-variable parameter), W when the id is set | FL-01 |
| `dataset` | `DATASET` | `map.dataset` (URL holds `term_id`), no getter | dispatch `setDataset`, or `selectClimateVariable(variable, dataset)` | `DatasetsMenuItem`, `DatasetsPanel` | R, W | FL-02 |
| `ver` | `VERSION` | `version`, `getVersion()` | `setVersion` | `VersionsDropdown` | R, W when stored and different from the static config value | FL-03 |
| `th` | `THRESHOLD` | `threshold`, `getThreshold()` | `setThreshold` | `ThresholdValuesDropdown` | R, W only when the variable config has `thresholds` or `threshold` | FL-04 |
| `scen` | `SCENARIO` | `scenario`, `getScenario()` | `setScenario` (`setVersion` also writes it) | `EmissionScenariosControl` | R, W whenever set | FL-05 |
| `cmp` | `DO_COMPARE` | `scenarioCompare`, `getScenarioCompare()` | `setScenarioCompare` | checkbox in `EmissionScenariosControl` | R, W only when true | FL-06 |
| `cmpTo` | `COMPARE_TO` | `scenarioCompareTo`, `getScenarioCompareTo()` | `setScenarioCompareTo` | second select in `EmissionScenariosControl` | R only with `cmp=1`, W only with `cmp` true and a value set | FL-07 |
| `region` | `INTERACTIVE_REGION` | `interactiveRegion`, `getInteractiveRegion()` | `setInteractiveRegion` | `InteractiveRegionsMenuItem` | R, W when stored and different from the static config value | FL-08 |
| `freq` | `FREQUENCY` | `frequency`, `getFrequency()` | `setFrequency` | `FrequenciesDropdown`, `FrequenciesDropdownS2D` | R, W when stored and different from the static config value | FL-09 |
| `dateRange` | `DATE_RANGE` | `dateRange`, `getDateRange()`, and `map.timePeriodEnd` | `setDateRange`, dispatch `setTimePeriodEnd` | `TimePeriodsControl`, `TimePeriodsControlSingle`, `TimePeriodsControlForSeaLevel`, `TimePeriodsControlS2D` | R, W when set (omitted only when it equals the config range, which only `allowance` has; for S2D only once picked) | FL-10 |
| `period` | `PERIOD` | none of its own: becomes `dateRange` and `timePeriodEnd` | none | none | R only, when `dateRange` is absent and the variable config entry has `dateRangeConfig`. Ignored for every other variable. | FL-11 |
| `fcastType` | `FORECAST_TYPE` | `forecastType`, `getForecastType()` | `setForecastType` | `ForecastTypeDropdownS2D` | R with a check, W when stored and different from the static config value | FL-12 |
| `fcastDisp` | `FORECAST_DISPLAY` | `forecastDisplay`, `getForecastDisplay()` | `setForecastDisplay` | `ForecastDisplayDropdownS2D` | R with a check, W when stored and different from the static config value | FL-13 |
| `dataVal` | `DATA_VALUE` | `dataValue`, `getDataValue()` | `setDataValue` | `DataValuesControl` | R, W when stored and different from the static config value | FL-14 |
| `avg` | `AVERAGING_TYPE` | `averagingType`, `getAveragingType()` | `setAveragingType` (called by a Download step only) | none on the Map | R, W when stored and different from the static config value | FL-15 |

### How to see

| URL | Constant | Value lives in | Setter | Sidebar | URL rule | FL |
|---|---|---|---|---|---|---|
| `clr` | `COLOUR_SCHEME` | `colourScheme`, `getColourScheme()` | `setColourScheme` | `MapColorsDropdown` (renders `ColourSchemeDropdown`) | R, W when stored and different from the static config value | FL-16 |
| `clrType` | `COLOUR_TYPE` | `colourType`, `getColourType()` | `setColourType` | `MapColorsDropdown` | R, W when stored and different from the static config value | FL-17 |
| `dataOpacity` | `DATA_OPACITY` | `map.opacity.mapData` (0 to 1, URL 0 to 100) | dispatch `setOpacity` with `mapData` | `LayerOpacities` | R (below `MAP_OPACITY_MIN` is ignored), W only when picked (`opacityPicked.mapData`) | FL-18 |
| `labelOpacity` | `LABEL_OPACITY` | `map.opacity.labels` | dispatch `setOpacity` with `labels` | `LayerOpacities` | R (0 to 100), W only when picked (`opacityPicked.labels`) | FL-19 |
| `lat` | `LATITUDE` | `map.mapCoordinates.lat` | dispatch `setMapCoordinates` (`MapEvents`) | none (the Leaflet map) | R only with `lng` and `zoom`, W | FL-20 |
| `lng` | `LONGITUDE` | `map.mapCoordinates.lng` | as `lat` | none | as `lat` | FL-21 |
| `zoom` | `ZOOM_LEVEL` | `map.mapCoordinates.zoom` | as `lat` | none | as `lat` | FL-22 |
| `maskLowSkill` | `LOW_SKILL_MASKED` | `map.isLowSkillVisible` (opposite sense) | dispatch `setLowSkillVisibility` | `MaskLowSkillControlS2D` | R, W only `0` when hidden | FL-23 |
