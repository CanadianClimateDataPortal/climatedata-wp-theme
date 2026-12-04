Source: the vault note on data selection fields (sidebar render conditions, data origin, dependencies), modified 2026-11-03.
Snapshot date: 2026-12-04
Trimmed: frontmatter, references and the vault script block cut; vault links turned into plain names.

# Data selection fields

## Summary

The sidebar of the maps app is a house whose entrance is `&dataset=`, which holds a fixed list of climate variables (`&var=`). The app bundles the sidebar config of each variable and matches it by `id`. The WordPress API adds only the post id, the title and the dataset type, see ClimateData Using WordPress As Data Source (vault note, not copied). Four dependencies hold between fields: Datasets sets Variables, Versions sets Emissions Scenarios, for S2D Forecast Display sets Time Periods, and Frequencies sets the S2D Time Periods. Several fields also pass a second gate after their main condition, so a field can still hide or turn disabled.

## Details

Paths are relative to the repository root. The note names symbols, not line numbers, because lines move. Each URL parameter of the Map, with its store key, setter, sidebar component and URL rule, has one row in FIELD-MAPPINGS.md (in 3-fields).

### Datasets

The `&dataset=` part of the URL of the /maps (vault note ClimateData-MapSPA, not copied) and /download SPAs (vault note ClimateData-DownloadSPA, not copied) holds a number. That number is a WordPress taxonomy `term_id`, per ClimateData Using WordPress As Data Source (vault note, not copied). A `post_id` belongs to a variable, not to a dataset. We rarely refresh the local development database, because most of our work is on the Single-Page Apps, not on content. So ids and variable lists can differ between a local database and production.

The S2D dataset per deployment:

- **dev** <https://dev-en.climatedata.ca/maps/?dataset=260>
- **prod** <https://climatedata.ca/maps/?dataset=284>

| "Datasets" label                                        | dev | prod |
| ------------------------------------------------------- | --- | ---- |
| "`Statistically Downscaled Global Climate Projections`" | 216 | 216  |
| "`Climate Normals`"                                     | 218 | 218  |
| "`Marine Climate Projections`"                          | 219 | 219  |
| "`Seasonal to Decadal Forecasts`" (S2D)                 | 260 | 284  |

The number of variables per dataset is a property of each WordPress database. Read it from the Variables panel of the deployment you work on, or from the `variables-list` endpoint in ClimateData Using WordPress As Data Source (vault note, not copied).

### Dataset and Variable

The datasets form a fixed set. A climate variable belongs to one dataset, and two datasets never share a variable. The map app and the download app use the same datasets and the same variables: one shows the data, the other serves the same data in the format the user picks. So the dataset is a grouping, not a value to carry over. In the WordPress taxonomy, a variable can carry several dataset terms. On production, eight variables of dataset 216 also carry the AHCCD term, which no app lists as a dataset. See ClimateData Using WordPress As Data Source (vault note, not copied).

> [!WARNING] **`&var=` needs `&dataset=`**
> A URL with `&var=` must also carry `&dataset=`. The app never resolves the dataset from the variable. With no `&dataset=`, `setDatasetFromUrlParams` in `apps/src/hooks/use-url-sync.ts` takes the first dataset of the list, not the dataset of the variable.

The tree below uses the English labels and the dev database ids:

- "**Seasonal to Decadal Forecasts**" (e.g. `&dataset=260&var=s2d_air_temp`)
    - "**Mean Temperature**" (`&var=s2d_air_temp`)
    - "**Total Precipitation**" (`&var=s2d_precip_accum`)
- "**Marine Climate Projections**" (e.g. `&dataset=219&var=sea_level`)
    - "**Relative Sea Level Change**" (`&var=sea_level`)
    - "**Vertical Allowance**" (`&var=allowance`)
- "**Climate Normals**" (e.g. `&dataset=218&var=msc_climate_normals`)
    - "**MSC Climate Normals 1981-2010**" (`&var=msc_climate_normals`)
- "**Statistically Downscaled Global Climate Projections**" (e.g. `&dataset=216&var=hottest_day`)
    - "**Hottest day**" (`&var=hottest_day`)
    - "**1-in-X-Year Annual Maximum Temperature (Return Level)**" (`&var=return_level_max_temp`)
    - "**Number of Periods with more than 5 Consecutive Dry Days**" (`&var=spei_12`)
    - "**Days with Humidex above threshold**" (`&var=days_humidex_above_threshold`)
    - ... about thirty more

> [!INFO] **Complete set of variables**
> Other than **Statistically Downscaled Global Climate Projections**, the tree above lists all variables.

Climate Normals has one variable, and its sidebar shows no field below Variables. Its class is a station class, which turns every field off (see Data Origin).

### Entrance Hops

How a dataset becomes a sidebar, hop by hop:

1. **Dataset from the URL.** 
    1. `setDatasetFromUrlParams` in `apps/src/hooks/use-url-sync.ts` 
    2. matches `&dataset=` against `term_id`. 
        1. With no match it takes `datasets[0]`, the first dataset of the API list. 
        2. `fetchTaxonomyData('datasets', 'map')` in `apps/src/services/services.ts` reads the `datasets-list` endpoint, described in ClimateData Using WordPress As Data Source (vault note, not copied).
2. **Dataset from a click.** 
    1. `handleDatasetSelect` in `apps/src/components/sidebar-menu-items/datasets.tsx` 
    2. fetches the variables with `fetchPostsData('variables', 'map', dataset, {})`. 
    3. That function in `apps/src/services/services.ts` reads the `variables-list` endpoint, described in ClimateData Using WordPress As Data Source (vault note, not copied). 
    4. On a user pick it calls `selectClimateVariable(variables[0], dataset)`.
3. **Variable to config.** 
    1. `selectClimateVariable` in `apps/src/context/climate-variable-provider.tsx` finds the config with `ClimateVariables.find(config => config.id === variable.id)`. 
    2. A URL load does the same in the URL-processing `useEffect` of `apps/src/hooks/use-url-sync.ts`, after `setDatasetFromUrlParams`. 
    3. `ClimateVariables` is the exported array of `apps/src/config/climate-variables.config.ts`.
4. **API fields merged in.** 
    1. Only `postId`, `title` and `datasetType` come from the API, in the `setClimateVariable` dispatch of `selectClimateVariable`. 
    2. `normalizePostData` in `apps/src/lib/format.ts` renames the raw `post_id` and `meta.content.title` fields of ClimateData Using WordPress As Data Source (vault note, not copied).
5. **Config to class.** 
    1. The `class` key of the config picks a class through `CLIMATE_VARIABLE_CLASS_MAP` in `climate-variable-provider.tsx`. 
    2. The `climateVariable` memo of `ClimateVariableProvider` instantiates it. 
    3. The class getters decide every field below.
6. **Class to sidebar.**
    1. `AppSidebar` in `apps/src/components/app-sidebar.tsx` renders `<SidebarInnerS2D />` when `isS2DVariable` is true, else `<SidebarInnerProjection />`. 
    2. `isS2DVariable` is an `instanceof S2DClimateVariable` test in `useS2D`, `apps/src/hooks/use-s2d.ts`.

The API list and the bundled config can disagree. An id listed by the API but absent from the config throws "No matching variable found for id", in the no-match branch of `selectClimateVariable` in `climate-variable-provider.tsx`. An id present in the config but absent from the API list still loads from a direct URL, because a URL load matches against the config.

### Dataset Type

In code symbols:

- `dataset_type` on the API dataset object, from the `datasets-list` endpoint in ClimateData Using WordPress As Data Source (vault note, not copied)
- `datasetType` on the variable config, set in `selectClimateVariable` of `climate-variable-provider.tsx` and in `initializeWithDefaults` of `use-url-sync.ts`
- `ClimateVariableInterface['getDatasetType']`, implemented in `apps/src/lib/climate-variable-base.ts`

The possible values:

- `'ahccd'`
- `'projection'`

`RasterAnalyzeClimateVariable` branches on `'ahccd'`: it returns no versions, the station mode and no date range (`getVersions`, `getDateRangeConfig` and `getInteractiveMode` in `apps/src/lib/raster-analyze-climate-variable.ts`).

> [!WARNING] **Probably incomplete**
> The list of dataset type values comes from a manual sweep and may be incomplete.

### Fields

The hierarchy, with the UI labels. A field one level deeper depends on its parent:

- "**Datasets**" (`&dataset=`)
    - "**Variables**" (`&var=`)
        - "**Versions**" (`&ver=`)
            - "**Threshold Values**" (`&th=`), or "**Return Periods**" (`&th=` starting with `rl`)
        - "**Emissions Scenarios**" (`&scen=`)
            - "Compare scenarios" (`&cmp=1`)
                - (no label, "compare to") (`&cmpTo=`)
        - "**Interactive Regions**" (`&region=`)
        - "**Frequencies**" (`&freq=`)
        - "**Time Periods**" (`&dateRange=`)
        - "**Forecast Types**" (`&fcastType=`), S2D only
        - "**Forecast Display**" (`&fcastDisp=`), S2D only
            - "**Mask Low Skill**" (`&maskLowSkill=0`), S2D only

URL param names live in `URL_PARAMS`, `apps/src/lib/url-params/param-names.ts`.

### Projection Sidebar

`SidebarInnerProjection` in `apps/src/components/sidebar-inner-projection.tsx`. That file computes every condition below at its top. Components sit in `apps/src/components/sidebar-menu-items/`.

| Label | Param | Control | Component | Render condition | Data origin |
| --- | --- | --- | --- | --- | --- |
| Versions | `ver` | Select | `VersionsDropdown` | `showVersionDropdown`: `getVersions().length > 0` | `versions` key, or class fallback |
| Threshold Values | `th` | Select | `ThresholdValuesDropdown` | `showThreshold`: `getThresholds().length > 1`. One threshold shows no field. | `thresholds` key, no fallback |
| Return Periods | `th` | Select | `ThresholdValuesDropdown` | same as above. The label switches when `getClass() === 'ReturnPeriodClimateVariable'` (`isReturnPeriod` in `threshold-values-dropdown.tsx`). | `thresholds` key |
| Emissions Scenarios | `scen` | Select | `EmissionScenariosControl` | `showEmissionScenariosControl`: the scenarios config has at least one key | `scenarios` key, or class fallback |
| Compare scenarios | `cmp` | Checkbox | inside `EmissionScenariosControl` | always, the `compare-scenarios` `Checkbox` in `emission-scenarios-control.tsx` | none |
| (compare to) | `cmpTo` | Select | inside `EmissionScenariosControl` | `getScenarioCompare()` is true, the second `Dropdown` in `emission-scenarios-control.tsx` | URL `cmp=1`, or the user |
| Interactive Regions | `region` | Select | `InteractiveRegionsMenuItem` | `showInteractiveRegionsMenuItem`: `getInteractiveMode() === 'region'` | `interactiveMode` key, or class |
| Frequencies | `freq` | Select | `FrequenciesDropdown` | `showFrequenciesDropdown`: a non-empty config where one of annual, monthly, seasonal or all-months is not `NONE` | `frequencyConfig` key, or class fallback |
| Time Periods | `dateRange` | Slider | see Time Periods | `showTimePeriodsControl`: `getDateRangeConfig() !== null` | `dateRangeConfig` key, or class |

The setters behind these fields sit in `apps/src/context/climate-variable-provider.tsx`: `setVersion`, `setScenario`, `setScenarioCompare`, `setScenarioCompareTo`, `setThreshold`, `setInteractiveRegion`, `setFrequency` and `setDateRange`.

### S2D Sidebar

`SidebarInnerS2D` in `apps/src/components/sidebar-inner-s2d.tsx` renders all five fields with no condition. Hiding and disabling happen inside each component. The S2D feature as a whole is in ClimateData-S2D (vault note, not copied).

| Label | Param | Control | Component | Data origin |
| --- | --- | --- | --- | --- |
| Forecast Types | `fcastType` | Select | `ForecastTypeDropdownS2D` | `ForecastTypes`, in `apps/src/types/climate-variable-interface.ts`. Default `getForecastType()` of `ClimateVariableBase`. See Code-Symbol ClimateData ForecastType (vault note, not copied). |
| Forecast Display | `fcastDisp` | Select | `ForecastDisplayDropdownS2D` | `ForecastDisplays`, in `climate-variable-interface.ts`. Default `getForecastDisplay()` of `ClimateVariableBase`. See Code-Symbol ClimateData ForecastDisplay (vault note, not copied). |
| Mask Low Skill | `maskLowSkill` | Checkbox | `MaskLowSkillControlS2D` | Map store `isLowSkillVisible`, not the variable config (initial state in `apps/src/features/map/map-slice.ts`) |
| Frequencies | `freq` | Select | `FrequenciesDropdownS2D` | `FrequencyField.options` and `FREQUENCY_OPTIONS_WITH_DECADAL` (`frequencies-dropdown-s2d.tsx`) |
| Time Periods | `dateRange` | Slider | `TimePeriodsControlS2D` | `getPeriods(releaseDate, frequencyType)` (`time-periods-control-s2d.tsx`) |

Skill measures how well past forecasts matched what was observed, so it says how much trust a forecast deserves (see Exported From Confluence CCDPWiki S2D Glossary, section "Skill" (vault note, not copied)). Skill applies to forecast data only, not to climatology, see Terminology ClimateData S2D Forecast And Skill Level (vault note, not copied) and ClimateData-S2D, section "Mask Low Skill" (vault note, not copied). The map layer draws a texture, the mask, over the grid cells of low skill. The mask shows by default, and the checkbox is checked. When the user unchecks the box, the map hides the mask and the URL gains `&maskLowSkill=0`.

The low-skill URL value: the app writes `maskLowSkill=0` when `isLowSkillVisible` is false (`apps/src/lib/url-params/build-map-url-params.ts`). It reads `=0` back as not visible in `updateMapStoreFromUrlParams` of `use-url-sync.ts`. The checkbox shows checked when the value is visible, through `selectLowSkillVisibility` in `mask-low-skill-control-s2d.tsx`, and the store default is visible. So `=0` appears when the user unchecks the box.

The S2D setters sit in the same provider: `setFrequency`, `setDateRange`, `setForecastType` and `setForecastDisplay`. Mask Low Skill dispatches `setLowSkillVisibility` to the map store instead.

### Data Origin

Each getter reads a key of the bundled config first. When the key is absent, the class may supply a fallback. The base class is `ClimateVariableBase` in `apps/src/lib/climate-variable-base.ts`.

| Getter | Base reads | Base default | Class fallbacks |
| --- | --- | --- | --- |
| `getVersions` | `versions` | `[]` | `RasterPrecalculatedClimateVariable` gives cmip6 and cmip5. `ReturnPeriodClimateVariable` gives cmip6. Station classes give `[]`. |
| `getThresholds` | `thresholds` | `[]` | none |
| `getScenariosConfig` | `scenarios` | `null` | `RasterPrecalculatedClimateVariable` gives the cmip5 and cmip6 lists. `StationClimateVariable` gives `{}`. |
| `getInteractiveMode` | `interactiveMode` | `'region'` | `StationClimateVariable` forces `'station'`. |
| `getFrequencyConfig` | `frequencyConfig` | `null` | `ReturnPeriodClimateVariable` gives annual only. `StationClimateVariable` sets all four to `NONE`. |
| `getDateRangeConfig` | `dateRangeConfig` | `null` | `RasterPrecalculatedClimateVariable` gives 1950 to 2100. `SeaLevelClimateVariable` always gives a range. `StationClimateVariable` gives `null`. |
| `isTimePeriodARange` | `isTimePeriodARange` | `true` | none |

`S2DClimateVariable` extends `RasterPrecalculatedClimateVariable` (`apps/src/lib/s2d-climate-variable.ts`). The S2D sidebar uses none of the render conditions above.

### Dependencies

Four dependencies hold between fields:

1. **Datasets sets Variables.** A dataset change loads a new variable list and selects the first variable. No value carries over, because no variable exists in two datasets.
2. **Versions sets Emissions Scenarios.** `&ver=cmip5` offers scenarios starting with `rcp`, `&ver=cmip6` offers scenarios starting with `ssp`.
3. **For S2D, Forecast Display sets Time Periods.** `forecast` shows weather forecasts for the future. `climatology` shows data from the past.
4. **For S2D, Frequencies sets Time Periods.** The period list comes from `getPeriods(releaseDate, frequencyType)` in `TimePeriodsControlS2D`.

A variable switch builds a new config. `selectClimateVariable` in `apps/src/context/climate-variable-provider.tsx` starts from the static config of the new variable, then carries over each previous value that is still valid for it, one block per field. It dispatches `setClimateVariable`, and the reducer in `apps/src/store/climate-variable-slice.ts` assigns the result over the stored one. A value the new variable does not accept returns to its default. (Corrected 2026-12-04: the source note predates the carry-over blocks.)

Symbols to look for at each hop:

- **Datasets to Variables.** `handleDatasetSelect` and `fetchPostsData`, see Entrance Hops.
- **Versions to Scenarios, eager.** `setVersion` clears the scenario when the new version does not list it; the getter then gives the default (`climate-variable-provider.tsx`). `VersionsDropdown` also resets compare and compare-to, in its `handleChange` (`versions-dropdown.tsx`).
- **Versions to Scenarios, lazy.** `getScenarios` keeps only the list of the current version (`climate-variable-base.ts`).
- **Forecast Display to Time Periods.** `TimePeriodsControlS2D` reads `getForecastDisplay()` (`time-periods-control-s2d.tsx`). It changes the slider labels through `generateSliderLabels` and hides the control under decadal climatology (see Second Gates).
- **Frequencies to S2D Time Periods.** The period list comes from `getPeriods(releaseDate, frequencyType)` in `TimePeriodsControlS2D`. The `tooltipFrequencies` text in `sidebar-inner-s2d.tsx` says the same.

Inside one field, Compare scenarios gates the compare-to select. Interactive Regions is the same list everywhere, but not every variable offers it.

### Second Gates

A field can pass its render condition and still show nothing, or show disabled.

- **Frequencies, section filter.** The main condition tests `!== NONE`. `FrequencySelect` then keeps only values equal to `ALWAYS` or to the current section (`FrequencySelect` in `apps/src/components/frequency-select.tsx`, with `isFrequencyEnabled` in `apps/src/lib/utils.ts`). When `hasOptions` is false it renders nothing. The maps app sets the section to `'map'` through `SectionContext.Provider` in `apps/src/main-map.tsx`. So a value meant for the download section passes the first gate and fails the second.
- **Interactive Regions, display filter.** `InteractiveRegionSelect` keeps the regions whose `interactiveRegionConfig` value is `ALWAYS` or the map display mode (`availableOptions` in `apps/src/components/interactive-region-select.tsx`). A single option still renders.
- **S2D decadal frequencies, feature toggle.** The decadal options show only when the cookie `S2D_FREQUENCIES_TO_ADD_SUPPORT` exists (`hasCookie` in `frequencies-dropdown-s2d.tsx`, `TOGGLE_COOKIE_DECADAL_FREQUENCY_OPTIONS` in `apps/src/lib/feature-toggling/toggle-names.ts`). The URL parameter `&S2D_FREQUENCIES_TO_ADD_SUPPORT=1` is not read today: `URL_FEATURE_TOGGLES` in `lib/feature-toggling/toggle-names.ts` is empty.
- **S2D Time Periods, decadal climatology.** `TimePeriodsControlS2D` returns `null` when `isDecadalClimatology` is true (`time-periods-control-s2d.tsx`).
- **Mask Low Skill, disabled.** Under Climatology the checkbox is disabled, not hidden (`isForecast` and the `disabled` prop in `mask-low-skill-control-s2d.tsx`).
- **Threshold from the URL.** The URL sync accepts `&th=` only when the config has `thresholds` or `threshold` (`setClimateVariableFromUrlParams` in `use-url-sync.ts`).

### Time Periods

The projection sidebar picks one of three controls (the `showTimePeriodsControl` block of `sidebar-inner-projection.tsx`):

1. `TimePeriodsControlForSeaLevel` when `getId() === 'sea_level'`. This is a hardcoded id, not a config key.
2. `TimePeriodsControl`, a two-thumb range, when `isTimePeriodARange()` is true. That is the default.
3. `TimePeriodsControlSingle`, one thumb, when the config sets `isTimePeriodARange: false`, as the config with `id: 'allowance'` does.

The URL holds `&dateRange=<start>,<end>`. The default is `getDefaultDateRange()`, `2040` to `2070` (`climate-variable-base.ts`). An older `&period=<end>` form still loads when `dateRange` is absent (`URL_PARAMS.PERIOD` in `setClimateVariableFromUrlParams` of `use-url-sync.ts`). For S2D a period covers a longer span, never a month or a season. The D in S2D stands for decadal.

### Where Values Live

The complete value sets differ per deployment. Do not copy them here.

- **Variable list per dataset:** the WordPress database of the deployment, through `fetchPostsData`. The endpoints are in ClimateData Using WordPress As Data Source (vault note, not copied).
- **Version labels:** `appConfig.versions` (`apps/src/config/app.config.ts`), filtered by `getVersions()` in `VersionsDropdown`.
- **Scenario labels:** `appConfig.scenarios` (`app.config.ts`), filtered by `getScenarios()` in the `scenarioOptions` of `EmissionScenariosControl`.
- **Threshold labels and values:** the `thresholds` key of each variable config.
- **Region values:** `InteractiveRegionOption` (`apps/src/types/climate-variable-interface.ts`), filtered per variable.
- **Frequency display modes:** `FrequencyDisplayModeOption` (`climate-variable-interface.ts`).

One example option set per field:

| Field               | Example options                                                                                                            | Example URL value                                                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Versions            | "CMIP5", "CMIP6"                                                                                                           | `&ver=cmip6`                                                                                                                                                                        |
| Threshold Values    | "> 30", "> 35", "> 40" (Humidex)                                                                                           | `&th=HXmax35`                                                                                                                                                                       |
| Return Periods      | "1-in-5 year" to "1-in-50 year"                                                                                            | `&th=rl5tasmax`                                                                                                                                                                     |
| Emissions Scenarios | "SSP1-2.6", "SSP2-4.5", "SSP3-7.0", "SSP5-8.5"                                                                             | `&scen=ssp245`                                                                                                                                                                      |
| Interactive Regions | "Grid Cells", "Census Subdivisions", "Health Regions", "Watersheds"                                                        | `&region=gridded_data`, or `&region=...`: `census`, `health`, `watershed`                                                                                                             |
| Frequencies         | "Annual", the twelve months, the four seasons                                                                              | `&freq=ann`, or `&freq=...`: `jan` to `dec`, `spring`, `summer`, `fall`, `winter`. Read on dev-en, 2026-10-29                                                                       |
| S2D Frequencies     | "Monthly", "Seasonal (3 months)", "Decadal (5 years; Jan-Dec)", "Decadal (5 years; May-Sep)", "Decadal (5 years; Nov-Mar)" | `&freq=months`, or `&freq=...`: `seasons`, `decadal-ann`, `decadal-may-sep`, `decadal-nov-mar`. A decadal pick also adds its 1st available range `&dateRange=2026-01-01,2030-12-31` |
| Forecast Types      | "Expected Conditions", "Unusual Conditions"                                                                                | `&fcastType=expected`, or `&fcastType=...`:`unusual`                                                                                                                                |
| Forecast Display    | "Forecast", "Climatology"                                                                                                  | `&fcastDisp=forecast`, or `&fcastDisp=...`: `climatology`                                                                                                                           |

Other threshold values look like `> 27 ºC` (`txgt_27`) and `>= 10 mm` (`r10mm`). Return period values start with `rl`, and only `&var=return_level...` variables offer them.

### Versions and Scenarios

S2D has no version. Except for one variable, the versions are `CMIP6` (`&ver=cmip6`) and `CMIP5` (`&ver=cmip5`). The version decides the available Emissions Scenarios (`&scen=`):

- Version "`CMIP5`"
    - Scenario identifiers start with "`rcp`":
        - "`RCP 4.5`" (`&scen=rcp45`)
        - "`RCP 2.6`" (`&scen=rcp26`)
        - "`RCP 8.5`" (`&scen=rcp85`)
- Version "`CMIP6`"
    - Scenario identifiers start with "`ssp`":
        - "`SSP1-2.6`" (`&scen=ssp126`)
        - "`SSP2-4.5`" (`&scen=ssp245`)
        - "`SSP3-7.0`" (`&scen=ssp370`)
        - "`SSP5-8.5`" (`&scen=ssp585`)
- Version "`AHCCD`"
    - `appConfig.versions` defines it, with `value: "ahccd"` (`app.config.ts`). No variable config on `main` lists it in `versions`.
