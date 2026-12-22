Source: an investigation of the EDGE situations, 2026-12-04, on branch `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`
(commit "CLIM-1508: SPIKE Path-A selection store, version field and workspace").
Snapshot date: 2026-12-04. Rule applied and sections 6, 7 and 9 rewritten: 2026-12-05.
Status: findings and the direction Renoir decided. Nothing is implemented except the version field of the spike. Not committed.

# CLIM-1508 EDGE findings

Codes in this document use the prefix `E`: EF- (finding), EO- (option), ED- (decision for Renoir).
Their numbers belong to this document only.

## How to read this

- **The rule.** Source: Renoir, 2026-12-05. It matches REQ-8 step 4 and EDGE-2, as he confirmed them on
  2026-12-01.
  - A chosen value is kept while its field applies and the value is still valid.
  - When the person's own change makes a field absent (removed from view), or makes its value no longer
    applicable, the value is dropped. It is dropped from the store, the selection slice included, and from
    the URL. It is not kept and not restored later. When the field applies again, its default shows, and the
    person selects again.
  - No stray values are kept. The state must match what applies.
  - No erroneous or inconsistent state. If normal use can produce one, that is a bug.
- **EDGE-2 stands as confirmed.** It needs no amendment.
- **Evidence.** The findings were traced by reading the code. Where a probe settled a point, it was a unit
  test run against the reducers or the classes. Nothing was run in a browser. Each finding says
  **traced**, **probe** or **inferred**. A "traced" claim about what the screen shows is still a reading of
  the code.
- **Where a value comes from.** Each finding says whether the value comes from a **click** (normal use of
  the controls) or from the **URL**. A URL value falls under Q-307: "We do what we can with what we have."
  No new validity check is added for URL values.
- **Scope.** The Map app. The Download app was not traced.
- **Paths** are relative to `apps/src/`.
- **Scenario dropdown.** The scenario dropdown that reads the URL (`emission-scenarios-control.tsx`) is
  Renoir's illustration code, known to be broken. It is left out of the findings.

## 1. The root causes, in one place

Four mechanisms produce the findings below. Mechanisms 1 and 2 drop values that the rule says to drop, so
they are not bugs. Mechanisms 3 and 4 produce the bugs.

1. **A switch erases.** `selectClimateVariable` (`context/climate-variable-provider.tsx`, about lines
   398-596) builds a new config and stores it with `setClimateVariable`, which replaces the config
   (`store/climate-variable-slice.ts`). Any field that is not carried over is erased. `setVersion` erases
   the scenario when the new version lacks it. This matches the rule for the class config. The selection
   slice and the URL must follow it too (mechanism 3).
2. **The carry-over reads only the previous variable.** It copies a value from the variable that came just
   before, and only when the new variable accepts it. A value that the new variable did not accept is gone.
   This matches the rule.
3. **The URL writer writes raw state, with no applicability check.** `lib/url-params/build-map-url-params.ts`
   writes stored values. It does not ask whether the field applies to the variable now shown. The display
   and the map read the getters instead. A value that is stored but hidden by a getter therefore becomes a
   disagreement between the URL and the map.
4. **"Applies here" is decided in many places.** It is decided by the choice of sidebar
   (`app-sidebar.tsx`), by checks inside the controls, by getters, by the map container, and in the carry-over
   blocks. No two of these places are sure to agree.

A fifth cause sits outside the class. The selection slice and the map slice are not cleared when a field
becomes absent. A value can stay there while the class has already dropped it (EF-22, EF-27).

## 2. EDGE-1a, absent

**What the code does today.** Switching dataset runs `handleDatasetSelect`
(`components/sidebar-menu-items/datasets.tsx`, about lines 86-114). It sets the dataset, empties the
variable list, waits for the fetch, then runs `selectClimateVariable(variables[0])`. S2D-only fields are
dropped by the carry-over blocks: the forecast block at about lines 488-503, the S2D frequency and period
block at about 530-555. The S2D sidebar is chosen with `isS2DVariable`, an `instanceof` check
(`hooks/use-s2d.ts`).

- **EF-1 S2D fields are dropped when the person leaves S2D (traced, click). Intended.** Start on S2D with
  `fcastDisp=climatology`. Switch to a projection dataset, then back to S2D. `fcastDisp`, `fcastType`, the
  S2D frequency, `dateRange` and `dateRangePicked` show their defaults. This is the EDGE-1a example, and it
  matches the rule. The only thing to check is that no copy of these values stays anywhere else (EF-22).
- **EF-2 The version is written to the URL of an S2D dataset (probe, click).** `S2DClimateVariable` extends
  `RasterPrecalculatedClimateVariable`. That class answers `getVersions()` with `['cmip6','cmip5']` when the
  config lists none, and S2D does not override it. A `cmip5` pick is therefore carried into S2D, and the
  writer emits `...&ver=cmip5` on an S2D URL. On S2D, `resolveVersionField` returns `selected: cmip5`, not
  `not-applicable`. Only the choice of sidebar hides the dropdown.
  - This contradicts EDGE-1 ("version does not apply to an S2D dataset") and the comment of
    `resolve-version-field.ts`.
  - It also means a clearing rule based on `getVersions()` would never remove `ver` on S2D.
  - The S2D map itself is not affected, because S2D forces its own grid and WMS version.
  - The same stray value can arrive from the URL (EF-23).
- **EF-3 A window of disagreement during the switch (traced, timing inferred, click).** While the fetch
  runs, the dataset is already the new one, but the variable is still the S2D one. The URL effect writes
  after 300 ms. A slow fetch therefore shows the address bar with the new dataset id but the old variable
  and `fcastDisp`.
  - A failed fetch leaves this mismatch in place (inferred): the `catch` path keeps the new dataset with
    the old variable.
  - Two quick dataset clicks can select a variable from the wrong dataset (inferred), because there is no
    sequence guard.
- **EF-4 Doc and code disagree on "`var` becomes empty".** EDGE-1a says `var` becomes empty. In the code it
  never does: `setDataset` empties only `variableList` (`features/map/map-slice.ts`, about lines 105-110).
  - EDGE-1a is Renoir's confirmed text. This document does not propose to reword it.
  - Proposal: add a line under EDGE-1a in `CONFIRMED-CODES.md`, and leave his words as they are.
  - Proposed line: "**Note (2026-12-04).** In the code, `var` keeps the old variable until the fetch of the
    new dataset returns."

## 3. EDGE-1b, disabled

**What the code does today.**
- **Store:** `state.map.isLowSkillVisible`, default `true` (`features/map/map-slice.ts`).
- **Control:** `MaskLowSkillControlS2D` shows `checked = isLowSkillVisible` and
  `disabled = !isForecast`.
- **Layer:** `LowSkillLayer` mounts only for S2D. It hides when `!isForecast || !isLowSkillVisible`.
- **URL:** read in `hooks/use-url-sync.ts` (about lines 355-358). Written only as `0`
  (`build-map-url-params.ts`, about lines 153-155).

A disabled field still applies. Its value is kept while it is disabled. EDGE-1b says so for a picked value.

- **EF-5 A disabled `maskLowSkill` keeps its value (traced, click). Matches the rule.** Three sequences keep
  `0` while the field applies:
  - forecast with `0`, then climatology, then forecast.
  - load climatology with `0`, then switch to forecast.
  - forecast with `0`, then a non-S2D dataset, then back. This third sequence is not a keep. It is the
    stray value of EF-22.
- **EF-6 The disabled box disagrees with the map: Q-309 (traced).** Load `fcastDisp=climatology` with no
  `maskLowSkill`. The box shows checked, greyed and disabled, but the map draws no hatching. With
  `maskLowSkill=0` the box and the map agree, by coincidence.
- **EF-7 `maskLowSkill=0` is written on other datasets (probe, click and URL).** The writer has no S2D check,
  so `wet_days` gets `...&maskLowSkill=0`. The test fixture `build-map-url-params.examples.ts` pins this. The
  URL states a setting that the page cannot show and that does nothing there. It is the URL side of EF-22.
- **EF-8 "Disabled" is decided apart from "absent", in four places with two predicates (traced).**
  - Disabled, in the control: `mask-low-skill-control-s2d.tsx`.
  - The same rule again, in the layer: `low-skill-layer.tsx`.
  - Absent, in the sidebar: `app-sidebar.tsx`, with `isS2DVariable`.
  - Absent, on the map: `map-container.tsx`, with `instanceof`.

  Other controls with a disabled state are also decided inline, with no shared rule: the data-values radio,
  the sea-level slider, and the station-type options. Section 5 traces them.

## 4. EDGE-2, a value no longer valid

**What the code does today.** A getter replaces an invalid value at read time only for `scenario`
(the CLIM-1096 cascade), `scenarioCompareTo` and `interactiveRegion`. `getVersion`, `getThreshold`,
`getFrequency` and `getDateRange` have no validity check. Values become invalid mostly because they are
erased (section 1, mechanisms 1 and 2), and then the getter's default shows. `getValidScenarioForVersion`
exists, but nothing in the Map app calls it.

EDGE-2 stands as confirmed: "the default replaces it, and the store stops tracking that field". The rule of
2026-12-05 adds one thing. The value leaves every place that holds it, the URL included.

### Drops caused by the controls: intended behaviour

All of these are traced and come from clicks. Each one matches the rule, so none is a bug. Each one is
listed so that nobody mistakes it for a bug later. The thing to check for each one is that the value is
gone from the selection slice and from the URL, and not only from the class config.

- **EF-9 The scenario is dropped by a version change.**
  1. Pick `ssp370`.
  2. Pick `cmip5`. `setVersion` stores `scenario: null`. `ssp370` is not valid for `cmip5`.
  3. Pick `cmip6` again. `ssp245` shows. The person selects again.
- **EF-10 The comparison is dropped by any version change.** `versions-dropdown.tsx` turns the comparison off
  and clears `cmpTo` every time the version changes. The scenarios of `cmip6` and `cmip5` share no value, so
  a `cmpTo` is never valid after a version change. See the check in section 7.
- **EF-11 The scenario and the comparison are dropped by a variable switch that does not offer them.**
  1. On variable A, pick `ssp370`, compared to `ssp245`.
  2. Switch to `days_humidex_above_threshold`, which offers no `ssp370`. Its default, `ssp245`, equals the
     compared scenario, so the comparison drops.
  3. Switch back to A. The defaults show.

  The same happens through any S2D variable, because S2D has no scenarios.
- **EF-12 The threshold is dropped by a variable switch that does not offer it.**
  1. On `wet_days`, pick `r20mm`.
  2. Switch to a variable with no ">= 20 mm" label. `thresholdValueForSameLabel` finds no match.
  3. Switch back. `wet_days` shows `r1mm`.
- **EF-13 The frequency is dropped by a variable switch that does not offer it.**
  1. On a variable with months, pick a month.
  2. Switch to `allowance`, which offers `ann` only.
  3. Switch back. `ann` shows.

  A switch between projection and S2D always drops the frequency.
- **EF-14 The period is dropped in three ways.** These fall under the CLIM-1507 time-period exception
  (`3-fields/TIME-PERIOD-PRESERVATION.md`):
  - Pick 2070-2100, switch to `allowance`, then switch back: the default range shows.
  - On S2D, a frequency change snaps the period to the first one, with `picked=false`. The old period is not
    valid for the new frequency.
  - On sea level, the enhanced scenario forces 2100. Another scenario afterwards keeps 2100. This one is
    decided by the exception, and EF-19 is its stray-value side.
- **EF-15 The version is dropped by a variable with no versions.** Pick `cmip5`, switch to a station
  variable, then switch back: `cmip6` shows. The field was absent, so the pick goes. This is the rule.
  - The copy in the selection slice was a stray value. The spike's `global.ver` pick stayed after the
    switch. It is now cleared (EF-27).
  - PATH-A §5.2 says the display is fixed. That is a display rule only. The clearing of the pick is the fix
    of EF-27.

### Inconsistencies that start in the URL (the Q-307 / OUT-5 group)

All traced. Q-307 kept today's behaviour: no new validity check on URL values.

- **EF-16 An invalid `?ver=` does more than AQ-7 records (URL).** It is stored as is. `getScenarios()` then
  finds no scenario list for that version and returns `[]`. The scenario list is empty, the getter returns
  no scenario, and the writer writes the invalid `ver` back.
- **EF-17 `th`, `cmp`/`cmpTo` and `dateRange` are stored unchecked (URL).**
  - `?th=<bogus>`: the dropdown shows a value that is not among its options, and the map and the URL use it.
  - `?cmp=1&cmpTo=<invalid>`: the box is checked, the compare dropdown is empty, the map shows no
    comparison, and the URL keeps both values.
  - A URL `dateRange` is shown and requested as is.

  The Q-307 list in `OPEN-ITEMS-KEPT.md` names `scen ver region dataVal clr clrType avg`. It misses `th`,
  `cmpTo` and `dateRange`.

### The spike's own state (J-2, AQ-1)

- **EF-18 The stale `ver` pick did not clear, and the resolver can claim `selected` wrongly (traced and
  probe, click).**
  - The pick stayed after a switch to a variable that has no versions or does not keep the version. That was
    a stray value, fixed under EF-27.
  - `resolveVersionField` never checks that the value is among the options. So `?var=snow_days&ver=cmip5`
    gives `selected` for a value outside the options. On S2D it gives `selected` too (EF-2).
  - Today no control reads anything but `not-applicable`, so this cannot reach the screen yet.

## 5. EDGE-1, change shape

**What the code does today.** No single place decides when a control changes shape. Each decision is made
inline, at render time:

- `components/sidebar-inner-projection.tsx` hard-codes `getId() === 'sea_level'`, then checks
  `isTimePeriodARange()`.
- `components/app-sidebar.tsx` picks the S2D sidebar or the projection sidebar, and decides whether the
  Values control shows.
- `time-periods-control-for-sea-level.tsx` hard-codes the enhanced scenario string.
- `time-periods-control-s2d.tsx` holds the S2D period list and hides the decadal climatology.

Whether the stored value still fits the new shape is decided somewhere else: in the provider's period
block (about lines 566-580), with `dateRangeOfferedBy` (`lib/utils.ts`). No test is shared between the
two.

The range-to-single drop, the S2D period snap and the sea-level 2100 are already listed under EF-14. Three
findings are new here:

- **EF-19 A forced year spreads to another variable as if the person had picked it (traced, click).**
  1. On `sea_level`, move the slider to 2060.
  2. Pick the enhanced scenario `rcp85plus65-p50`. The control writes `[2100, 2100]` into `dateRange`
     (`time-periods-control-for-sea-level.tsx`, about lines 49-58).
  3. Pick another scenario. 2100 stays (EF-14).
  4. Switch to `allowance`. It accepts 2100 and shows it, though the person never chose that year.

  While the slider is disabled, it and the map agree on 2100. The stray value is the forced year, which
  later reads as a pick.
- **EF-20 Download, station types: the choice resets when the person leaves the step (traced, click).** The
  choice lives in a local `useState` (`components/download/raster-download-map.tsx`). Only the current
  step is mounted. Untick a type, go back a step, come forward: the defaults return. This is the Download
  app, outside the Map scope above, and it is the only Download finding. The person stays in the same
  field, so the rule says the choice is kept. This one is a real loss.
- **EF-21 A `dataVal=delta` from the URL on a variable with no delta puts the map in a state that no
  visible control shows (traced, URL, part of the Q-307 group).** Open `?dataVal=delta` on a variable that
  has no delta. All of these follow:
  - The layer name carries the delta suffix, for example `-delta7100` (`lib/climate-variable-base.ts`).
  - The legend is the delta legend.
  - The value query is sent with `delta7100=true`.
  - The Values control is not rendered, because `app-sidebar.tsx` hides it when `!hasDelta`.

  The person sees a delta map and no control that explains or changes it.

No drop was found for the data-values radio by clicks alone. A variable switch drops a stored delta
(`dataValueOfferedBy`), so its `disabled` state is never reached by normal use. It is reached only from the
URL, which is EF-21.

One asymmetry is noted for the scenario field. `setVersion` clears the main scenario (EF-9), but it does
not clear `scenarioCompareTo`, whose getter only filters it. After a return, a compared scenario can show
without a main one. This is traced in the code. What the dropdowns show is inferred. It is a stray value
under the rule.

### More stray values found since

Each one is a value that the state or the URL holds although the field does not apply. Each is a bug under
the rule.

- **EF-22 `maskLowSkill` stays in the map slice after the person leaves S2D (traced, click and URL).**
  `isLowSkillVisible` in `features/map/map-slice.ts` is never reset. The URL writer then writes
  `maskLowSkill=0` on other datasets (EF-7). The first S2D value `0` comes back on the next S2D visit,
  which the rule forbids.
- **EF-23 A `?ver=` from the URL on S2D lands in `config.version` and is written back (URL).** It is the
  URL side of EF-2. `use-url-sync.ts` copies `ver` unchecked.
- **EF-24 S2D `scen`, `cmp` and `cmpTo` from the URL are stored and written back (URL).** S2D has no
  scenarios, so none of these applies.
- **EF-25 `fcastType` and `fcastDisp` from the URL on a projection variable are echoed (URL).** They apply
  to S2D only, and the writer writes them back on a projection variable.
- **EF-26 The S2D region fallback is dead code (traced, click).** In `lib/s2d-climate-variable.ts`,
  `getInteractiveRegionConfig()` returns `super.getInteractiveRegionConfig() ?? {...}`. The parent never
  returns null, so the fallback never runs. A census region can carry into S2D, where only gridded data
  applies.
- **EF-27 The spike's `global.ver` pick stayed in the selection slice after a switch (traced, click). Fixed.**
  The commit "CLIM-1508: Clear the version pick when the new variable does not keep it" adds a
  `setClimateVariable` case in the slice. It clears `global.ver` when `payload.version` differs from the
  pick, with 7 tests. This is the slice side of EF-15 and EF-18. Still open: a URL `?var=<S2D>&ver=cmip5`
  lands unchecked in `_config.version` at load (EF-23, Q-307), and the same clearing for the other fields
  is not done.

## 6. Direction

**Renoir decided on 2026-12-05: EDGE-2 as written, the pick is deleted.** This was called EO-4 in the first
draft. The rule in "How to read this" is the source.

Three earlier options are withdrawn. EO-1 kept a pick while it was not valid and applied it again later.
EO-2 saved those picks in session storage. EO-3 wrote them to the URL. All three keep stray values, so they
break the rule.

Tests that still apply:

- **T-3 Clean URL.** The URL carries nothing that does not apply to what is shown.
- **T-4 Agreement.** The control, the map, the slice and the URL agree.

Two earlier tests no longer apply. T-1 (a round trip restores the pick) and T-2 (a reload keeps it) both
measured a restore. The rule says a pick is not restored.

### What this direction needs

- **The pick is cleared** when a switch makes the field absent or the value invalid. It is cleared from the
  class config, the selection slice, the map slice and the URL.
- **The writer writes only fields that apply**, with their values in effect. That fixes EF-2, EF-7 and
  EF-22 on the URL side. A writer gated like this depends on SQ-6 (does OUT-5 cover the write rules?).
- **"Applies here" is decided in one place per field** (the CMP-1 pattern). For `ver`, the rule is "not on
  S2D", not `getVersions()`. That fixes EF-2.
- **The clearing runs where the class instance exists.** A reducer cannot call `getVersions()` without
  importing the class factory. The options are a listener middleware or the provider (PATH-A AQ-1). For
  `ver`, this is done by a `setClimateVariable` case that compares `payload.version` with the pick (commit
  "CLIM-1508: Clear the version pick when the new variable does not keep it"). The other fields are not done.
- **During the transition, the class config still holds the value in effect**, so the map keeps reading the
  getters. The clearing must reach both the class config and the slice.
- **A disabled control shows the value in effect** (EF-6). For a value the person picked, EDGE-1b already
  answers. For the default case, see Q-309.

**Footprint outside `lib/clim1508/`:** the selection slice, a listener or the provider, the URL writer
(waits on SQ-6), the map slice for `maskLowSkill`, and `selectClimateVariable` and `setVersion`. Nothing can
be wired inside the folder alone. The folder holds the pure functions (the applicability and resolution of
each field) and their tests.

### Fixes that go with it

- **EF-3:** write the URL only once the variable is resolved, and add a guard so that only the latest
  dataset click wins.
- **EF-7, EF-22:** gate the URL writer so that it writes only the fields that apply, and reset
  `isLowSkillVisible` when the person leaves S2D. A gated URL writer depends on SQ-6.
- **EF-16, EF-17, EF-21, EF-23, EF-24, EF-25:** URL values. Q-307 says no new validity check. Whether a gate
  on applicability counts as a validity check is the question of SQ-6 and SQ-7.
- **EF-14, EF-19:** the CLIM-1507 time-period exception (`3-fields/TIME-PERIOD-PRESERVATION.md`) applies.
  A year that a control forces, such as the sea-level 2100, is not a pick. So it never enters layer 1.
- **EF-20:** move the station-type choice out of the step's local state. This is Download work, so it
  goes to a follow-up.
- **EF-26:** make the S2D region rule real, so that a census region does not carry into S2D.

## 7. What was missed, and where it now stands

Each finding falls in one of three groups.

**(a) Inconsistent state or stray value. A bug.** This is the bug list.

- EF-2: the version is written to the URL of an S2D dataset (click).
- EF-3: the URL disagrees with the page during a dataset switch (click).
- EF-6: the disabled box disagrees with the map. This is Q-309, still open.
- EF-7 and EF-22: `maskLowSkill` stays in the map slice after leaving S2D, and `maskLowSkill=0` is written
  to the URL of other datasets (click and URL).
- EF-18: the resolver can claim `selected` wrongly (click). The stale `ver` pick after a switch (EF-27) is
  fixed by the commit "CLIM-1508: Clear the version pick when the new variable does not keep it".
- EF-19: a year forced by a control is then treated as a pick (click). This goes against REQ-8 step 1, which
  says the record holds "only the fact of the choice". The time-period side of EF-19 is also in group (c).
- EF-20: Download station types reset when the person leaves the step (click). A follow-up.
- EF-21: `dataVal=delta` from the URL on a variable with no delta reaches the map (URL).
- EF-23: `?ver=` from the URL on S2D lands in `config.version` and is written back (URL).
- EF-24: S2D `scen`, `cmp` and `cmpTo` from the URL are stored and written back (URL).
- EF-25: `fcastType` and `fcastDisp` from the URL on a projection variable are echoed (URL).
- EF-26: the S2D region fallback is dead, so a census region can carry into S2D (click).

**(b) A drop that follows the rule. This is intended behaviour, not a bug.**

- EF-1: S2D fields are dropped when the person leaves S2D.
- EF-9: the scenario is dropped by a version change.
- EF-10: the comparison is dropped by a version change.
- EF-11: the scenario and the comparison are dropped by a variable switch that does not offer them.
- EF-12: the threshold is dropped by a variable switch that does not offer it.
- EF-13: the frequency is dropped by a variable switch that does not offer it.
- EF-15: the version is dropped by a variable with no versions. The copy in the slice is not part of this
  group, it is EF-27.

For each of these, the one thing to verify is that the value is gone from every place that held it.

**The EF-10 check.** REQ-8 step 3 says "still valid, or the default". That implies a `cmpTo` that is still
valid under the new version should survive. The check is in `raster-precalculated-climate-variable.tsx`,
around lines 79-94. The scenarios of `cmip6` are `ssp126`, `ssp245`, `ssp370` and `ssp585`. The scenarios of
`cmip5` are `rcp26`, `rcp45` and `rcp85`. They share no value. The lists in
`config/climate-variables.config.ts` follow the same split. So a version change never leaves `cmpTo` valid,
and the reset is correct.

**(c) Decided elsewhere.**

- EF-14 and EF-19: the CLIM-1507 time-period exception, a team consensus of 2026-11-17, not Renoir alone
  (`3-fields/TIME-PERIOD-PRESERVATION.md`).
- EF-16, EF-17 and EF-21 to EF-25 for what the URL gives: Q-307, closed 2026-12-02 ("We do what we can with
  what we have"). The `th` and `cmpTo` part is SQ-7.
- EF-20: Download, a follow-up.

**Not a bug.** EF-4 is a note on a confirmed document (section 8). EF-5 found no drop that breaks the
rule. EF-8 is a cause (section 1, mechanism 4).

### Other points

- **J-2 and AQ-1 (how to clear the pick).** Keeping the stale pick is a bug. It is fixed for `ver` (EF-27). The
  decided rule is that the pick is cleared when the field becomes absent or its value invalid. What remains
  is the same clearing for the other fields, and where it runs, which is the open part of AQ-1.
- **Visibility beyond `ver`.** Sections 2, 3 and 5 show that "absent" and "disabled" are decided in at
  least five places, and that the URL writer knows neither. One function per field fixes both.
- **Change of shape.** It was not covered before this investigation. Section 5 covers it. The one function
  per field must also answer "which shape", next to "applies" and "disabled".

## 8. Folder documents that disagree with the code

These are proposals. Each proposal is a "Note (2026-12-04)" line added under the text it concerns. No
proposal changes Renoir's words.

- **`CONFIRMED-CODES.md` EDGE-1a:** "`var` becomes empty" does not happen (EF-4). Proposed Note
  (2026-12-04): "In the code, `var` keeps the old variable until the fetch of the new dataset returns."
- **`resolve-version-field.ts` comment** ("the variable offers no version" means hidden): this is false for
  S2D (EF-2). Proposed Note (2026-12-04), as one extra comment line: "On S2D, `getVersions()` still answers
  `cmip6` and `cmip5`, so this function can return `selected`."
- **`OPEN-ITEMS-KEPT.md` Q-307:** the list misses `th`, `cmpTo` and `dateRange` (EF-17). Proposed Note
  (2026-12-04): "The code also stores `th`, `cmpTo` and `dateRange` without a validity check. SQ-7 asks
  whether Q-307 covers `th` and `cmpTo`."
- **`FUP-1-url-params-dropped-when-default.md`** cites `parseLowSkillVisibilityFromMapUrlParams` and
  `use-url-sync.ts:241-244`. They do not exist on this branch: they come from another branch's commit.
  Proposed Note (2026-12-04): "On this branch the reader is inline in `use-url-sync.ts` (about lines
  355-358), with the same behaviour."

Done in the pass of 2026-12-05: `PATH-A.md` §5.2 and AQ-1, `STATUS.md` "The pruning rule", and
`PICTURE-CLIM-1508.md` J-2 now state the decided rule.

## 9. Decisions for Renoir

Answered:

- **ED-1** EDGE-2 stands as confirmed (2026-12-05). No amendment.
- **ED-2** and **ED-5** are dropped. They only mattered if EDGE-2 had been amended.
- **ED-6 A disabled control.** EDGE-1b answers it for a picked value: the disabled box shows the person's
  value and cannot be changed.
- ED-3 asked whether to reopen Q-307. Q-307 is closed. For `th` and `cmpTo`, see SQ-7.
- ED-4 asked whether to override the time-period exception. That exception is a team decision. See
  `3-fields/TIME-PERIOD-PRESERVATION.md`.

Still open:

- **Q-309 The disabled control in the default case.** Load `fcastDisp=climatology` with no `maskLowSkill`.
  The box shows checked and the map draws no hatching. It is open in `OPEN-ITEMS-KEPT.md`.
- **SQ-6 and SQ-7** in `STATUS.md`. SQ-6 asks whether OUT-5 covers the write rules, which the URL writer gate
  needs. SQ-7 asks whether Q-307 covers `th` and `cmpTo`.
