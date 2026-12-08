Source: a read-only review of 2026-12-03 of every Map URL reader and writer (Home Repo root).
Snapshot date: 2026-12-04
Trimmed: the design sketch (section 3, superseded by Path A) and the method (section 6, run on another branch) cut; refs annotated.

# The Map URL query as one object: review

Read-only review of the `/maps/` and `/cartes/` React apps in `frontend/repo/apps/`, for the idea of one object that mirrors the URL search query of the Map. The app builds its state from that object and builds the object back from its state. The object can convert any URL, of an older or the current form, and it handles every edge case.

Renoir's framing, added during the review: `URLSearchParams` is already an implementation of a DTO (a data transfer object) that the app transforms back and forth, but the transformation is incomplete. This report uses that framing.

## 0. Ground

### 0.1 Three refs, not two

Three refs matter, and every claim below names its ref.

Note added on 2026-12-04: the `1508` ref is another branch, not in this branch's history. Its pure
readers (P-4, P-5, P-6, P-12) exist only there; on this branch the same reading code is inline in
`hooks/use-url-sync.ts` (see the end of 0.3). The `HEAD` row describes this branch before it was
rewritten: today HEAD is the '`CLIM-1508: SPIKE Path-A`' self-contained commit, and `climate-variable-map.ts` lives in `lib/clim1508/`.

| Short name | Ref | Commit | What it is |
|---|---|---|---|
| `main` | `main` | `46e540e0` | CLIM-1507 merged. |
| `1508` | `CLIM-1508_Map-Selection-Store` | `628b8bc9` | 37 commits on top of `main`. It moves the URL reading into pure functions (`parse-map-url-params.ts`, `parse-map-only-url-params.ts`) and pins it with examples. |
| `HEAD` | `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE` (checked out) | `d9fff423` | `main` plus two commits named "CLIM-1508: Renoir's steering making illustration". It does not have the `1508` parse files. It has Renoir's seed of the object, `apps/src/lib/url-params/climate-variable-map.ts`. |

The follow-up entries in `5-follow-ups/` cite line numbers at commit `6366396e`. The `1508` tip is `628b8bc9`. This report does not reuse those line numbers.

### 0.2 Versions (read from `apps/package-lock.json` at `HEAD`, which the two `HEAD` commits do not change, so `main` has the same)

React 18.3.1, React DOM 18.3.1, Redux Toolkit 2.5.0, React Redux 9.2.0, TypeScript 5.7.3 with `strict: true` (`apps/tsconfig.app.json`), Vite 5.4.14, Vitest 3.2.4. There is no router. There is no React Compiler. The URL is read and written by hand with `URLSearchParams` and `history.replaceState`.

### 0.3 Evidence labels

- **[R ref]**: read from code at that ref, with the file and the function.
- **[X]**: executed. I ran the pure functions of `1508` (`findDatasetFromMapUrlParams`, `parseClimateVariableFromMapUrlParams`, `parseMapOnlyFromMapUrlParams`, `buildMapUrlParams`, `createClimateVariable`) over the corpus. The run does not include the React effects that run after the load, such as the S2D date range correction in `TimePeriodsControlS2D`. It uses a fixture list of datasets, because the real list comes from the WordPress API.
- **[I]**: inferred. Not read in one place and not run.

"Written back" in this report means the query that `buildMapUrlParams` returns for the state the reader gives. It does not say when the address bar changes. The write effect of `useUrlSync` returns early while `isUpdatingFromMapRef.current` is true, and the loader sets that flag for 10 ms when the link has `lat`, `lng` and `zoom` [R `main` and `1508` `use-url-sync.ts`]. So for those links the first write can wait for the next state change, such as a map move [I]. A browser run would settle it.

The reader in `main` (inline in `apps/src/hooks/use-url-sync.ts`, `setClimateVariableFromUrlParams` and `updateMapStoreFromUrlParams`) and the reader in `1508` are the same code. `1508` moved it into functions and its commits say "behaviour unchanged". I compared the two texts, and they match, except that `1508` calls the helper `isS2DClimateVariable` where `main` uses `instanceof S2DClimateVariable`. So the [X] results also describe `main` and `HEAD` [I, from identical text].

### 0.4 The corpus

`query-strings-corpus.txt` (in this folder) has 822 lines after its 3-line header; a line number N in
this review is line N + 4 of that file. 42 lines contain `…` (37 end in it, 5 have it in the middle). 14 lines contain `...` as a placeholder. 5 lines end in `.png`, probably from a screenshot file name. I removed those 3 groups. **763 clean lines** remain. The counts below use the clean lines only.

Parameter names in the clean lines, by number of lines: `var` 711, `dataset` 675, `zoom` 265, `lat` 262, `lng` 259, `th` 172, `freq` 166, `ver` 151, `scen` 132, `dataOpacity` 112, `dateRange` 106, `fcastDisp` 105, `labelOpacity` 103, `fcastType` 49, `cmp` 44, `clr` 42, `region` 40, `cmpTo` 34, `maskLowSkill` 30, `dataVal` 22, `clrType` 20, `period` 6, `avg` 4, `S2D_FREQUENCIES_TO_ADD_SUPPORT` 2. Each of these occurs once: `delta`, `geo-select`, `var-group`, `mora`, `rcp`, `decade`, `sector` (all on line 42), `d`, `dateRa` (cut by hand).

**No line has `cmpTo=0`.** No line has `cmp=0`. The `cmpTo=0` results below come from a synthetic input.

## 1. What exists today

### 1.1 Every place that reads or writes the Map URL query

| Code | Place | Ref | Direction | What it covers |
|---|---|---|---|---|
| P-1 | `apps/src/lib/url-params/param-names.ts`, `URL_PARAMS` | all | names | The 23 short keys of the Map and Download pages. `period` is a key here, and only the reader uses it. |
| P-2 | `apps/src/lib/url-params/build-map-url-params.ts`, `buildMapUrlParams` (with `addClimateVariableParamsToUrl` and `addMapOnlyParamsToUrl`) | all | state to URL | The one Map writer. It builds a fresh query from the store values. It omits a value equal to the static config value. It writes `th` and `scen` whenever they are set. It writes `cmp=1` only when compare is `true`, and `cmpTo` only then. It writes opacities only once picked. It writes `maskLowSkill=0` only. It sets the order of the keys. |
| P-3 | `apps/src/hooks/use-url-sync.ts`, `useUrlSync` | `main`, `HEAD` | URL to state, and the write | The load: `setDatasetFromUrlParams`, `setClimateVariableFromUrlParams`, `updateMapStoreFromUrlParams` (each one reads the URL and dispatches). The write: `updateUrlWithDebounce` (300 ms, `replaceState({}, …)`), with `haveParamsChanged` (it compares key counts and values, with a 0.0001 tolerance on `lat` and `lng`). `initializeWithDefaults` writes a hand-built query when the URL is empty or has only the two opacities. |
| P-4 | `apps/src/hooks/use-url-sync.ts`, `useUrlSync` | `1508` | URL to state, and the write | Same flow. It calls the pure readers P-5 and P-6, and `initializeWithDefaults` now writes through `buildMapUrlParams` instead of by hand. |
| P-5 | `apps/src/lib/url-params/parse-map-url-params.ts`, `parseClimateVariableFromMapUrlParams` | `1508` only | URL to state | The climate variable fields: `ver`, `th`, `freq`, `scen`, `cmp`, `cmpTo`, `region`, `dataVal`, `clr`, `clrType`, `avg`, `dateRange`, `period`, `fcastType`, `fcastDisp`. It returns `{ climateVariableConfig, timePeriodEnd }`. It loads the climate variable classes, so the index does not export it (its README says why). |
| P-6 | `apps/src/lib/url-params/parse-map-only-url-params.ts`, `parseMapOnlyFromMapUrlParams` and `findDatasetFromMapUrlParams` | `1508` only | URL to state | `dataOpacity`, `labelOpacity`, `lat`/`lng`/`zoom` (all three or none), `maskLowSkill`, `dataset`. |
| P-7 | `apps/src/features/url-sync/url-sync-slice.ts`, `selectMapUrlSearch` | all | state to URL string | It feeds the language switcher. It calls P-2 with the same store values, so it can be ahead of the address bar by 300 ms. |
| P-8 | `apps/src/lib/language-switch/build-switch-url.ts`, `buildSwitchUrl`, and `apps/src/components/header-language-links.tsx` | all | URL string out | It carries the query of P-7 to the other language host. It does not parse it. |
| P-9 | `apps/src/lib/feature-toggling/apply-cookie-feature-toggle-from-url.ts`, `applyFeatureToggleFromUrl` | all | URL to cookie, then removes the key | It reads only the names in `URL_FEATURE_TOGGLES`, and that list is empty (`apps/src/lib/feature-toggling/toggle-names.ts`). So `S2D_FREQUENCIES_TO_ADD_SUPPORT=1` is not read. CLIM-1495 (`d0843ede`) turned that toggle off. |
| P-10 | `apps/src/lib/url-params/build-download-url-params.ts`, `buildDownloadUrlParams`, `apps/src/hooks/use-download-url-sync.ts`, `useDownloadUrlSync`, `apps/src/context/download-provider.tsx` (`params.has('var')` for the first step) | all | both, Download page | Only `dataset` and `var`. Its reader is inline in the hook. It keeps `history.state` when it writes. The Map writer discards it. |
| P-11 | `apps/src/lib/clim1508/climate-variable-map.ts` (it was in `lib/url-params/` at review time), `ClimateDataDataSelectorUrlSearchParams` and `fromObjToUrlSearhParams` | `HEAD` only | state to DTO (seed) | Renoir's seed of the object. |
| P-12 | `apps/src/lib/s2d/date-range-sync.ts`, `matchS2DDateRangeToPeriods` and `getS2DDateRangeCorrection`, called by `TimePeriodsControlS2D` | `1508` | state correction after load | It is not a URL reader. It replaces an S2D `dateRange` from a link with a period that the control offers. So the final URL of an S2D link depends on this code too. |
| P-13 | `apps/src/components/sidebar-menu-items/datasets.tsx`, the effects of `DatasetsPanel` | `main` | state completion after load | When the store has no variable after the load, it selects the first variable of the dataset. This is how a link with no usable `var` ends up showing a variable. |
| P-14 | `apps/src/components/map-header/share-modal.tsx` (`currentUrl` from `window.location.href` when the modal opens) and `apps/src/components/social-share-buttons.tsx` (`url` defaults to `window.location.href`) | `main`, `1508` | address bar out | The share link and the copy-link button use the address bar, not the store. So they can be up to 300 ms behind the state, unlike the language switcher (P-7), which reads the store. [I for the lag, from the 300 ms debounce in P-3] |
| P-15 | `apps/src/hooks/use-map-header-download.ts`, `handleDownloadClick` | `main`, `1508` | address bar out | It sends `window.location.href` without its hash to the screenshot service, which renders the map image from that URL. So the URL must hold everything the image needs. The same 300 ms lag applies [I]. |

Each field, its setter, its sidebar control and its read or write rule are already in one table: FIELD-MAPPINGS.md (in 3-fields). This report does not copy that table.

### 1.2 Conversions between URL forms that exist

There is no version marker in the URL. A form can only be detected by the keys it uses.

| Code | From | To | Where | Status |
|---|---|---|---|---|
| C-1 | `period=<end year>` | `dateRange=<end − interval>,<end>`, and `timePeriodEnd` | P-5 / P-3 | Partial. It runs only when the query has no `dateRange` and the static config entry has a `dateRangeConfig` field. Only `allowance` (interval 10) and `test_variable` have one. For every other variable `period` is dropped [R `1508` P-5, X lines 221, 222, 223, 727]. `SeaLevelClimateVariable.getDateRangeConfig()` returns a config from the class, and the reader does not use it [R `main` `apps/src/lib/sea-level-climate-variable.tsx`]. |
| C-2 | `hideLowSkill=1` (the key from CLIM-1169, `33032567`, 2025-10-22, to CLIM-1259, `566a641b`, 2026-01-06, tag `v2.6.0`) | `maskLowSkill=0` (both give the same stored value, `isLowSkillVisible: false`) | none | Absent. CLIM-1259 renamed the key and reversed its value, and added no reader for the old key [R `git show 566a641b`, the `use-url-sync.ts` hunk only]. The clean corpus has no `hideLowSkill` line. |
| C-3 | `color`, `mapRegion`, `mapVar`, `decade`, `threshold` | `clr`, `region`, … | none | Removed. They existed from `3dbf7262` (2025-04-23) to `5364f6a3` (2025-04-28) [R git history]. I assume no public link has them [I]. |
| C-4 | The pre-React portal keys on line 42: `dataset=cmip6`, `rcp=ssp585`, `mora=ann`, `decade=1970s`, `geo-select`, `var-group`, `sector`, `delta` | nothing | none | Absent. No code in `apps/src` reads any of those keys [R, a search of `main` and `1508`]. Their meaning is not stated anywhere I may use as evidence. The only code that uses them is in `fw-child/`, and the frontend rule says that code is not evidence for the React apps. |
| C-5 | An S2D `dateRange` that is not a period of the control, such as a single date `2026-11-01` | the period that starts on that date, or the first period | P-12 | It exists, after the load, in a component effect. It is not in the URL layer. [R `1508`, not executed] |

## 2. What is missing for Renoir's object

### 2.1 Gaps

- **M-1. No single object.** One query lives in 4 shapes: the `URLSearchParams`, the raw `ClimateVariableConfigInterface` in the store plus 5 fields of the `map` slice, the getters of the climate variable class, and the hand-built query of `initializeWithDefaults` (`main`, `HEAD`). The reader and the writer each know the 23 keys separately [R P-2, P-3].
- **M-2. Three values for one key.** The URL string, the raw stored value and the getter value can all differ. The writer writes the raw value, the UI shows the getter value, and nothing compares the two. `cmpTo` shows it most clearly (section 2.2).
- **M-3. Absent and empty are not kept apart.** `th=` sets `threshold: undefined` over the static config value, because the reader spreads the config and then assigns [R P-5 lines 77-81, X]. For `hottest_day` the getter then returns `null`, and the writer drops `th`. The clean corpus has `th=` only on line 7, which has no `var`. So this case is synthetic.
- **M-4. No check of a value against the variable.** `ver`, `scen`, `region`, `dataVal`, `clr`, `clrType`, `avg`, `th` and `cmpTo` are stored as written, and the writer writes them back [R P-5 docblock, X lines 231, 232, 252, 624, 696, 707, 735, 742]. The example `mapReadThenWriteUncheckedValuesKept` in `apps/src/lib/url-params/parse-map-url-params.examples.ts` (`1508`) pins this.
- **M-5. The position is all or nothing.** `lat`, `lng` and `zoom` must all three be numbers. Otherwise the reader drops the whole position, and the first write puts back the default centre and zoom 4 [R P-6, X lines 12, 170, 268, 323, 326, 330, 505, 728, 745]. The reader does not check ranges, so `lat=500&zoom=99` (line 717) is kept. Lines 12 and 505 have `lat` and `lng` with no `zoom`, so their place is lost.
- **M-6. Conversions are partial or absent.** See C-1 to C-4.
- **M-7. Unknown keys are dropped with no trace.** The writer rebuilds the query from the store, so `S2D_FREQUENCIES_TO_ADD_SUPPORT`, the keys of line 42, `d` and `dateRa` are not in what it writes [X]. `haveParamsChanged` counts keys, so a link with an extra key does get a write. When that write happens is in 0.3 [R P-3]. Nothing records what was dropped.
- **M-8. The `dataset` parse accepts a numeric prefix.** `parseInt('31st')` is 31 [X synthetic], and `dataset=cmip6` gives the first dataset of the API list [X line 42]. Dataset ids are WordPress term ids, and the URL file shows different ids by host: `260` on dev, `265` on uat and qa, `284` and `260` on production (a list of site URLs by host, not copied) [observed in that file, not verified on the hosts]. A link copied to another host then falls back to the first dataset [I].
- **M-9. The write rules are not symmetric.** `th` is written whenever it is set, even when it equals the static config value. `scen` too. Most other fields are omitted when they equal the static value. `maskLowSkill=1` and `cmp=0` are never written [R P-2]. A field the static config does not set, such as `fcastDisp=forecast`, is kept even when it is the shown default (`mapReadThenWriteExplicitDefaultForecastDisplayKept`, `1508`).
- **M-10. The variable is not checked against the dataset.** `var=s2d_precip_accum&dataset=216` (line 556, a line with a `...` placeholder key that does not change this result) stores the S2D variable with the `datasetType` of dataset 216 [R P-3/P-4, X].
- **M-11. A link with no usable `var` loses its other settings.** 70 clean lines have no usable `var`: 52 have no `var` key, 5 have an empty one, and 13 have an unknown id, such as `var=tx_max`, `var=été` or `var=foo`. The loader sets the dataset and the map-only values, and sets no variable [R P-3]. After the load, `DatasetsPanel` selects the first variable of that dataset [R `main` P-13, not run in a browser]. That selection builds the config from the new variable, so `scen`, `ver`, `th`, `freq`, `cmp`, `cmpTo` and `dateRange` from the link are lost [I, from `selectClimateVariable` having no old variable to carry from].
- **M-12. Only the Map has pure readers.** The Download reader is inline in `useDownloadUrlSync`.
- **M-13. Nothing reads the URL after the load.** There is no `popstate` handler. The Map writes with `replaceState({}, …)` [R P-3]. If the follow-up `5-follow-ups/STRETCH-2-history-entries-with-push-state.md` goes ahead, the object needs a "URL to state" path that runs again on Back. Today it runs once.

### 2.2 How `cmpTo=0` behaves today

The corpus has no `cmpTo=0`, so these results come from synthetic input.

| Input | Raw `scenarioCompareTo` in the store | `getScenarioCompareTo()` | Written back | UI |
|---|---|---|---|---|
| `var=hottest_day&dataset=216&cmp=1&cmpTo=0` | `'0'` | `null` | `cmp=1&cmpTo=0` | The compare checkbox is checked. The second dropdown has no value. One map, not two. |
| `…&cmp=1&cmpTo=` (line 208) | `undefined` | `null` | `cmp=1` | Same as above. |
| `…&cmpTo=ssp585` with no `cmp` | not read | `null` | nothing | No comparison. |
| `…&cmp=0&cmpTo=ssp585`, `…&cmp=true&cmpTo=ssp585` | `scenarioCompare: false` | `null` | nothing | No comparison. |
| `…&ver=cmip5&cmp=1&cmpTo=ssp585` | `'ssp585'` | `null` (not a CMIP5 scenario) | `cmp=1&cmpTo=ssp585&ver=cmip5` | As the first row. |

Sources: [X] for the raw value, the getter value and the written query. [R `main`] for the UI: `ClimateVariableBase.getScenarioCompareTo()` in `apps/src/lib/climate-variable-base.ts` returns the stored value only when `getScenarios()` lists it. `EmissionScenariosControl` (`apps/src/components/sidebar-menu-items/emission-scenarios-control.tsx`) shows the checkbox from `getScenarioCompare()` and the second dropdown value from `getScenarioCompareTo()`. `showComparisonMap` in `apps/src/components/map/map.tsx` and `apps/src/components/map-container.tsx` needs both getters.

So with `cmpTo=0`, the URL keeps `cmpTo=0` for good while the map ignores it. The UI cannot produce `cmpTo=0`, because the second dropdown lists only scenario values and unchecking sets `null` [R `main` `handleCompareChange`]. What `cmpTo=0` is meant to mean is open: see Q-1.

### 2.3 How `th` behaves today

- **Read.** `th` is read only when the static config has `threshold` or `thresholds`. Its value is not checked [R P-5 lines 77-81]. Every `th` in the clean corpus is valid for its `var`, except `th=foo` on line 735 [X, checked against `apps/src/config/climate-variables.config.ts`].
- **Unchecked value.** `th=foo` is stored, the getter returns `'foo'`, and `th=foo` is written back [X]. The WMS layer name is then built from `foo` [I].
- **Missing value.** With no `th`, the writer adds the static `threshold`, for example `th=tx_max`. This happens on about 190 clean lines [X]. A variable with a `thresholds` list and no `threshold` behaves another way. For `days_humidex_above_threshold` with no `th`, the getter falls back to the first item (`HXmax30`) and nothing is written. So the URL does not name the threshold that the map shows [X, R `getThreshold()` in `climate-variable-base.ts`].
- **Empty value.** `th=` erases the static threshold (M-3). The getter falls back to `thresholds[0]` when the variable has a list, and returns `null` when it has only `threshold` [X].
- **S2D.** `th` on an S2D variable is ignored and dropped (no threshold config) [X].
- **Zero.** `th=0` is kept as the string `'0'` [X].

## 4. Edge cases from the corpus

"Today" means what the pure reader plus writer of `1508` produce. The same code is inline on `main` and `HEAD`. "Dropped" means the writer leaves the key out. When the address bar shows that is in 0.3. Line numbers refer to the corpus, `query-strings-corpus.txt` (line N + 4 of that file).

| Code | Input (line) | Today | Evidence |
|---|---|---|---|
| E-1 | `cmp=1&cmpTo=0` (synthetic) | Stored `'0'`, getter `null`, `cmpTo=0` written back, one map | X + R (2.2) |
| E-2 | `cmp=1&cmpTo=` (208) | `cmpTo` dropped, `cmp=1` kept, checkbox checked, one map | X + R |
| E-3 | `cmp=1` alone (88, 207, 338, 592, 688) | Kept, checkbox checked, one map | X + R |
| E-4 | `cmpTo=ssp585` with no `cmp`, and `cmp=0` or `cmp=true` (synthetic) | Ignored, both dropped | X |
| E-5 | `cmpTo` not in the scenarios of the version (synthetic, `ver=cmip5&cmpTo=ssp585`) | Written back, getter `null` | X |
| E-6 | `th` missing (207, 323 and about 190 more) | Static `threshold` added, for example `th=tx_max` | X |
| E-7 | `th=foo` (735) | Kept and used as the threshold | X, layer effect I |
| E-8 | `th=` with a `var` (synthetic) | Static threshold erased, `th` dropped | X |
| E-9 | `th` on an S2D variable (synthetic) | Dropped | X |
| E-10 | `ver=foo` / `ver=no-such-version` (742, 252) | Kept unchecked | X |
| E-11 | `ver=` / `scen=` empty (synthetic) | Same as absent | X |
| E-12 | `scen=foo` (232), `region=no-such-region` (231) | Kept unchecked | X |
| E-13 | `clr=foo&clrType=foo` (624), `avg=foo` (696), `dataVal=foo` (707) | Kept unchecked | X |
| E-14 | `freq=months` on a variable that is not S2D (349, 761, 762, 764 and others) | Dropped | X, R P-5 |
| E-15 | `freq=ann` on S2D (496, 497, 572, 573) | Dropped | X |
| E-16 | `freq=decadal-*` on S2D (412 and others), with the toggle off | Kept by the reader. What the control does with it was not traced. | X, UI unknown |
| E-17 | `fcastType=bad` (709, 710, 719, 720, 722) | Dropped | X |
| E-18 | `fcastDisp` on a variable that is not S2D | Kept | R `1508` example `mapReadThenWriteUncheckedValuesKept` |
| E-19 | `period=2060` on `allowance` (78) | Becomes `dateRange=2050,2060` | X |
| E-20 | `period=2010/2070/2100` on `hottest_day` or `wet_days` (221, 222, 223, 727) | Dropped, default range shown | X |
| E-21 | `period=2100&dateRange=2010` (224) | `period` ignored, `dateRange=2010` kept | X |
| E-22 | Single-year `dateRange` (175, 219, 238, 585, 587-589, 599, 601, 602, 608, 609, 753 and others) | Stored as a one-item array and written back. The slider then uses `timePeriodEnd` from the store. | X, slider R `time-periods-control.tsx`, effect I |
| E-23 | `dateRange=1800` (708) | Kept, no range check | X |
| E-24 | Single S2D date, `dateRange=2026-11-01` (461, 500-504, 531, 533) | Stored, then replaced by a period after the load | X for the store, P-12 R, not run |
| E-25 | `dataOpacity=5` or `1` (702, 709, 247) | Ignored, below `MAP_OPACITY_MIN` (10), not written | X, R `setOpacity` |
| E-26 | `lat`+`lng` with no `zoom` (12, 505), `lat` alone (323), `zoom` alone (170, 268, 330, 728, 745) | Whole position dropped, default written | X |
| E-27 | `lat=&lng=&zoom=` empty (326) | Default position | X |
| E-28 | `zoom=4.7` | With `lat` and `lng`, `parseInt` makes it 4. Line 330 has `zoom` alone, so E-26 applies to it. | R P-6 |
| E-29 | `lat=500&zoom=99` (717) | Kept, no range check | X, Leaflet clamping I |
| E-30 | `dataset=`, `abc`, `999999`, `cmip6` (209, 332, 331, 42) | First dataset of the API list | X (fixture) + R P-6 |
| E-31 | `dataset=31st` (39, with no `var`, synthetic with a `var`) | `parseInt` gives 31 | X |
| E-32 | `dataset=265` or `284` on a host that does not have it | First dataset | R P-6, host data observed, I |
| E-33 | `var=s2d_precip_accum&dataset=216` (556) | Accepted, not checked against the dataset | X + R |
| E-34 | No `var`, empty `var`, unknown `var` (70 lines: 1-7, 21-30, 32-34, 37-41, 68, 71, 93, 146, 147, 154, 382, 388, 405, 669 and others) | No variable from the link, then the first variable of the dataset, and the other variable settings lost | R P-3, P-13, I for the loss |
| E-35 | Empty query, or only both opacities | `initializeWithDefaults` | R P-3 |
| E-36 | `maskLowSkill=0` (30 lines) | Kept | X |
| E-37 | `maskLowSkill=1` | Dropped, because the writer writes only `0` | R P-2, FUP-1 (5-follow-ups) |
| E-38 | `hideLowSkill=1` (older form, not in the corpus) | Ignored | R (C-2) |
| E-39 | `S2D_FREQUENCIES_TO_ADD_SUPPORT=1` (412, 432) | Not read (the toggle list is empty), left out of the next write | R P-9, X |
| E-40 | Pre-React portal (42) | Only `var=ice_days` kept, `dataset` falls back, `rcp`/`mora`/`decade` lost | X |
| E-41 | Cut keys `d`, `dateRa` (606, 607) | Dropped | X |
| E-42 | Keys in another order (the order example on `1508`) | Kept until a write, then the writer's order | R P-3, FUP-2 (5-follow-ups) |
| E-43 | A key twice (synthetic `dataset=216&dataset=219`) | The first one wins | X |

## 5. Open questions

- **Q-1.** What does `cmpTo=0` mean to you: "no compared scenario" (as `cmp=1` alone does today), or a value someone wrote? No corpus line and no doc has it. Blocks: the parse rule for `cmpTo`.
- **Q-2.** Which of today's behaviours in section 4 should change? Blocks: the expected strings of the examples, once the object exists.
- **Q-3.** Is the pre-React portal form (line 42) a form to convert? If so, which source states what `rcp`, `mora`, `decade` and `dataset=cmip6` mean? `fw-child/` does not count as evidence. Blocks: the conversion C-4.
- **Q-4.** Is `hideLowSkill` (v2.5.x and earlier) in links that people still use? Blocks: the conversion C-2. It costs little to add.
