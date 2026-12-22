Source: new, written 2026-12-07 from a reading of the code on this branch.
Snapshot date: 2026-12-07
Trimmed: nothing (live document).

# CLIM-1508: the state of every field, read from the code

This is a live document. It lists every field that Path A covers, as PATH-A.md AD-8 (in 2-design)
defines it. For each field it says where the code decides five things today. They are whether the
control shows, whether it is disabled, the fallback value, where the pick is stored, and what the field
depends on.

PATH-A.md AD-7 splits each field into two parts. The selection holds only what the person picked. The
field state holds whether the control is hidden, visible and disabled, or visible and enabled, plus the
fallback value. In this file, VISIBLE, DISABLED and FALLBACK describe the field state. PICKED describes
the selection.

It was checked against the code at the commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick
when the new variable does not keep it" (HEAD when this was written). The code wins over this
file. Nothing was run, in a browser or in tests. Every runtime behaviour below comes from reading the
code. "Unverified" marks what was not confirmed.

Paths are relative to `frontend/repo/apps/src/`. Words used below:

- `data` means the climate variable slice, `state.climateVariable.data` (`store/climate-variable-slice.ts`).
  The class getters of `lib/climate-variable-base.ts` read it. A getter belongs to that file unless a
  subclass is named.
- The setters (`setVersion`, `setThreshold`, and so on) are in `context/climate-variable-provider.tsx`.
  Each one dispatches `updateClimateVariable`, a shallow merge into `data`.
- `map` means the map slice, `state.map` (`features/map/map-slice.ts`).
- The selection slice is `whatIsCurrentlySelectedByUser` (`features/what-is-currently-selected-by-user.ts`).
  At this commit it writes only `global.ver` and `global.dataset`. Every other entry keeps its initial
  value: `''` for `global.var`, `null` for the rest.

## Summary

"Group now" names the type in `lib/clim1508/climate-variable-map.ts` that lists the field:
`UserInterfaceVisibleGlobal` (Global) or `UserInterfaceVisibleMap` (Map). "Target group" is where the
field goes at the end of the ticket (PATH-A.md AD-8 and AD-10).

| Field (URL key) | Group now | Target group | Control | Visible when | Disabled when | Pick lives in | Fallback lives in |
|---|---|---|---|---|---|---|---|
| variable (`var`) | Global | Global | `VariablesPanel`, `VariableRadioCards` | always (the list needs a dataset) | never | `data.id` | the bootstrap: first variable of the dataset |
| dataset (`dataset`) | Global | Global | `DatasetsPanel` | always | never | `map.dataset`, copied to `global.dataset` | the bootstrap: first dataset |
| version (`ver`) | Global | Global | `VersionsDropdown` | the variable has versions | never | `global.ver` and `data.version` | `getVersion()` |
| threshold (`th`) | Global | Global | `ThresholdValuesDropdown` | more than one threshold | never | `data.threshold` | `getThreshold()` |
| scenario (`scen`) | Global | Global | `EmissionScenariosControl` | `getScenariosConfig()` not empty | never | `data.scenario` | `getScenario()` for the map, the URL for the control |
| compare (`cmp`) | Global | Global | `EmissionScenariosControl`, checkbox | with `scen` | never | `data.scenarioCompare` | `getScenarioCompare()`, `false` |
| compare to (`cmpTo`) | Global | Global | `EmissionScenariosControl`, second dropdown | `cmp` checked | never | `data.scenarioCompareTo` | none, the placeholder shows |
| frequency, projection (`freq`) | Global | Global | `FrequenciesDropdown`, `FrequencySelect` | config not empty and not all `none` | never | `data.frequency` | `getDefaultFrequency` in the component, then the `FrequencySelect` effect |
| frequency, S2D (`freq`) | Global | Global | `FrequenciesDropdownS2D` | always in the S2D sidebar | never | `data.frequency` | S2D `getFrequency()`, seasonal |
| time period, projection (`dateRange`) | Global | Global | `TimePeriodsControl`, `TimePeriodsControlSingle`, `TimePeriodsControlForSeaLevel` | `getDateRangeConfig()` not `null` | sea level, under the enhanced scenario | `data.dateRange`, copied to `map.timePeriodEnd` | `getDateRange()` |
| time period, S2D (`dateRange`) | Global | Global | `TimePeriodsControlS2D` | not under decadal climatology | while the release date loads | `data.dateRange` and `data.dateRangePicked` | the first period |
| forecast type (`fcastType`) | Global | Global | `ForecastTypeDropdownS2D` | S2D sidebar | never | `data.forecastType` | `getForecastType()`, expected |
| forecast display (`fcastDisp`) | Global | Global | `ForecastDisplayDropdownS2D` | S2D sidebar | never | `data.forecastDisplay` | `getForecastDisplay()`, forecast |
| region (`region`) | Map | Map (SQ-2 open) | `InteractiveRegionSelect` | interactive mode is `region` (projection sidebar) | never | `data.interactiveRegion` | `getInteractiveRegion()` |
| latitude, longitude, zoom (`lat`, `lng`, `zoom`) | Map | Map | none, the map itself (pan and zoom) | the map | never | `map.mapCoordinates` | `map.mapCoordinates` initial state |
| averaging (`avg`) | none | Map | none in the Map | no Map control | no Map control | `data.averagingType` | `getAveragingType()` |
| data values (`dataVal`) | none | Map | `DataValuesControl` | `hasDelta()` | `!hasDelta()`, which cannot happen while shown | `data.dataValue` | the component, `'absolute'` |
| colour scheme (`clr`) | none | Map | `MapColorsDropdown`, `ColourSchemeDropdown` | `getColourOptionsStatus()` | never | `data.colourScheme` | the component, `'default'` |
| colour type (`clrType`) | none | Map | `MapColorsDropdown`, radio group | a scheme is set and is not `'default'` | never | `data.colourType` | `getColourType()`, continuous |
| low-skill mask (`maskLowSkill`) | none | Map | `MaskLowSkillControlS2D` | S2D sidebar | forecast display is not forecast | `map.isLowSkillVisible` | map slice initial state, `true` |
| data opacity (`dataOpacity`) | none | Map | `LayerOpacities` | not in station mode | never | `map.opacity.mapData`, `map.opacityPicked` | map slice initial state, `1` |
| label opacity (`labelOpacity`) | none | Map | `LayerOpacities` | always | never | `map.opacity.labels`, `map.opacityPicked` | map slice initial state, `1` |

`period` is not a field. It is a legacy URL input that sets `dateRange`. It is described under the
projection time period.

The sidebar tree, for orientation. `components/app-sidebar.tsx` (`AppSidebar`) has two tabs. The
"explore" tab renders `DatasetsMenuItem` and `VariablesMenuItem`. Then it renders `SidebarInnerS2D` when
`useS2D().isS2DVariable` is true (the variable is an `S2DClimateVariable`), otherwise
`SidebarInnerProjection`. The "settings" tab renders `DataValuesControl` when `hasDelta()`,
`MapColorsDropdown` when `getColourOptionsStatus()`, and `LayerOpacities`.

## Per field

### `var`

Control: `VariablesMenuItem` and `VariablesPanel` (`components/sidebar-menu-items/variables.tsx`),
`VariableRadioCards` (`components/variable-radio-cards.tsx`).

- VISIBLE: always. `VariablesPanel` lists variables only when `map.dataset` is set. Otherwise it shows
  "Please select a dataset first".
- DISABLED: never.
- FALLBACK: none on the getter (`getId()`). The bootstrap picks the first variable of the dataset. See
  "The `var` and `dataset` bootstrap chain" below.
- PICKED: `data.id`, set by `selectClimateVariable` in the provider. It throws "No matching variable
  found" on an unknown id. `AppSidebar` also keeps a local `selectedVariable` state, re-synced from
  `getId()`. The list itself is `map.variableList`. `global.var` in the selection slice is never
  written: it stays `''`.
- DEPENDS ON: `dataset`. A dataset pick by the person always selects the first variable
  (`DatasetsPanel`, `handleDatasetSelect`). A variable switch runs every carry-over block in
  `selectClimateVariable`.

### `dataset`

Control: `DatasetsMenuItem` and `DatasetsPanel` (`components/sidebar-menu-items/datasets.tsx`).

- VISIBLE: always.
- DISABLED: never.
- FALLBACK: the first dataset of `fetchTaxonomyData('datasets', 'map')`, in `setDatasetFromUrlParams`
  (unknown value) and in `initializeWithDefaults` (`hooks/use-url-sync.ts`).
- PICKED: `map.dataset`, set by the map slice `setDataset`, which also empties `variableList`. The
  selection slice copies it into `global.dataset` in its `setDataset` case. That case cannot tell a
  pick from a bootstrap value (see "Where the code cannot tell a pick from a system value").
- DEPENDS ON: nothing. It drives `var`. Its `datasetType` goes into the new variable, and the value
  `'ahccd'` empties versions, scenarios and the date-range config
  (`lib/raster-analyze-climate-variable.ts`).

### `ver`

Control: `VersionsDropdown` (`components/sidebar-menu-items/versions-dropdown.tsx`), through
`useVersionField` (`hooks/use-version-field.ts`) and `resolveVersionField`
(`lib/clim1508/resolve-version-field.ts`).

- VISIBLE: `useVersionField().view !== 'not-applicable'` (`SidebarInnerProjection`). The view is
  `not-applicable` when there is no variable or `getVersions()` is empty. It shows with a single
  option, unlike `th`.
- DISABLED: never.
- FALLBACK: `getVersion()` returns the stored version, else the first of `getVersions()`.
  `resolveVersionField` adds `?? options[0]`, which cannot be reached. Class defaults for
  `getVersions()`: `RasterPrecalculatedClimateVariable` gives cmip6 and cmip5,
  `ReturnPeriodClimateVariable` gives cmip6, and S2D, `StationDataClimateVariable` and the AHCCD
  analyze case give an empty list. The options are `appConfig.versions` filtered by `getVersions()`, so a
  version missing from `appConfig` is dropped.
- PICKED: `data.version` (`setVersion`) and `global.ver`. `global.ver` is set by `userPickedField`,
  which only `VersionsDropdown` dispatches. It is seeded from the URL when the slice starts
  (`readPickedVersionFromUrl`). It is cleared on `updateClimateVariable` with `version: null`, and on
  `setClimateVariable` when the new version differs from the pick. The URL `ver` is copied into `data`
  without a check (`setClimateVariableFromUrlParams` in `hooks/use-url-sync.ts`).
- DEPENDS ON: `var` and the dataset type (AHCCD gives no versions). `selectClimateVariable` keeps the
  previous version when the new variable offers it, or borrows a version to keep a picked scenario. On
  a change, `setVersion` clears a scenario the new version does not list, and
  `VersionsDropdown.handleChange` resets `cmp` to `false` and `cmpTo` to `null`.

### `th`

Control: `ThresholdValuesDropdown` (`components/sidebar-menu-items/threshold-values-dropdown.tsx`).

- VISIBLE: `showThreshold` in `SidebarInnerProjection`, which tests `getThresholds().length > 1`. It
  hides with a single option, unlike `ver`.
- DISABLED: never.
- FALLBACK: `getThreshold()` returns the stored threshold, else the value of the first threshold.
- PICKED: `data.threshold` (`setThreshold`, no check). The URL `th` is taken when the config has
  `thresholds` or `threshold`, and it is not checked against the list.
- DEPENDS ON: `var` only. The carry-over maps it by label (`thresholdValueForSameLabel` in
  `lib/utils.ts`). The label "Return Periods" applies when the class is `ReturnPeriodClimateVariable`.

### `scen`

Control: `EmissionScenariosControl` (`components/sidebar-menu-items/emission-scenarios-control.tsx`),
first dropdown.

- VISIBLE: `showEmissionScenariosControl` in `SidebarInnerProjection`, which tests that
  `getScenariosConfig()` has keys. That config covers all versions. The options come from
  `getScenarios()`, which covers the current version only, filtered by `appConfig.scenarios`, minus
  `cmpTo`. Inferred, not run: with AHCCD, `getScenarios()` is empty while `getScenariosConfig()` is not,
  so the control would show with no options. Unverified: whether any AHCCD variable reaches the
  projection sidebar.
- DISABLED: never.
- FALLBACK: two sources that disagree.
  - What the control shows: `value` is the URL `scen`, parsed from `window.location.href` during render
    (`ClimateDataDataSelectorUrlSearchParams.fromUrl`). Without `scen` in the URL it is undefined.
    `defaultValue={getScenario()}` is passed, but `Dropdown` (`components/ui/dropdown.tsx`) never reads
    it. Unverified: what the control renders with an undefined value.
  - What the map uses: `getScenario()` returns the stored scenario when the version lists it, else
    `getDefaultScenario()`. That one uses `resolveDefaultScenario`: ssp245 for cmip6, rcp45 for cmip5,
    then the `-p50` variant, then the first scenario.
- PICKED: `data.scenario` (`setScenario`). The control reads it back from the URL, which
  `useUrlSync` writes after a 300 ms debounce. Inferred, not run: the shown value can lag a pick until a
  later render.
- DEPENDS ON: `ver` (`getScenarios()` follows the version, and `setVersion` clears it), `var` (kept
  when the new variable offers it), the dataset type (AHCCD), and `cmpTo` (excluded from the options).

### `cmp`

Control: `EmissionScenariosControl`, checkbox.

- VISIBLE: with `scen`. The checkbox always renders inside the control.
- DISABLED: never.
- FALLBACK: `getScenarioCompare()` returns the stored value, else `false`. The component repeats
  `?? false`.
- PICKED: `data.scenarioCompare` (`setScenarioCompare`). The URL reads `cmp === '1'`.
  `handleCompareChange` clears `cmpTo` on uncheck.
- DEPENDS ON: `ver` (reset by `VersionsDropdown`), `var` (kept only with a valid `cmpTo`,
  `scenarioCompareToOfferedBy`).

### `cmpTo`

Control: `EmissionScenariosControl`, second dropdown.

- VISIBLE: when `getScenarioCompare()` is true.
- DISABLED: never.
- FALLBACK: none. `getScenarioCompareTo()` returns the stored value when `getScenarios()` lists it,
  else `null`, and the placeholder shows.
- PICKED: `data.scenarioCompareTo` (`setScenarioCompareTo`). The URL value is read only with `cmp=1`.
- DEPENDS ON: `cmp`, `scen` (the options exclude `getScenario()`), `ver` (validity), `var`.

### `freq`, projection control

Control: `FrequenciesDropdown` (`components/sidebar-menu-items/frequencies-dropdown.tsx`) and
`FrequencySelect` (`components/frequency-select.tsx`).

- VISIBLE: `showFrequenciesDropdown` in `SidebarInnerProjection`. The config must have keys, and not all
  of annual, months, seasons and all-months may be `none`. A missing key counts as shown, and so does
  `download`. A second gate: `FrequencySelect` renders nothing when it has no options. Its options use
  `isFrequencyEnabled(config, section)` (`lib/utils.ts`), which needs `map` or `always`.
- DISABLED: never.
- FALLBACK: three rules.
  - `FrequenciesDropdown`: `getFrequency() ?? getDefaultFrequency(config, section)` (`lib/utils.ts`),
    in the order annual, annual July to June, January, spring.
  - The `FrequencySelect` effect, when the value is undefined, also tries daily and all-months. Then it
    calls `onValueChange`, which is the setter `setFrequency`. Unverified: whether any Map config makes
    `getDefaultFrequency` return undefined.
  - The map: `getLayerValue` falls back to `getDefaultFrequency`, then to annual. Its callers
    `map-container.tsx` and `interactive-regions-layer.tsx` fall back to `''`.
  - Class defaults for `getFrequencyConfig()`: annual only for `RasterPrecalculatedClimateVariable`,
    `RasterAnalyzeClimateVariable` and `ReturnPeriodClimateVariable`. All `none` for the Station class.
    `null` for `StationDataClimateVariable`.
- PICKED: `data.frequency` (`setFrequency`). `FrequencySelect` also keeps a local `selectValue`. The URL
  value is kept only when `isFrequencyOffered` accepts it and it is not the `months` or `seasons`
  group label.
- DEPENDS ON: `var` (`getFrequencyConfig()`) and the app section. The carry-over keeps it when the
  new variable offers it, between two projection variables only.

### `freq`, S2D control

Control: `FrequenciesDropdownS2D` (`components/sidebar-menu-items/frequencies-dropdown-s2d.tsx`).

- VISIBLE: always in `SidebarInnerS2D`. All five options are always listed.
- DISABLED: never.
- FALLBACK: S2D `getFrequency()` returns the stored value, else seasonal. The component adds
  `?? S2DFrequencyTypes.MONTHLY`, which cannot be reached and disagrees with the getter.
- PICKED: `data.frequency`. The URL value is kept when `isFrequencyTypeS2D` accepts it.
- DEPENDS ON: `var` (kept between two S2D variables only). It drives the S2D period list and the release
  date (`useS2D`). Unverified: the release date fetch itself.

### `dateRange`, projection controls

Control: `TimePeriodsControl` (`time-periods-control.tsx`), `TimePeriodsControlSingle`
(`time-periods-control-single.tsx`) and `TimePeriodsControlForSeaLevel`
(`time-periods-control-for-sea-level.tsx`), all in `components/sidebar-menu-items/`.

- VISIBLE: `showTimePeriodsControl` in `SidebarInnerProjection`, which tests
  `climateVariable?.getDateRangeConfig() !== null`. With no variable the left side is undefined, so the
  test passes. Inferred, not run: during the bootstrap a control renders on its fallback config. Which
  control: `getId() === 'sea_level'` gives the sea level control. Otherwise `isTimePeriodARange()`
  (default true) gives the ranged control, else the single one. `getDateRangeConfig()` returns `null`
  for the Station class without a config and for the AHCCD analyze case.
- DISABLED: the sea level slider only, when `getScenario()` is `'rcp85plus65-p50'`
  (`enhancedScenario` in `TimePeriodsControlForSeaLevel`). Its effect then forces the end year to 2100.
- FALLBACK: several values that disagree. See also "Fallbacks that disagree".
  - The getter: `getDateRange()` returns the stored range, else `getDefaultDateRange()`, which returns
    the config `defaultDateRange`, else 2040 to 2070. `StationDataClimateVariable` overrides
    `getDefaultDateRange`.
  - The components: 2040 to 2070 in the ranged control, 2040 in the single and sea level controls. For
    the range config, 1950 to 2100 by 30 years, and 2020 to 2100 by 10 for sea level.
  - The class range config: 1950 to 2100 by 30 for `RasterPrecalculatedClimateVariable`. For sea level
    the minimum is 2020 or 2006, by version.
  - The legacy URL `period` (`setClimateVariableFromUrlParams`): read only when there is no `dateRange`
    in the URL and the variable has a static `dateRangeConfig`. The range becomes `period - interval` to
    `period`, with `interval` 30 when the config has none. It also sets `map.timePeriodEnd`. It does not
    set `dateRangePicked`. Nothing writes `period`.
- PICKED: `data.dateRange` (`setDateRange(dates, picked?)`), copied to `map.timePeriodEnd`
  (`setTimePeriodEnd`, in the controls and in the URL read). A URL load sets `dateRangePicked` to true.
  These controls call `setDateRange` without `picked`, so the flag stays as it was. They do not store a
  range on mount. Their effects sync only `timePeriodEnd`, except the sea level effect above.
- DEPENDS ON: `var` (the carry-over keeps it between projection variables, `dateRangeOfferedBy`), `ver`
  (the sea level bounds), `scen` (the sea level enhanced scenario), the dataset type (AHCCD).

### `dateRange`, S2D control

Control: `TimePeriodsControlS2D` (`components/sidebar-menu-items/time-periods-control-s2d.tsx`).

- VISIBLE: always in `SidebarInnerS2D`, except that it returns `null` when `isDecadalClimatology` is
  true (forecast display is climatology and the frequency is decadal).
- DISABLED: the slider, while the release date loads (`isLoadingReleaseDate`, `releaseDate === null`).
- FALLBACK: the first period of `getPeriods(releaseDate, frequency)`. An effect snaps a range that
  matches no period to the first period, with `setDateRange(period, false)`. A range whose start matches
  but whose end differs (`isMatchedEndDifferent`) gets the period's end, with the flag unchanged.
- PICKED: `data.dateRange` and `data.dateRangePicked`. The flag is true on a slider pick and from the
  URL, false after a snap, and carried between two S2D variables. The URL writer
  (`addClimateVariableParamsToUrl` in `lib/url-params/build-map-url-params.ts`) writes an S2D range only
  when it was picked.
- DEPENDS ON: `freq` S2D (the periods), `fcastDisp` (hidden under decadal climatology), the release date
  (`useS2D`), `var`.

### `fcastType`

Control: `ForecastTypeDropdownS2D` (`components/sidebar-menu-items/forecast-type-dropdown-s2d.tsx`).

- VISIBLE: always in `SidebarInnerS2D`.
- DISABLED: never.
- FALLBACK: `getForecastType()` returns the stored value, else expected, for every class. The component
  `??` and its `DEFAULT_VALUE` repeat it. The location modals (`location-modal-s2d.tsx`,
  `location-modal-s2d-forecast-summary.tsx`) fall back to unusual instead. That cannot be reached while
  a variable exists.
- PICKED: `data.forecastType`. The URL value is checked by `assertIsForecastType`, for any class.
- DEPENDS ON: `var`. Kept for any S2D target.

### `fcastDisp`

Control: `ForecastDisplayDropdownS2D` (`components/sidebar-menu-items/forecast-display-dropdown-s2d.tsx`).

- VISIBLE: always in `SidebarInnerS2D`.
- DISABLED: never.
- FALLBACK: `getForecastDisplay()` returns the stored value, else forecast. The component and
  `AppSidebar` repeat it.
- PICKED: `data.forecastDisplay`. The URL value is checked by `assertIsForecastDisplay`.
- DEPENDS ON: `var`. It drives `maskLowSkill` (disabled), the S2D time period (hidden) and the
  `S2DReleaseDate` footer (shown for forecast only).

### `region`

Control: `InteractiveRegionsMenuItem` (`components/sidebar-menu-items/interactive-regions-menu-item.tsx`)
and `InteractiveRegionSelect` (`components/interactive-region-select.tsx`). Projection sidebar only.

- VISIBLE: when `getInteractiveMode()` is `'region'`. The default is `'region'`. It is `'station'` for
  the Station classes and the AHCCD analyze case. A second gate: the options must be `always` or `map`
  (`availableOptions` in `InteractiveRegionSelect`).
- DISABLED: never.
- FALLBACK: `getInteractiveRegion()` returns the stored value when its config entry is truthy, else the
  first config entry with a truthy value. That accepts `none` and `download`, which the select filters
  out. The map callers use `?? GRIDDED_DATA` (`map-container.tsx`, `interactive-regions-layer.tsx`,
  `use-map-interactions.tsx`). The default configs come from `RasterPrecalculatedClimateVariable`,
  `RasterAnalyzeClimateVariable` (with `user: DOWNLOAD`) and `S2DClimateVariable`.
- PICKED: `data.interactiveRegion` (`setInteractiveRegion`). The URL value is taken as is.
  `map.region` in the selection slice is never written. Unverified: what `region=user` does on the map.
- DEPENDS ON: `var` (the carry-over keeps it with the same truthy test), the dataset type.

### `lat`, `lng` and `zoom`

Control: none in the sidebar. The person moves the map.

- VISIBLE: the map itself. No sidebar control.
- DISABLED: never.
- FALLBACK: the map slice initial state of `mapCoordinates`: `CANADA_CENTER` and `DEFAULT_ZOOM`. When
  `initializeWithDefaults` writes the URL, it writes these too.
- PICKED: `map.mapCoordinates`, set by `setMapCoordinates`. Two callers: the map move handler
  (`updateMapCoordinates` in `components/map-layers/map-events.ts`) and the URL read
  (`updateMapCoordinatesFromUrlParams` in `hooks/use-url-sync.ts`). The URL read needs all three values,
  each a number. The writer (`build-map-url-params.ts`) always writes all three when coordinates exist.
  `map.lat`, `map.lng` and `map.zoom` in the selection slice are never written.
- DEPENDS ON: nothing in the sidebar.

### `avg`

Control: none in the Map. The Download app has one (`components/download/step-additional-details.tsx`).

- VISIBLE: no Map control.
- DISABLED: no Map control.
- FALLBACK: `getAveragingType()` returns the stored value, else the first of `getAveragingOptions()`, else
  `null`. `RasterPrecalculatedClimateVariable` overrides `getAveragingOptions()`.
- PICKED: `data.averagingType`. The URL read (`setClimateVariableFromUrlParams`) takes `avg` as is. The
  writer (`addClimateVariableParamsToUrl`, list `simpleConfigurations`) writes it when it differs from
  the config default. The setter `setAveragingType` is in the provider.
- DEPENDS ON: `var`. `selectClimateVariable` has no carry-over for it. The only reader found is the
  Download URL payload (`getDownloadUrl` in `lib/raster-precalculated-climate-variable.tsx`). Found by
  search, not run.

### `dataVal`

Control: `DataValuesControl` (`components/sidebar-menu-items/data-values-control.tsx`).

- VISIBLE: `hasDelta()` (`AppSidebar`). True by default for `RasterPrecalculatedClimateVariable`, false
  for S2D and the Station class.
- DISABLED: `disabled={climateVariable ? !climateVariable.hasDelta() : false}`. It cannot be true while
  the control shows, because the parent already tests `hasDelta()`.
- FALLBACK: none in the getter. The component falls back to the first option, `'absolute'`. The map
  callers compare with `'delta'`, so `null` behaves as absolute.
- PICKED: `data.dataValue`. The URL value is taken as is.
- DEPENDS ON: `var` (`dataValueOfferedBy`).

### `clr`

Control: `MapColorsDropdown` (`components/sidebar-menu-items/map-colors-dropdown.tsx`) and
`ColourSchemeDropdown` (`components/sidebar-menu-items/colour-scheme-dropdown.tsx`).

- VISIBLE: `getColourOptionsStatus()` (`AppSidebar`). True by default, false for S2D.
- DISABLED: never.
- FALLBACK: none in the getter. The component falls back to `'default'`. The `'default'` item exists
  only with no custom schemes and with the legend colours loaded. Inferred, not run: otherwise no option
  matches.
- PICKED: `data.colourScheme`.
- DEPENDS ON: `var` (`colourSchemeOfferedBy`). The options depend on `map.legendData`, fetched for the
  layer `getLayerValue` builds from `ver`, `th`, `freq`, `scen` and `dataVal` (`hooks/use-color-map.ts`).

### `clrType`

Control: `MapColorsDropdown`, radio group.

- VISIBLE: when `getColourScheme()` is set and is not `'default'`.
- DISABLED: never.
- FALLBACK: `getColourType()` returns the stored value, else continuous. Sea level always returns
  discrete. The component `defaultColourType` (discrete for delta) cannot be reached.
- PICKED: `data.colourType`.
- DEPENDS ON: `clr` (visibility, and `colourTypeOfferedBy` on a variable switch), `var`.

### `maskLowSkill`

Control: `MaskLowSkillControlS2D` (`components/sidebar-menu-items/mask-low-skill-control-s2d.tsx`).

- VISIBLE: always in `SidebarInnerS2D`.
- DISABLED: `disabled: !isForecast`, so when `getForecastDisplay()` is not forecast. `checked` still
  reads `map.isLowSkillVisible`, so the box can show checked while disabled. Rendering not run.
- FALLBACK: `map.isLowSkillVisible`, `true` in the map slice initial state.
- PICKED: `map.isLowSkillVisible` (`setLowSkillVisibility`). The URL `maskLowSkill=0` sets it false. The
  writer writes `0` only when it is false, with no S2D check.
- DEPENDS ON: `fcastDisp`.

### `dataOpacity` and `labelOpacity`

Control: `LayerOpacities` (`components/ui/layer-opacities.tsx`).

- VISIBLE: the labels slider always. The data slider hides when `getInteractiveMode()` is `'station'`.
- DISABLED: never.
- FALLBACK: `map.opacity`, `1` for both in the map slice initial state. The slider minimum is
  `MAP_OPACITY_MIN`.
- PICKED: `map.opacity` and `map.opacityPicked`. `setOpacity` sets the picked flag for a slider move and
  for the URL load alike. The writer writes a value only when it was picked. `handleChange` ignores 0.
- DEPENDS ON: `var` (the interactive mode).

## The `var` and `dataset` bootstrap chain

All in `hooks/use-url-sync.ts` unless named.

1. `App` calls `useUrlSync`. Its first effect dispatches `initializeUrlSync`, so `isInitialized` becomes
   true (`features/url-sync/url-sync-slice.ts`).
2. Branch A, `initializeWithDefaults`. It runs only for an empty query, or one with exactly
   `dataOpacity` and `labelOpacity`.
   - `fetchTaxonomyData('datasets', 'map')` calls `/wp-json/cdc/v3/datasets-list?app=map`
     (`services/services.ts`, the generic `${slug}-list` branch).
   - It dispatches `setDataset` with the first dataset.
   - `fetchPostsData('variables', 'map', firstDataset, {})` calls `/wp-json/cdc/v3/variables-list`
     with the dataset. This is not `fetchTaxonomyData`. The `variables-list` literal inside
     `fetchTaxonomyData` serves only the `sector` and `var-type` branch.
   - It dispatches `setVariableList`, then looks up the first variable in `ClimateVariables`. Only when a
     config matches does it dispatch `setClimateVariable`.
   - It builds the URL by hand (`var`, `th` when the config has a threshold, `dataset`, `lat`, `lng`,
     `zoom`), then calls `replaceState`. Then it sets `urlParamsLoaded`.
3. Branch B, any other query.
   - `setDatasetFromUrlParams` takes the dataset with a matching `term_id`, else the first dataset. It
     does not check that `var` belongs to it.
   - When `var` and `dataset` are present, it fetches the variables and looks up `var` in
     `ClimateVariables`. On a match, `setClimateVariableFromUrlParams` dispatches `setClimateVariable`. An
     unknown `var` sets nothing.
   - Then it sets `urlParamsLoaded`.
4. Branch B with no usable `var`: the second effect of `DatasetsPanel`
   (`components/sidebar-menu-items/datasets.tsx`). When `urlParamsLoaded` is set, a dataset is selected
   and `data.id` is empty, it calls `handleDatasetSelect(selected, false)`.
   - That fetches the variables, then calls `selectClimateVariable` with the first variable.
   - The provider throws when no config matches. `handleDatasetSelect` catches it and logs it.
   - The first effect of `DatasetsPanel` covers "no dataset after load", with `fetchTaxonomyData` and the
     first dataset.
5. In Branch B, `var` and `dataset` reach the URL through the second effect of `useUrlSync`
   (`updateUrlWithDebounce`, 300 ms later), `buildMapUrlParams` (`lib/url-params/build-map-url-params.ts`)
   and `replaceState`.

Where this differs from the common belief:

- `var` does not come from `fetchTaxonomyData`. It comes from `fetchPostsData` on `variables-list`.
- Only Branch A writes the URL directly.
- `dataset` is filled with the first dataset even when `var` is present.
- `var` is never checked against the dataset.
- A first variable with no config leaves the app with no variable.
- `global.var` in the selection slice stays `''`.

## Where the code cannot tell a pick from a system value

The system writes through the setters the person uses. After the write, nothing records that the person
did not pick the value.

- `TimePeriodsControlForSeaLevel`: under the enhanced scenario, an effect calls `setDateRange` to force
  2100.
- `TimePeriodsControlS2D`: the snap effect calls `setDateRange` (with `picked` false for an unmatched
  range, unchanged for an end correction).
- `FrequencySelect`: its effect calls `onValueChange`, which is `setFrequency`, with a default it
  computed.
- The URL load of the opacities goes through `setOpacity`, which sets `opacityPicked`. For opacity, a URL
  value is a pick (PATH-A.md AC-3), so this one matches the design.
- The bootstrap `setDataset` fills `global.dataset` in the selection slice. That case of the slice
  cannot tell a pick by the person from a value the bootstrap resolved.

Also:

- `dateRangePicked` is read only for S2D. The projection controls never set it.
- A variable pick dispatches `setClimateVariable` twice. `VariableRadioCards` calls `onSelect`
  (`AppSidebar.handleSelectVariable`, then `selectClimateVariable`), then calls `selectClimateVariable`
  again. Inferred, not run: both payloads are identical.

## Fallbacks that disagree

Inline fallbacks in components that differ from the getter. All of them cannot be reached today, because
the getter answers first or a variable always exists.

- `freq` S2D: the component says monthly (`FrequenciesDropdownS2D`), the getter says seasonal.
- `clrType`: the component `defaultColourType` says discrete for delta, the getter says continuous.
- `dateRange`: the map value components say 2041 to 2070
  (`raster-precalculated-climate-variable-values.tsx`) and 2040 to 2050
  (`median-only-variable-values.tsx`), the getter says 2040 to 2070.
- `fcastType`: the location modals say unusual, the getter says expected.
- `freq` projection: two default rules. `getDefaultFrequency` ignores daily and all-months. The
  `FrequencySelect` effect includes them.
- `region`: the getter fallback accepts `none` and `download`. The select does not offer them.

Visibility and the options test different things for three fields:

- `freq` projection: shown when not explicitly `none`, but the options need `map` or `always`.
- `scen`: shown from `getScenariosConfig()` (all versions), options from `getScenarios()` (the current
  version).
- `region`: see above.

`ver` shows with one option, and `th` hides with one.

## Snapshot claims that are wrong at HEAD

These snapshot documents say something that the code at the commit named above does not do. They are
left as written. This list is the correction.

DATA-SELECTION-FIELDS.md (in 3-fields):

- Wrong: the S2D decadal options are gated by the cookie `S2D_FREQUENCIES_TO_ADD_SUPPORT` (`hasCookie`).
  `FrequenciesDropdownS2D` always lists all five options. It imports no toggle.
- Wrong: "Threshold Values" sits under "Versions" in the hierarchy. `getThresholds` and `getThreshold`
  read the config only, with no version input.
- Stale: the Versions render condition is `getVersions().length > 0`. It is now
  `useVersionField().view`, through `resolveVersionField`.
- Wrong reason: "Climate Normals: its station class turns every field off". The result holds for
  `msc_climate_normals`. The reason is that its config lacks the keys. `StationDataClimateVariable` always
  has a date-range config.
- Stale: the scenario control value is described as backed by the getter. At HEAD it reads the URL `scen`
  during render.

GETTER-AND-GATE-CENSUS.md (in 3-fields):

- Wrong: `isFrequencyEnabled`, `isFrequencyOffered` and the `*OfferedBy` functions are "used only by the
  provider and URL sync". `frequency-select.tsx` and `getDefaultFrequency` also use `isFrequencyEnabled`.

TIME-PERIOD-PRESERVATION.md (in 3-fields):

- Wrong at HEAD: "a period can keep the end date of the old frequency". `isMatchedEndDifferent` in
  `TimePeriodsControlS2D` rewrites the end.

FIELD-INVENTORY.md (in 3-fields):

- Missing: the `getVersions` override list lacks S2D, which now gives an empty list.
- Missing: the "cleared when" list of the slice lacks the `setClimateVariable` case.

COMPONENT-FALLBACKS.md (in 3-fields):

- Stale: the scenario control value is described as backed by the getter. At HEAD it reads the URL.
- Settled: whether the projection time period is stored on mount was marked "UNVERIFIED". It is not
  stored. The effects sync only `timePeriodEnd`, except the sea level enhanced scenario.

FIELD-MAPPINGS.md (in 3-fields):

- Stale: the scenario control value is described as backed by the getter.
- Wrong: the `freq` URL read is marked as a plain read. It is a read with a check (`isFrequencyOffered`).

SELECTION-STORE-SHAPE.md and URL-VOCABULARY.md section 3.4 (in 2-design):

- They state that the slice records only what the person selected. That is the target. At HEAD the
  `setDataset` case also records the bootstrap value, and `global.var` is never written.

## Related documents

- The design and its decisions: PATH-A.md (in 2-design), AD-7 to AD-10.
- Where each field stands: STATUS.md (in 1-start).
- The earlier field facts: FIELD-INVENTORY.md (in this folder). This file supersedes it where they differ.
