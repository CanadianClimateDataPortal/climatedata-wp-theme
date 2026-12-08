Source: a read-only field report written on 2026-12-04 against the '`CLIM-1508: SPIKE Path-A`' self-contained commit of this branch.
Snapshot date: 2026-12-04
Trimmed: one "Unverified" item cut (Path A and EDGE-1 are now defined in PATH-A.md and CONFIRMED-CODES.md); the suggested order marked as a proposal.

# Map sidebar field inventory (CLIM-1508)

**Scope.** I read the code on branch `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A` at the '`CLIM-1508: SPIKE Path-A`' self-contained commit, and the working tree is clean. All paths are relative to `apps/src/`, and every line number comes from a single-file read. I wrote no files and ran no git command that writes. I ran one test file: `vitest run src/lib/clim1508/resolve-version-field.test.ts` passes 10/10.

**The done pattern (`ver`), for reference.** It has four parts:
- `resolveVersionField(variable, picked)` is a pure resolver (`lib/clim1508/resolve-version-field.ts:49-78`). It returns `not-applicable` (no variable, or no versions, lines 53-56), `selected` (the pick equals the version in effect, lines 65-71), or `defaulted` (lines 73-77). "In effect" means `getVersion() ?? options[0]` (line 63).
- `useVersionField()` reads `state.whatIsCurrentlySelectedByUser.global.ver` and memoizes the resolver (`hooks/use-version-field.ts:17-29`).
- The parent decides visibility from the view (`components/sidebar-inner-projection.tsx:26`).
- The control dispatches `userPickedField({field:'ver', value})` and then the legacy setter (`components/sidebar-menu-items/versions-dropdown.tsx:37-55`). `value={field.value}` is at line 63.
- On the slice side, `ver` is seeded from the URL at store init (`features/what-is-currently-selected-by-user.ts:126-134, 172-178`). It is written by `userPickedField` (lines 141-144 and 193-195), and cleared when an `updateClimateVariable` payload sets `version` to null (lines 199-208). That null comes from the Download step reset: `lib/download/build-reset-payload-for-steps-after.ts:27`, dispatched at `context/download-provider.tsx:143`.

**Shared facts used in every section below:**
- **Selection intent.** `captureSelectionIntent` is applied automatically by `components/ui/dropdown.tsx:118-122` and `components/ui/radio-group.tsx:122-126` when `SectionContext === 'map'` (dropdown line 48, radio-group line 82). It is applied by hand in `components/frequency-select.tsx:69-72` and `components/sidebar-menu-items/colour-scheme-dropdown.tsx:99-117`. Checkboxes and sliders never get it.
- **`defaultValue` is dropped.** `Dropdown` never destructures `defaultValue` (`components/ui/dropdown.tsx:32-43`), so a `defaultValue` prop has no effect.
- **The writer's "default" is the static config entry** (`lib/url-params/build-map-url-params.ts:174-178`). Across `config/climate-variables.config.ts`, a grep for static keys finds:
  - no static `version`, `scenario`, `interactiveRegion`, `dataValue`, `colourScheme`, `colourType`, `averagingType`, `forecastType` or `forecastDisplay`;
  - `frequency` once, only in `test_variable` (line 57);
  - `dateRange` once, `allowance` (line 1877);
  - `defaultDateRange` seven times;
  - `threshold` 38 times.

  So "written when different from the default" means, in practice, **written whenever the field is stored**, for every simple field. The grep would miss keys set through a spread or a shared constant.
- **What `userPickedField` accepts.** Its `field` is typed `keyof UserInterfaceVisibleGlobal` (`features/what-is-currently-selected-by-user.ts:141-144`). Map-group fields (`lat`, `lng`, `zoom`, `region`) cannot use it as it stands.
- **`setClimateVariable` / `updateClimateVariable` called directly, outside the provider:**
  - `hooks/use-url-sync.ts:278` and `:443`
  - `context/download-provider.tsx:117` and `:143`
  - `hooks/use-download-url-sync.ts:137` and `:141`

  These bypass the provider setters, so a listener keyed on a setter would not see them.

---

## Summary table

| Field | URL param | Getter | Setter | Component | Visibility source | Path A difficulty | Key trap |
|---|---|---|---|---|---|---|---|
| var | `VARIABLE_ID` `var` (tracked) | `getId()` | `selectClimateVariable` | `VariablesPanel` / `variable-radio-cards.tsx` | always (`app-sidebar.tsx:101`) | high | Required value; the switch runs the whole carry-over; the slice never stores it |
| dataset | `DATASET` `dataset` (tracked, null keys) | none | map-slice `setDataset` | `DatasetsPanel` (`datasets.tsx`) | always (`app-sidebar.tsx:100`) | high | Already mirrored by `extraReducers`, which records bootstrap too; a user pick also selects the first variable |
| ver | `VERSION` `ver` (tracked) | `getVersion()` | `setVersion` | `versions-dropdown.tsx` | `useVersionField().view` (`sidebar-inner-projection.tsx:26`) | done | Resets `scen`, `cmp` and `cmpTo` |
| th | `THRESHOLD` `th` (tracked) | `getThreshold()` | `setThreshold` | `threshold-values-dropdown.tsx` | `getThresholds().length > 1` (`sidebar-inner-projection.tsx:28`) | low | URL value is not checked against the list; written whenever stored |
| scen | `SCENARIO` `scen` (tracked) | `getScenario()` | `setScenario` | `emission-scenarios-control.tsx` | `Object.keys(getScenariosConfig()).length > 0` (`:32`) | med-high | At HEAD, `value=` reads the window URL; default depends on version |
| cmp | `DO_COMPARE` `cmp` (tracked) | `getScenarioCompare()` | `setScenarioCompare` | checkbox in `emission-scenarios-control.tsx` | same as scen | medium | Boolean in config, string `'1'` in the slice; unchecking also clears `cmpTo` |
| cmpTo | `COMPARE_TO` `cmpTo` (tracked) | `getScenarioCompareTo()` | `setScenarioCompareTo` | 2nd Dropdown in `emission-scenarios-control.tsx` | `getScenarioCompare()` (`:110`) | medium | No default (null); options exclude `scen`, and `scen` options exclude it |
| dateRange | `DATE_RANGE` `dateRange` (tracked) | `getDateRange()` | `setDateRange(dates, picked?)` | 3 projection sliders + S2D slider | `getDateRangeConfig() !== null` (`:44`) and branch | high | Array value; `dateRangePicked` flag; system writes through the user setter |
| fcastType | `FORECAST_TYPE` `fcastType` (tracked) | `getForecastType()` | `setForecastType` | `forecast-type-dropdown-s2d.tsx` | S2D sidebar (`app-sidebar.tsx:104`) | low | Base getter defaults it for every variable |
| fcastDisp | `FORECAST_DISPLAY` `fcastDisp` (tracked) | `getForecastDisplay()` | `setForecastDisplay` | `forecast-display-dropdown-s2d.tsx` | S2D sidebar | low-med | Drives mask disable, decadal time-period hide, release date |
| freq | `FREQUENCY` `freq` (tracked) | `getFrequency()` (S2D override) | `setFrequency` | `frequencies-dropdown.tsx` → `FrequencySelect`; `frequencies-dropdown-s2d.tsx` | `sidebar-inner-projection.tsx:38-42` and FrequencySelect `hasOptions` | high | Default depends on the app section; the effect writes a system default through the user setter |
| lat/lng/zoom | `LATITUDE`/`LONGITUDE`/`ZOOM_LEVEL` (tracked, null keys) | none | map-slice `setMapCoordinates` | none (map move, `map-events.ts:35-57`) | n/a | n/a (not a sidebar control) | Map group; `userPickedField` cannot take it |
| region | `INTERACTIVE_REGION` `region` (tracked, provisional) | `getInteractiveRegion()` | `setInteractiveRegion` | `interactive-region-select.tsx` | `getInteractiveMode() === 'region'` (`:35`) | med-high | Map group; the getter accepts `user` from the URL, which the Map options exclude; shared with Download |
| dataVal | `DATA_VALUE` `dataVal` (not tracked) | `getDataValue()` | `setDataValue` | `data-values-control.tsx` | `hasDelta()` (`app-sidebar.tsx:77,115`) | low-med | Default `'absolute'` lives in the component, not the getter |
| clr | `COLOUR_SCHEME` `clr` (not tracked) | `getColourScheme()` | `setColourScheme` | `map-colors-dropdown.tsx` → `colour-scheme-dropdown.tsx` | `getColourOptionsStatus()` (`app-sidebar.tsx:79,122`) | medium | `'default'` is a sentinel string; the `'default'` item renders only when the legend has loaded |
| clrType | `COLOUR_TYPE` `clrType` (not tracked) | `getColourType()` (sea-level override) | `setColourType` | radio group in `map-colors-dropdown.tsx` | `clr` set and `!== 'default'` (`:44`) | medium | Derived from `clr`; sea level ignores the pick; the component fallback is dead |
| avg | `AVERAGING_TYPE` `avg` (not tracked) | `getAveragingType()` | `setAveragingType` | none in Map (Download only) | n/a in Map | n/a | URL pass-through only; lost on variable change |
| dataOpacity / labelOpacity | `DATA_OPACITY` / `LABEL_OPACITY` (not tracked) | none (map slice) | map-slice `setOpacity` | `ui/layer-opacities.tsx` | always; `mapData` hidden in station mode | n/a (already has a picked flag) | `opacityPicked` is the existing "picked" pattern |
| maskLowSkill | `LOW_SKILL_MASKED` `maskLowSkill` (not tracked) | none (map slice) | map-slice `setLowSkillVisibility` | `mask-low-skill-control-s2d.tsx` | S2D sidebar; disabled when not forecast | low | Boolean; written only as `0` |
| period | `PERIOD` `period` (not tracked) | n/a | n/a | none | n/a | n/a | Legacy, read only, never written |

`URL_PARAM_DESCRIPTORS` is at `lib/clim1508/climate-variable-map.ts:251-326`. It tracks `var`, `th`, `scen`, `cmp`, `cmpTo`, `dateRange`, `fcastType`, `fcastDisp`, `region`, `ver` and `freq` with config and getter keys. It lists `dataset`, `lat`, `lng` and `zoom` with `null` keys.

---

### var

1. **URL parameter.** `URL_PARAMS.VARIABLE_ID = 'var'` (`lib/url-params/param-names.ts:14`). Tracked as `configKey:'id'`, `getter:'getId'` (`climate-variable-map.ts:252-255`).
2. **Config and getter.** Config key `id`. `getId(): return this._config.id` (`lib/climate-variable-base.ts:124-126`). No fallback, no subclass override.
3. **Default.** No variable-level default. At bootstrap with no URL, it is the first variable of the first dataset (`hooks/use-url-sync.ts:410-443`). It also falls to the first variable when a dataset is picked (`components/sidebar-menu-items/datasets.tsx:104-107`) or when the URL variable did not resolve (`datasets.tsx:148-160`). It depends on the dataset and on the WordPress variable list.
4. **Setter.** `selectClimateVariable(variable, dataset?)` (`context/climate-variable-provider.tsx:365-733`). It builds `newData` from the static config plus `postId`, `title` and `datasetType` (lines 373-378), runs every carry-over block, then `dispatch(setClimateVariable(newData))` (line 722). There is no early return. It throws when the id is unknown (line 724).
5. **Carry-over.** It is the source of carry-over, not a target: lines 387-617 carry the other fields across.
6. **URL read.** `ClimateVariables.find(config.id === varId)` (`use-url-sync.ts:519-521`). It runs only when a dataset resolved (line 509). The id is not checked against that dataset's variable list. An unknown id sets nothing.
7. **URL write.** Always written when `id` is truthy (`build-map-url-params.ts:44-47`). Bootstrap also writes it directly (`use-url-sync.ts:447`).
8. **Component and visibility.**
   - `VariablesMenuItem` (`components/app-sidebar.tsx:101`) opens `VariablesPanel` (`app-sidebar.tsx:166-169`, `selected={selectedVariable}`).
   - `selectedVariable` is local React state, re-synced from `climateVariable.getId()` (`app-sidebar.tsx:47-69`).
   - The card's selection is `selected={Boolean(selected && selected.id === item.id)}` (`components/variable-radio-cards.tsx:149`).
   - No `captureSelectionIntent`. Always visible.
9. **Applicability.** Always applicable. The option list depends on the dataset.
10. **Traps.**
    - `var` is a `RequiredSelectedValue` (`climate-variable-map.ts:351-355`): never null past bootstrap.
    - The slice initializes it to `''` (`features/what-is-currently-selected-by-user.ts:95`), and no reducer ever writes it.
    - A variable switch is the most cross-field action in the app (all of item 5).
    - The "selected" card is local state, not the store.

### dataset

1. **URL parameter.** `DATASET = 'dataset'` (`param-names.ts:30`). It has a descriptor with `configKey:null` and `getter:null` (`climate-variable-map.ts:296-305`).
2. **Config and getter.** None on the variable. The value lives in `state.map.dataset`, a `TaxonomyData`, and the URL carries `term_id`.
3. **Default.** The first dataset from `fetchTaxonomyData('datasets','map')` (`use-url-sync.ts:390-394`, `datasets.tsx:128-137`).
4. **Setter.** Map-slice `setDataset` (`features/map/map-slice.ts:105-110`). It also clears `variableList`. A user pick runs `handleDatasetSelect` (`datasets.tsx:86-114`), which calls `onSelect` (that is `dispatch(setDataset)`, `app-sidebar.tsx:160-164`) and then `selectClimateVariable(variables[0])` (`datasets.tsx:104-107`).
5. **Carry-over.** None. The dataset only feeds `datasetType` into the new variable (`climate-variable-provider.tsx:377`).
6. **URL read.** `parseInt` and a match against the fetched list. An unknown or invalid value falls back to the first dataset (`use-url-sync.ts:369-401`).
7. **URL write.** Always, when `term_id` is set (`build-map-url-params.ts:129-132`).
8. **Component and visibility.**
   - `DatasetsMenuItem` (`app-sidebar.tsx:100`) opens `DatasetsPanel` (`app-sidebar.tsx:158-165`).
   - Each item has `selected={Boolean(selected && item.term_id === selected.term_id)}` (`datasets.tsx:190`).
   - Always visible. No `captureSelectionIntent`.
9. **Applicability.** Always.
10. **Traps.**
    - Already mirrored in the selection slice by `builder.addCase(setDataset, …)` (`what-is-currently-selected-by-user.ts:185-191`). That case also fires on the bootstrap dispatches (`use-url-sync.ts:384, 392, 417`), so it records system resolutions as well as picks. The comment at lines 181-184 says so.
    - `datasetType` changes the applicability of other fields: on `RasterAnalyzeClimateVariable`, the `ahccd` type empties versions, scenarios, the date range config and the averaging options (`lib/raster-analyze-climate-variable.ts:19-25, 62-70, 85-87`).

### ver (done; listed for completeness)

1. **URL parameter.** `VERSION = 'ver'` (`param-names.ts:15`). Tracked (`climate-variable-map.ts:288-291`).
2. **Config and getter.** Config key `version`. `getVersion(): return this._config.version || this.getVersions()?.[0] || null;` (`climate-variable-base.ts:154-156`). `getVersions()` has these overrides:
   - `lib/raster-precalculated-climate-variable.tsx:70-77`: falls back to `["cmip6","cmip5"]`.
   - `lib/raster-analyze-climate-variable.ts:19-21`: `[]` for `ahccd`.
   - `lib/return-period-climate-variable.tsx:13-16`: `?? ["cmip6"]`.
   - `lib/station-climate-variable.ts:22-26`.
   - `lib/station-data-climate-variable.tsx:67-73`: `[]` and `getVersion()` returns null.
3. **Default.** The first entry of `getVersions()`. It depends on the class and on `datasetType`.
4. **Setter.** `setVersion` (`climate-variable-provider.tsx:742-766`). Early return `if (!currentData || currentData.version === version) return;` (line 746). Side effect: it clears `scenario` when the new version does not list it (lines 755-761).
5. **Carry-over.** Lines 398-416. The previous version is kept if offered. When no version was stored and a scenario was, the shown version is kept if it is the only way to keep that scenario.
6. **URL read.** Raw copy: `newConfig.version = params.get(...) || undefined` (`use-url-sync.ts:170-171`). Not validated.
7. **URL write.** In `simpleConfigurations` (`build-map-url-params.ts:95`), compared against the static default (none exists), so it is written whenever stored.
8. **Component and visibility.** `VersionsDropdown` (`versions-dropdown.tsx`), `value={field.value}` (line 63), with `captureSelectionIntent` through `Dropdown`. The parent shows it when the view is not `not-applicable` (`sidebar-inner-projection.tsx:26`, rendered at line 50).
9. **Applicability.** Hidden when `getVersions()` is empty: station data, AHCCD analyze, or a config with an empty list.
10. **Traps.**
    - The control resets `cmp` and `cmpTo` unless the picked value was the one already shown (`versions-dropdown.tsx:43-54`).
    - `setVersion` silently drops the scenario.
    - Download shares `setVersion` (`components/download/ui/version-download-fields.tsx:24-37`).
    - The Download step reset clears the pick.

### th

1. **URL parameter.** `THRESHOLD = 'th'` (`param-names.ts:16`). Tracked (`climate-variable-map.ts:256-259`).
2. **Config and getter.** Config key `threshold`, options in `thresholds`. `getThreshold(): return this._config.threshold || this._config.thresholds?.[0]?.value || null;` (`climate-variable-base.ts:162-164`). No subclass override.
3. **Default.** The static `threshold` (38 config entries), else the first entry of `thresholds`. It depends on the variable only.
4. **Setter.** `setThreshold` dispatches `updateClimateVariable({threshold})` (`climate-variable-provider.tsx:812-821`). No early return, no side effect.
5. **Carry-over.** Lines 505-524. It maps old value → label through the old variable, then label → new value (`thresholdValueForSameLabel`, `lib/utils.ts:229-…`).
6. **URL read.** Copied only if the variable has `thresholds` or `threshold` (`use-url-sync.ts:172-176`). The value is **not** checked against the list.
7. **URL write.** `if (climateData.threshold && (defaultConfig?.thresholds || defaultConfig?.threshold))` (`build-map-url-params.ts:49-53`). Not compared with the default, so `th` is written for every variable whose static config has a `threshold`. Bootstrap also writes it (`use-url-sync.ts:449-451`).
8. **Component and visibility.** `ThresholdValuesDropdown` (`threshold-values-dropdown.tsx:30-38`), `value={climateVariable?.getThreshold() ?? undefined}`, `onChange={setThreshold}`, with `captureSelectionIntent` through `Dropdown`. The parent: `showThreshold = climateVariable && climateVariable.getThresholds() && climateVariable.getThresholds().length > 1;` (`sidebar-inner-projection.tsx:28`). Projection sidebar.
9. **Applicability.** Hidden with zero or one entries in `thresholds`, for example `allowance`, which has a static `threshold` and no `thresholds`. The options change per variable.
10. **Traps.**
    - An unvalidated URL value shows as a value outside the options; the same shape as `ver` (see the doc comment of `resolveVersionField`, `lib/clim1508/resolve-version-field.ts` lines 38-41).
    - The label becomes "Return Periods" for `ReturnPeriodClimateVariable` (`threshold-values-dropdown.tsx:18,34`).
    - Download shares `setThreshold` (`components/download/ui/threshold-select.tsx:14,36-37`).
    - The closest field to the `ver` pattern.

### scen

1. **URL parameter.** `SCENARIO = 'scen'` (`param-names.ts:18`). Tracked (`climate-variable-map.ts:260-263`).
2. **Config and getter.** Config key `scenario`, options under `scenarios[version]`. `getScenario()`: `if (currentScenario && this.getScenarios().includes(currentScenario)) return currentScenario; return this.getDefaultScenario();` (`climate-variable-base.ts:177-187`). `getDefaultScenario` calls `resolveDefaultScenario(version, scenarios)`: preferred `cmip5→rcp45` and `cmip6→ssp245`, then the `-p50` variant, then `scenarios[0]` (lines 49-52, 83-102, 202-206). `getScenarios()` follows the current version (lines 170-175). Overrides:
   - `raster-precalculated-climate-variable.tsx:79-95`: default scenario config.
   - `raster-analyze-climate-variable.ts:85-87`: `[]` for `ahccd`.
   - `s2d-climate-variable.ts:243-245`: always `[]`.
   - `station-climate-variable.ts:28-32`: `{}` fallback.
3. **Default.** Depends on **version** (another field) and on `datasetType`.
4. **Setter.** `setScenario` dispatches `updateClimateVariable({scenario})` (`climate-variable-provider.tsx:779-788`). No early return, no side effect. `setVersion` clears the scenario (lines 755-761).
5. **Carry-over.** Lines 418-424: kept if the new variable lists it. The version block at 398-416 can pick a version just to keep it.
6. **URL read.** Raw copy (`use-url-sync.ts:196-197`).
7. **URL write.** `if (climateData.scenario) params.set(...)` (`build-map-url-params.ts:55-57`). It writes the **stored raw** value, not compared with the default. A URL `scen` that is invalid for the version stays in the URL while the getter shows the default.
8. **Component and visibility.** `EmissionScenariosControl` (`emission-scenarios-control.tsx:82-93`).
   - **At HEAD:** `defaultValue={climateVariable?.getScenario() ?? undefined}` (line 90) and `value={paramsExample?.toObject()?.scenario}` (line 91). `paramsExample` is parsed from `window.location.href` during render (line 35). `const scen = 'ssp370'` (line 37) is unused.
   - **At merge base `46e540e0`:** `value={climateVariable?.getScenario() ?? undefined}`.
   - The HEAD form is the branch's work-in-progress illustration, not baseline behaviour.
   - Options are `appConfig.scenarios` filtered by `getScenarios()` (lines 63-65), and also exclude the current `getScenarioCompareTo()` (lines 87-89). `captureSelectionIntent` applies through `Dropdown`.
   - Parent: `scenariosConfig = climateVariable?.getScenariosConfig() ?? {}`, `showEmissionScenariosControl = Object.keys(scenariosConfig).length > 0` (`sidebar-inner-projection.tsx:31-32`). Projection sidebar.
9. **Applicability.** Absent when the scenario config is empty (station without scenarios, S2D, which uses the other sidebar). The options change with the version.
10. **Traps.**
    - The HEAD `value=` reads the URL, not the store. `defaultValue` is dropped by `Dropdown` (`ui/dropdown.tsx:32-43`). The window URL is rewritten 300 ms after a change (`use-url-sync.ts:109-132`). So with no `scen` in the URL, the control gets `value={undefined}`.
    - Visibility tests the keys of `getScenariosConfig()`, not `getScenarios()` for the current version (see Unverified about AHCCD).
    - The sea-level scenario `rcp85plus65-p50` forces the date range to 2100 and disables the slider (`time-periods-control-for-sea-level.tsx:22-23, 49-58, 116, 123`).

### cmp

1. **URL parameter.** `DO_COMPARE = 'cmp'` (`param-names.ts:19`). Tracked (`climate-variable-map.ts:264-267`). Encoding: `'1'` when true, absent when false (`climate-variable-map.ts:403-407`).
2. **Config and getter.** Config key `scenarioCompare` (boolean). `getScenarioCompare(): return this._config.scenarioCompare ?? false;` (`climate-variable-base.ts:217-220`). No override.
3. **Default.** `false`, for every variable.
4. **Setter.** `setScenarioCompare` dispatches `updateClimateVariable({scenarioCompare})` (`climate-variable-provider.tsx:790-799`). No guard.
5. **Carry-over.** Lines 426-446. Kept only together with a valid `cmpTo` (`scenarioCompareToOfferedBy`, `lib/utils.ts:281-291`).
6. **URL read.** `newConfig.scenarioCompare = params.get('cmp') === '1'` (`use-url-sync.ts:198-199`).
7. **URL write.** Gated: `if (climateData.scenarioCompare === true) params.set('cmp','1')` (`build-map-url-params.ts:59-66`).
8. **Component and visibility.** A `Checkbox` with `checked={climateVariable?.getScenarioCompare() ?? false}` and `onCheckedChange={handleCompareChange}` (`emission-scenarios-control.tsx:96-101`). The handler calls `setScenarioCompare`, then `setScenarioCompareTo(null)` when unchecked, then `clearTransformedLegendEntry()` (lines 67-77). No `captureSelectionIntent`, because it is a checkbox. Visible with the scenario control.
9. **Applicability.** Same as `scen`.
10. **Traps.**
    - The value is not a string: the slice slot is `UserSelectedValue` (`climate-variable-map.ts:359`) and the slice comment says `'1'` (`what-is-currently-selected-by-user.ts:74`).
    - Unchecking is an "un-pick" that equals the default. You must decide whether the slice stores `null` or a false marker.
    - Hidden resets: the version change clears it (`versions-dropdown.tsx:53`), and unchecking clears `cmpTo`.
    - The trio rule (`cmp=1` needs `scen` and `cmpTo`) is stated as a validation function in the slice comment (lines 313-318), not implemented.

### cmpTo

1. **URL parameter.** `COMPARE_TO = 'cmpTo'` (`param-names.ts:20`). Tracked (`climate-variable-map.ts:268-271`).
2. **Config and getter.** Config key `scenarioCompareTo`. `getScenarioCompareTo()`: returns the stored value only if `this.getScenarios().includes(...)`, else `null` (`climate-variable-base.ts:222-230`).
3. **Default.** None (null). Validity depends on the version.
4. **Setter.** `setScenarioCompareTo(scenarioCompareTo: string | null)` dispatches `updateClimateVariable({scenarioCompareTo})` (`climate-variable-provider.tsx:801-810`).
5. **Carry-over.** Lines 431-446, together with `cmp`. Must differ from the new main scenario.
6. **URL read.** Raw, only when `cmp === '1'` (`use-url-sync.ts:200-201`).
7. **URL write.** Only inside the `cmp` branch, the raw stored value (`build-map-url-params.ts:62-64`).
8. **Component and visibility.** A second `Dropdown` rendered when `climateVariable?.getScenarioCompare()` is true (`emission-scenarios-control.tsx:110-119`). `value={climateVariable?.getScenarioCompareTo() ?? undefined}`. Options exclude `getScenario()`. `captureSelectionIntent` applies through `Dropdown`.
9. **Applicability.** Absent unless `cmp` is checked. The options change with the version and with `scen`.
10. **Traps.**
    - There is no default, so a "defaulted" view means empty or placeholder.
    - Mutual exclusion with `scen`: each list filters out the other's value.
    - Cleared by the version change and by unchecking.

### dateRange

1. **URL parameter.** `DATE_RANGE = 'dateRange'` (`param-names.ts:26`). Tracked (`climate-variable-map.ts:272-275`). Encoding `start,end`. The legacy `PERIOD` is read too (see period).
2. **Config and getter.** Config keys `dateRange`, `defaultDateRange`, `dateRangeConfig`, `isTimePeriodARange` and `dateRangePicked`.
   - `getDateRange(): return this._config.dateRange ?? this.getDefaultDateRange();` (`climate-variable-base.ts:351-353`).
   - `getDefaultDateRange(): return this._config.defaultDateRange ?? ["2040","2070"];` (lines 355-360).
   - Overrides:
     - `station-data-climate-variable.tsx:79-93`: day-based config and default.
     - `sea-level-climate-variable.tsx:12-18`: `min` depends on the version, `2020` for cmip6 else `2006`.
     - `raster-analyze-climate-variable.ts:23-25`: null for `ahccd`.
     - `raster-precalculated-climate-variable.tsx:157-165`: `{1950, 2100, 30}` fallback.
     - `station-climate-variable.ts:57-61`.
3. **Default.** Static `defaultDateRange` (7 entries: `average_wet_day_precipitation_intensity`, `cold_spell_days`, `days_above_tmax_and_tmin`, `degree_days_exceedance_date`, `heat_wave_index`, `maximum_consecutive_wet_days`, `sea_level`), else `["2040","2070"]`. `allowance` instead has a static `dateRange` (config line 1877). The range bounds depend on the version (sea level) and on `datasetType`.
4. **Setter.** `setDateRange(dates, picked?)` dispatches `updateClimateVariable({dateRange, ...(picked !== undefined && {dateRangePicked: picked})})` (`climate-variable-provider.tsx:918-928`). Every projection slider also dispatches map-slice `setTimePeriodEnd`. That is duplicate state (`map-slice.ts:68, 130-132`).
5. **Carry-over.** S2D→S2D keeps `dateRange` with `dateRangePicked` (lines 526-555). Projection→projection keeps it when `dateRangeOfferedBy` accepts it (lines 557-580, `lib/utils.ts:250-…`).
6. **URL read.** `dateRangeStr.split(',')`, `dateRangePicked = true`, and `setTimePeriodEnd([end])` (`use-url-sync.ts:217-230`). Not validated against the config. Otherwise the legacy `period` (lines 231-243).
7. **URL write.**
   - S2D: suppressed unless `dateRangePicked` (`build-map-url-params.ts:70-72`).
   - Otherwise written when `join(',') !== defaultConfig?.dateRange?.join(',')` (lines 73-83).
   - The comparison is with the static `dateRange`, **not** `defaultDateRange`. So for every variable except `allowance`, a stored range is always written, even one equal to its `defaultDateRange`.
8. **Components and visibility.**
   - Parent: `showTimePeriodsControl = climateVariable?.getDateRangeConfig() !== null;` and `isTimePeriodsControlRanged = climateVariable?.isTimePeriodARange();` (`sidebar-inner-projection.tsx:44-45`).
   - It branches on `getId() === 'sea_level'` → `TimePeriodsControlForSeaLevel`, else ranged → `TimePeriodsControl`, else `TimePeriodsControlSingle` (lines 75-85).
   - Slider values:
     - `time-periods-control.tsx:30-34`: `[Number(dateRange[1])]`, with fallbacks to `timePeriodEnd` and `"2070"`.
     - `time-periods-control-single.tsx:46-50`.
     - `time-periods-control-for-sea-level.tsx:37-41`: forced to 2100 for the enhanced scenario.
   - S2D: `TimePeriodsControlS2D` (`sidebar-inner-s2d.tsx:68-72`). It computes the selected period from `findPeriodIndexForDateRange` (`time-periods-control-s2d.tsx:105-123`) and is hidden for decadal climatology (lines 125-127, 209+).
   - Sliders, so no `captureSelectionIntent`.
9. **Applicability.**
   - Absent when `getDateRangeConfig()` is null.
   - Shape: range or single year (`isTimePeriodARange`, default true, `climate-variable-base.ts:362-364`).
   - Bounds change with the version (sea level).
   - Disabled for scenario `rcp85plus65-p50`.
   - S2D periods change with `freq` and are hidden for `fcastDisp=climatology` with a decadal `freq`.
10. **Traps.**
    - The value is an array, not a string.
    - There is already a "picked" flag (`dateRangePicked`), and the URL read sets it to true for every class.
    - System writes go through the user setter:
      - S2D snaps the range with `picked=false` or unchanged (`time-periods-control-s2d.tsx:170-188`).
      - Sea level forces 2100 (`time-periods-control-for-sea-level.tsx:49-58`).
    - Three projection components plus one S2D component, chosen by id.
    - Duplicate `timePeriodEnd` state in the map slice.
    - When `climateVariable` is null, `undefined !== null` makes `showTimePeriodsControl` true.

### fcastType

1. **URL parameter.** `FORECAST_TYPE = 'fcastType'` (`param-names.ts:27`). Tracked (`climate-variable-map.ts:276-279`).
2. **Config and getter.** Config key `forecastType`. `getForecastType(): return this._config.forecastType ?? ForecastTypes.EXPECTED;` (`climate-variable-base.ts:594-596`). No override.
3. **Default.** `EXPECTED`, from the base class, for **every** variable, S2D or not.
4. **Setter.** `setForecastType` dispatches `updateClimateVariable({forecastType})` (`climate-variable-provider.tsx:1068-1077`).
5. **Carry-over.** Lines 484-503: copied only when the new variable is S2D.
6. **URL read.** Validated with `assertIsForecastType`. An invalid value is silently dropped (`use-url-sync.ts:245-259`).
7. **URL write.** Simple list (`build-map-url-params.ts:88`). Written whenever stored.
8. **Component and visibility.** `ForecastTypeDropdownS2D` (`forecast-type-dropdown-s2d.tsx:34-50`), `value = climateVariable?.getForecastType() ?? ForecastTypes.EXPECTED` (the `??` is dead, because the getter never returns null). `captureSelectionIntent` applies through `Dropdown`. Rendered unconditionally in `SidebarInnerS2D` (`sidebar-inner-s2d.tsx:43-47`). That sidebar is chosen by `isS2DVariable ? <SidebarInnerS2D/> : <SidebarInnerProjection/>` (`app-sidebar.tsx:104-108`), where `isS2DVariable = climateVariable instanceof S2DClimateVariable` (`hooks/use-s2d.ts:59-60`).
9. **Applicability.** S2D variables only. Fixed options.
10. **Traps.**
    - The base getter answers for non-S2D variables too, so `fromClimateVariable` emits `fcastType` for any variable (the console sample at `climate-variable-provider.tsx:314`). A Path A resolver must gate applicability on S2D, not on the getter.
    - `key` is a constant (`ForecastTypeField.key`), so there is no remount per variable.

### fcastDisp

1. **URL parameter.** `FORECAST_DISPLAY = 'fcastDisp'` (`param-names.ts:28`). Tracked (`climate-variable-map.ts:280-283`).
2. **Config and getter.** `getForecastDisplay(): return this._config.forecastDisplay ?? ForecastDisplays.FORECAST;` (`climate-variable-base.ts:598-600`).
3. **Default.** `FORECAST`, from the base class, for every variable.
4. **Setter.** `setForecastDisplay` (`climate-variable-provider.tsx:1079-1088`). No side effect in the setter.
5. **Carry-over.** Lines 484-503, S2D target only.
6. **URL read.** `assertIsForecastDisplay`. An invalid value is dropped (`use-url-sync.ts:261-275`).
7. **URL write.** Simple list (`build-map-url-params.ts:89`). Written whenever stored.
8. **Component and visibility.** `ForecastDisplayDropdownS2D` (`forecast-display-dropdown-s2d.tsx:33-49`), `value = getForecastDisplay() ?? FORECAST` (dead `??`). `captureSelectionIntent` applies through `Dropdown`. S2D sidebar (`sidebar-inner-s2d.tsx:51-53`).
9. **Applicability.** S2D only.
10. **Traps.** Cross-field effects outside the setter:
    - the "Mask Low Skill" checkbox is disabled when not `FORECAST` (`mask-low-skill-control-s2d.tsx:29-30, 43`);
    - the time-period control is hidden for climatology with a decadal frequency (`time-periods-control-s2d.tsx:125-127`);
    - `S2DReleaseDate` shows only for forecast (`app-sidebar.tsx:44-46, 137-139`).

### freq

1. **URL parameter.** `FREQUENCY = 'freq'` (`param-names.ts:17`). Tracked (`climate-variable-map.ts:292-295`).
2. **Config and getter.** Config keys `frequency` and `frequencyConfig`.
   - `getFrequency(): return this._config.frequency ?? null;` (`climate-variable-base.ts:293-295`).
   - S2D: `return super.getFrequency() ?? S2DFrequencyTypes.SEASONAL;` (`s2d-climate-variable.ts:85-87`).
   - `getFrequencyConfig` overrides:
     - `raster-precalculated-climate-variable.tsx:108-116`;
     - `raster-analyze-climate-variable.ts:51-60`;
     - `return-period-climate-variable.tsx:36-41`;
     - `station-climate-variable.ts:46-55`: all `NONE` fallback;
     - `station-data-climate-variable.tsx:75-77`: null.
3. **Default.** The projection getter has **no default** (null). The default is computed in the component: `climateVariable?.getFrequency() ?? getDefaultFrequency(frequencyConfig, section)` (`frequencies-dropdown.tsx:22-23`). `getDefaultFrequency` (`lib/utils.ts:157-191`) depends on the **app section** (`'map'` / `'download'`) through `isFrequencyEnabled` (lines 144-155). S2D: `SEASONAL` from the getter.
4. **Setter.** `setFrequency` dispatches `updateClimateVariable({frequency})` (`climate-variable-provider.tsx:867-876`).
5. **Carry-over.** Projection↔projection only, when `isFrequencyOffered(frequencyConfig, section, previous)` holds (lines 460-482). S2D→S2D, when `isFrequencyTypeS2D` holds (lines 526-555).
6. **URL read.** Validated. S2D needs `isFrequencyTypeS2D`. Otherwise it is not `months` or `seasons`, and `isFrequencyOffered(..., section, ...)` must hold (`use-url-sync.ts:177-195`).
7. **URL write.** Simple list (`build-map-url-params.ts:96`). Only `test_variable` has a static `frequency`, so in practice it is written whenever stored. The S2D getter default is never stored, so it is not written.
8. **Components and visibility.**
   - Projection: `FrequenciesDropdown` → `FrequencySelect` (`frequencies-dropdown.tsx:33-41`, `value={defaultValue}`). `FrequencySelect` keeps a local `selectValue` state (`frequency-select.tsx:67`) and passes it to Radix `Select` (line 228). It attaches `captureSelectionIntent` against `selectValue` (lines 69-72).
   - Parent rule (`sidebar-inner-projection.tsx:37-42`):

     ```
     Object.keys(frequencyConfig).length > 0
       && (cfg[ANNUAL] !== NONE || cfg[MONTHLY] !== NONE
           || cfg[SEASONAL] !== NONE || cfg[ALL_MONTHS] !== NONE)
     ```

   - Second gate: `FrequencySelect` renders nothing when `!hasOptions` (`frequency-select.tsx:65, 222-223`).
   - S2D: `FrequenciesDropdownS2D` (`frequencies-dropdown-s2d.tsx:67-87`), `value = getFrequency() ?? S2DFrequencyTypes.MONTHLY` (dead `??`), `captureSelectionIntent` through `Dropdown`.
9. **Applicability.** Absent when every key is `NONE` or the config is empty. In the parent rule, a missing key counts as "not NONE". The options depend on the section. On S2D, changing `freq` changes the period list, and the S2D time control then re-snaps `dateRange`.
10. **Traps.**
    - The default depends on the app, not only the variable.
    - When `value` is `undefined`, `FrequencySelect`'s effect (`frequency-select.tsx:74-97`) picks a fallback and calls `onValueChange(selectValue)`. That is a system resolution sent through the user setter. In the Map it fires only when `getDefaultFrequency` returns undefined (see Unverified).
    - The option values `months` and `seasons` are group labels for projection but real values for S2D.
    - Download shares `FrequencySelect` and `setFrequency` (`components/download/step-additional-details.tsx:581-586`).

### lat / lng / zoom

1. **URL parameters.** `LATITUDE 'lat'`, `LONGITUDE 'lng'`, `ZOOM_LEVEL 'zoom'` (`param-names.ts:34-36`). Descriptors exist with null keys (`climate-variable-map.ts:306-323`).
2. **Config and getter.** None. The values live in `state.map.mapCoordinates` (`map-slice.ts:85-89`).
3. **Default.** `CANADA_CENTER` / `DEFAULT_ZOOM` (`map-slice.ts:85-89`). Bootstrap writes them (`use-url-sync.ts:453-458`).
4. **Setter.** Map-slice `setMapCoordinates` (`map-slice.ts:190-192`), dispatched on map move (`components/map-layers/map-events.ts:35-57`).
5. **Carry-over.** None.
6. **URL read.** All three are required. `parseFloat` / `parseInt` with a NaN check (`use-url-sync.ts:320-346`).
7. **URL write.** Always when set. `toFixed(5)` for lat and lng (`build-map-url-params.ts:147-151`). The change detector tolerates 0.0001 on lat and lng (`use-url-sync.ts:82-85`).
8. **Component.** No sidebar control. The map is the control.
9. **Applicability.** Always.
10. **Traps.**
    - The slice puts them in the `map` group (`what-is-currently-selected-by-user.ts:107-111`), which `userPickedField` cannot address.
    - Every pan or zoom would count as a "pick".
    - The slice comment says they are numbers stored as strings.

### region

1. **URL parameter.** `INTERACTIVE_REGION = 'region'` (`param-names.ts:21`). Tracked provisionally (`climate-variable-map.ts:284-287`). The classification is open (STATUS.md SQ-2; URL-VOCABULARY.md section 2.1; `traces.ts`, trace 12).
2. **Config and getter.** Config keys `interactiveRegion` and `interactiveRegionConfig`. `getInteractiveRegion()` (`climate-variable-base.ts:269-287`):

   ```ts
   if (this._config.interactiveRegion && interactiveRegionConfig?.[this._config.interactiveRegion])
     return this._config.interactiveRegion;
   // otherwise the first entry with a truthy display value
   ```

   `getInteractiveRegionConfig` overrides:
   - `raster-precalculated-climate-variable.tsx:97-106`;
   - `raster-analyze-climate-variable.ts:39-49`: includes `user: DOWNLOAD`;
   - `s2d-climate-variable.ts:94-98`.
3. **Default.** The first entry of `interactiveRegionConfig` with a truthy display value. The getter ignores the display mode.
4. **Setter.** `setInteractiveRegion` dispatches `updateClimateVariable({interactiveRegion})` (`climate-variable-provider.tsx:823-832`). Do not confuse it with the map-slice `setInteractiveRegion` (`map-slice.ts:127-129`). A grep finds no dispatcher for that one; it is legacy state (`map-slice.ts:66`).
5. **Carry-over.** Lines 448-458: kept if the new config has the key.
6. **URL read.** Raw cast: `params.get(...) as InteractiveRegionOption` (`use-url-sync.ts:203-204`).
7. **URL write.** Simple list (`build-map-url-params.ts:90`). Written whenever stored.
8. **Component and visibility.** `InteractiveRegionsMenuItem` → `InteractiveRegionSelect displayMode={MAP}` (`interactive-regions-menu-item.tsx:14-16`). Options are filtered to `ALWAYS` or `MAP` (`interactive-region-select.tsx:48-56`). `value={climateVariable?.getInteractiveRegion() ?? undefined}` (line 83). `captureSelectionIntent` applies through `Dropdown`. Parent: `showInteractiveRegionsMenuItem = climateVariable?.getInteractiveMode() === 'region'` (`sidebar-inner-projection.tsx:35`). `getInteractiveMode` is `'station'` for station classes and for AHCCD analyze (`station-climate-variable.ts:34-36`, `raster-analyze-climate-variable.ts:111-113`).
9. **Applicability.** Absent in station mode. The options depend on the variable and the app (MAP vs DOWNLOAD).
10. **Traps.**
    - **`region=user` in a Map URL** for a `RasterAnalyzeClimateVariable`: the reader copies `user` raw. The getter accepts it, because `user: 'download'` is truthy (`climate-variable-base.ts:273`). The Map options exclude it. So the dropdown value falls outside the options and the map uses `user`. That contradicts the slice note "region in map cannot have InteractiveRegionOption.USER" (`what-is-currently-selected-by-user.ts:86`).
    - Map-group field: `userPickedField` cannot take it.
    - Download shares the component and setter, adding an `onChange` (`components/download/raster-download-map.tsx:245-252`).

### dataVal (data value)

1. **URL parameter.** `DATA_VALUE = 'dataVal'` (`param-names.ts:22`). Not in `URL_PARAM_DESCRIPTORS`.
2. **Config and getter.** Config key `dataValue`. `getDataValue(): return this._config.dataValue ?? null;` (`climate-variable-base.ts:306-308`). No validation.
3. **Default.** None in the getter. The component uses `options[0].value`, which is `'absolute'` (`data-values-control.tsx:46-49, 62`).
4. **Setter.** `setDataValue` (`climate-variable-provider.tsx:834-843`).
5. **Carry-over.** Lines 590-600: kept only if the new variable `hasDelta()` (`dataValueOfferedBy`, `lib/utils.ts:297-306`).
6. **URL read.** Raw (`use-url-sync.ts:206-207`).
7. **URL write.** Simple list (`build-map-url-params.ts:91`). Written whenever stored.
8. **Component and visibility.** `DataValuesControl` uses `RadioGroupFactory`, `value={climateVariable?.getDataValue() ?? options[0].value}`, `disabled={climateVariable ? !climateVariable.hasDelta() : false}` (`data-values-control.tsx:57-65`). `captureSelectionIntent` applies through `radio-group.tsx`. Parent: `hasDelta = climateVariable && climateVariable.hasDelta()` (`app-sidebar.tsx:77`), rendered in the "Map Settings" tab (lines 115-120). `hasDelta` overrides:
   - `raster-precalculated-climate-variable.tsx:132-136`: default true;
   - `s2d-climate-variable.ts:104-106`: false;
   - `station-climate-variable.ts:63-67`: default false.
9. **Applicability.** Absent without delta. The `disabled` prop is redundant given the parent gate.
10. **Traps.**
    - The default lives in the component.
    - An unvalidated URL value: `dataVal=foo` passes into the layer name logic (`climate-variable-base.ts:567`).
    - `dataVal` feeds the colour-type fallback (see clrType).

### clr (colour scheme)

1. **URL parameter.** `COLOUR_SCHEME = 'clr'` (`param-names.ts:23`). Not in descriptors.
2. **Config and getter.** Config keys `colourScheme`, `customColourSchemes` and `enableColourOptions`. `getColourScheme(): return this._config.colourScheme ?? null` (`climate-variable-base.ts:314-316`). `getColourOptionsStatus(): return this._config.enableColourOptions ?? true;` (lines 318-320). S2D returns false (`s2d-climate-variable.ts:89-92`).
3. **Default.** None in the getter. The component uses `'default'` (`map-colors-dropdown.tsx:41`).
4. **Setter.** `setColourScheme` (`climate-variable-provider.tsx:845-854`).
5. **Carry-over.** Lines 601-609 (`colourSchemeOfferedBy`, `lib/utils.ts:313-328`). Offered means `'default'` plus the default schemes, or the custom scheme keys.
6. **URL read.** Raw (`use-url-sync.ts:209-210`).
7. **URL write.** Simple list (`build-map-url-params.ts:92`). Written whenever stored, including an explicit `'default'`.
8. **Component and visibility.** `MapColorsDropdown` → `ColourSchemeDropdown value={climateVariable?.getColourScheme() ?? 'default'}` (`map-colors-dropdown.tsx:37-43`). `captureSelectionIntent` is applied by hand (`colour-scheme-dropdown.tsx:99-103, 113-117`). Parent: `hasColourOptions = climateVariable && climateVariable.getColourOptionsStatus()` (`app-sidebar.tsx:79, 122-127`). Map Settings tab.
9. **Applicability.** Absent for S2D or when `enableColourOptions` is false. The options change with `customColourSchemes`.
10. **Traps.**
    - `'default'` is a sentinel string, not an absence.
    - The `'default'` item renders only when there are no custom schemes **and** the WMS legend has loaded (`colour-scheme-dropdown.tsx:95`), so an un-pick to `'default'` can be impossible before the legend loads.
    - It drives the visibility of `clrType`.

### clrType (colour type)

1. **URL parameter.** `COLOUR_TYPE = 'clrType'` (`param-names.ts:24`). Not in descriptors.
2. **Config and getter.** `getColourType(): return this._config.colourType ?? ColourType.CONTINUOUS;` (`climate-variable-base.ts:322-324`). Sea level: `return ColourType.DISCRETE;`, which ignores any stored value (`sea-level-climate-variable.tsx:34-36`).
3. **Default.** `CONTINUOUS` from the getter. The component also computes `defaultColourType` from `clr` and `dataVal` (`map-colors-dropdown.tsx:27-33`), but `value={climateVariable?.getColourType() ?? defaultColourType}` (line 55) never reaches it, because the getter never returns null.
4. **Setter.** `setColourType` (`climate-variable-provider.tsx:856-865`).
5. **Carry-over.** Lines 610-616. Kept only if a scheme was carried (`colourTypeOfferedBy`, `lib/utils.ts:333-344`).
6. **URL read.** Raw (`use-url-sync.ts:212-213`).
7. **URL write.** Simple list (`build-map-url-params.ts:93`). Written whenever stored.
8. **Component and visibility.** `RadioGroupFactory` rendered when `climateVariable?.getColourScheme() && climateVariable?.getColourScheme() !== 'default'` (`map-colors-dropdown.tsx:44-57`). `captureSelectionIntent` applies through `radio-group.tsx`. Map Settings tab, under the `hasColourOptions` gate.
9. **Applicability.** Absent unless a non-default scheme is set.
10. **Traps.**
    - It is a field derived from `clr`.
    - On sea level, the pick has no effect on the getter.
    - The component fallback is dead code, so its intended rule (delta → discrete) never applies.

### avg (averaging type)

1. **URL parameter.** `AVERAGING_TYPE = 'avg'` (`param-names.ts:25`). Not in descriptors.
2. **Config and getter.** `getAveragingType()` returns the stored value, else `getAveragingOptions()?.[0] ?? null` (`climate-variable-base.ts:370-376`). `getAveragingOptions` overrides:
   - `raster-precalculated-climate-variable.tsx:138-145`;
   - `raster-analyze-climate-variable.ts:62-70`;
   - `return-period-climate-variable.tsx:18-21`;
   - `station-climate-variable.ts:69-73`.
3. **Default.** The first averaging option.
4. **Setter.** `setAveragingType` (`climate-variable-provider.tsx:890-899`).
5. **Carry-over.** None in `selectClimateVariable`, so it is lost on a variable change.
6. **URL read.** Raw cast (`use-url-sync.ts:214-215`).
7. **URL write.** Simple list (`build-map-url-params.ts:94`). Written whenever stored.
8. **Component.** No Map sidebar control. Only Download, `step-additional-details.tsx:600-601`, which shares the setter. The only non-Download consumer the grep found is the download payload (`raster-precalculated-climate-variable.tsx:203`).
9. **Applicability.** Not a Map field.
10. **Traps.** A Map URL `avg` round-trips but has no control and no carry-over. Out of Path A scope for the Map.

### dataOpacity / labelOpacity

1. **URL parameters.** `DATA_OPACITY 'dataOpacity'`, `LABEL_OPACITY 'labelOpacity'` (`param-names.ts:31-32`). Not in descriptors.
2. **Config and getter.** None. `state.map.opacity` and `state.map.opacityPicked` (`map-slice.ts:73-80`).
3. **Default.** `1` each (`map-slice.ts:73-76`).
4. **Setter.** Map-slice `setOpacity`. It validates `value >= MAP_OPACITY_MIN[key] && value <= 100`, stores `value / 100`, and **sets `opacityPicked[key] = true`** (`map-slice.ts:177-189`).
5. **Carry-over.** Not variable state.
6. **URL read.** `parseInt` through `setOpacity`, so a URL value counts as picked (`use-url-sync.ts:291-311`). A URL with only the two opacity parameters runs the no-parameter bootstrap (lines 492-495).
7. **URL write.** Gated on `opacityPicked` (`build-map-url-params.ts:134-145`).
8. **Component and visibility.** `LayerOpacities` sliders, `value={[value * 100]}` (`ui/layer-opacities.tsx:62-68`). The `mapData` slider is hidden in station mode (lines 26-33). Map Settings tab (`app-sidebar.tsx:129`). No `captureSelectionIntent`.
9. **Applicability.** Always, except `mapData` in station mode.
10. **Traps.** `opacityPicked` is a working precedent of a per-field picked flag, but held in the map slice. `handleChange` ignores a value of `0` (`layer-opacities.tsx:43`).

### maskLowSkill

1. **URL parameter.** `LOW_SKILL_MASKED = 'maskLowSkill'` (`param-names.ts:29`). Not in descriptors.
2. **Config and getter.** None. `state.map.isLowSkillVisible` (`map-slice.ts:91`), read by `selectLowSkillVisibility()` (`map-slice.ts:239-241`).
3. **Default.** `true`.
4. **Setter.** Map-slice `setLowSkillVisibility` (`map-slice.ts:196-198`).
5. **Carry-over.** None.
6. **URL read.** `visible = !(value === '0')` (`use-url-sync.ts:355-358`).
7. **URL write.** Only `'0'`, when false (`build-map-url-params.ts:153-155`).
8. **Component and visibility.** `MaskLowSkillControlS2D` checkbox, `checked = isLowSkillVisible`, `disabled: !isForecast` (`mask-low-skill-control-s2d.tsx:28-45`). S2D sidebar (`sidebar-inner-s2d.tsx:54-56`).
9. **Applicability.** S2D only. Disabled when `fcastDisp` is not forecast.
10. **Traps.** Boolean. Disabled, not hidden, under `fcastDisp`. That is a "disabled" view case the triad does not name (open question at `climate-variable-map.ts:337-340`).

### period (legacy)

1. **URL parameter.** `PERIOD = 'period'` (`param-names.ts:33`). Not in descriptors.
2. **Config and getter.** None.
3. **Default.** n/a.
4. **Setter.** n/a.
5. **Carry-over.** n/a.
6. **URL read.** Used only when `dateRange` is absent and the variable has a `dateRangeConfig`. It sets `dateRange = [period - interval, period]` and `setTimePeriodEnd`, and does **not** set `dateRangePicked` (`use-url-sync.ts:231-243`).
7. **URL write.** Never written. On the next write it is replaced by `dateRange`, and only if that differs from the static default.
8. **Component.** None.
9. **Applicability.** None.
10. **Traps.** An S2D URL carrying only `period` would leave `dateRangePicked` unset, so the S2D gate (`build-map-url-params.ts:70-72`) drops it on the next write. This is inferred from the code, not run.

---

## Suggested order

A proposal. The order of the next fields is open (STATUS.md, in 1-start).

1. **th**: same shape as `ver`. Plain string, a getter with a default, `Dropdown` already captures intent, no cross-field side effect, and the same "URL value not checked" caveat `ver` documents.
2. **fcastType, then fcastDisp**: fixed options, validated URL, plain setters. The only new rule is applicability gated on S2D rather than on the getter. `fcastDisp` second, because it drives mask, time-period and release-date visibility.
3. **dataVal**: a radio group with capture already wired. The work is moving the `'absolute'` default from the component into the resolver.
4. **scen**: restore a getter-based `value` (the HEAD URL-read is a placeholder). Its default depends on `ver`, which is already done.
5. **cmpTo, then cmp**: do them as one trio with the validation function the slice comment names. `cmp` needs the boolean-to-string encoding and an un-pick decision.
6. **clr, then clrType**: a pair. `'default'` is a sentinel, `clrType` derives from `clr`, the sea-level getter ignores the pick, and the component fallback is dead.
7. **region**: needs `userPickedField` widened to the `map` group (or a sibling action), plus a decision on the Map-vs-Download `user` value and the open classification.
8. **freq**: the default depends on the app section; `FrequencySelect` writes a system default through the user setter; separate S2D and projection controls.
9. **dateRange**: an array value, an existing `dateRangePicked` flag, four components, system writes through the setter, a version-dependent config, and duplicate `timePeriodEnd`.
10. **dataset, then var**: required values with bootstrap resolution. `dataset` is already half-mirrored, and a `var` switch drives every carry-over. Do them last.

Not Path A candidates for the Map sidebar:
- `lat`/`lng`/`zoom`: not a sidebar control.
- `dataOpacity`/`labelOpacity`: already has a picked flag.
- `maskLowSkill`: a map-slice boolean.
- `avg`: no Map control.
- `period`: legacy, read only.

## Unverified

- **Behaviour of the scenario control at HEAD at runtime.** That `value={undefined}` (no `scen` in the URL) shows the placeholder, or keeps Radix's internal state after a pick, is inferred from Radix `Select` controlled/uncontrolled semantics. I did not run it in a browser.
- **AHCCD variables and the scenario control.** That an AHCCD `RasterAnalyzeClimateVariable` shows an empty emissions-scenario dropdown is inferred: `getScenariosConfig()` falls back to the non-empty precalculated default (`raster-precalculated-climate-variable.tsx:79-95`), while `getScenarios()` returns `[]` (`raster-analyze-climate-variable.ts:85-87`). I did not check whether any AHCCD variable reaches the projection sidebar with the `'region'` mode; AHCCD analyze returns `'station'` mode, but the scenario gate does not look at the mode.
- **`FrequencySelect` writing a default in the Map.** The fallback-write effect (`frequency-select.tsx:74-97`) fires in the Map only when `getDefaultFrequency` returns undefined, that is, when no annual, annual Jul–Jun, monthly or seasonal option is enabled for `'map'`. I did not enumerate the configs to find out whether any variable hits that.
- **The `period`-only S2D URL** losing its range on the next write is inferred from code, not run.
- **The static-default counts** come from a grep for `^\s+<key>:` in `config/climate-variables.config.ts`. A default set by spread or by a shared constant would be missed.
- **Map-slice `setInteractiveRegion`** having no dispatcher is based on a grep of `apps/src` for `setInteractiveRegion(`. Only the provider setter and the slice definition matched.
