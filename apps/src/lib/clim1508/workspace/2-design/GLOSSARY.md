Source: new, written 2026-12-04 from PATH-A.md, the selection slice and the version resolver of this branch.
Snapshot date: 2026-12-04
Trimmed: nothing (new document). The entries are meant to move later to the frontend glossary in the Home Repo.

# Glossary for CLIM-1508 Path A

Each entry: the meaning, then the code name it maps to. Paths are relative to `apps/src/`.

**Field.** One sidebar control, and the URL parameter that carries its value: `ver`, `scen`, `th`, `freq`,
`region`, and so on.
Code: a key of `URL_PARAMS` in `lib/url-params/param-names.ts`.

**Climate variable.** The data the map shows, such as "Wet Days", with its configuration: options,
defaults and rules. It describes the variable; under Path A it does not hold the selection.
Code: an instance of `ClimateVariableBase` or a subclass (`lib/climate-variable-base.ts`), typed
`ClimateVariableInterface`, read with `useClimateVariable()`. Its stored data has the shape
`ClimateVariableConfigInterface`.

**Pick.** A value the person explicitly chose for a field, in the sidebar or through the URL they opened.
A value in the URL counts as a pick. `var` and `dataset` are always picks.
Code: `userPickedField({ field, value })` writes it; a `?ver=` is read at store start-up.

**Activation.** What the person does to choose: a click, a tap, a key press. Not a DOM event name. The
target: any activation records a pick, including a re-pick of the value already shown. Today a keyboard
re-pick of the shown value is not recorded (PATH-A AQ-10).
Code: `onValueChange`, plus `captureSelectionIntent` (`lib/capture-selection-intent.ts`) for a re-pick.

**Default.** The value a field shows when nothing was picked, or when the pick no longer applies. The
climate variable decides it. The `defaulted` view shows the value in effect (`getVersion()`). That value can be
carried over from the previous variable, so it is not always the variable's own default.
Code: the class getters, for example `getVersions()[0]`; for `freq`, `getDefaultFrequency(config, section)`.

**In effect.** The value the rest of the app (the map, the URL writer) uses now. While the class still
holds the selection, it is the getter's answer.
Code: `variable.getVersion() ?? options[0]` in `resolveVersionField`.

**Resolved value.** What the field shows: the pick if it applies and is in effect, otherwise the value in
effect (`getVersion()`). When no pick applies, that value can be carried over from the previous variable, so
it is not always the variable's own default.
Code: `field.value`, returned by the resolver.

**Applicable.** Whether a field exists at all for the current climate variable. Version does not apply to
S2D, for example.
Code: the `not-applicable` view.

**Layer 1.** What the person explicitly selected: picks only, never a fallback. Groups: `global` (data
fields; called `data` in the confirmed codes) and `map`. Absent or `null` for an unpicked field: open, see
STATUS.md SQ-3.
Code: the slice `whatIsCurrentlySelectedByUser` (`features/what-is-currently-selected-by-user.ts`), types
`UserInterfaceVisibleGlobal` and `UserInterfaceVisibleMap` (`lib/clim1508/climate-variable-map.ts`).

**Layer 2.** What is currently resolved, per field: the value, the options and the view. Computed by a pure
function, never stored (PATH-A AD-6).
Code: `resolveVersionField` (`lib/clim1508/resolve-version-field.ts`), read through `useVersionField()`
(`hooks/use-version-field.ts`).

**View.** The state a resolver returns for a field. One of three:
- `not-applicable`: the field does not apply; the parent hides it.
- `defaulted`: the field shows the value in effect (`getVersion()`), because there is no pick or the pick is
  not in effect. That value can be carried over from the previous variable, so it is not always the
  variable's own default.
- `selected`: the field shows the person's pick, and that pick is in effect.

Code: the union `VersionFieldView`. A field that needs "disabled" gets its own named case later.

**Carry-over.** On a switch of climate variable, the old values that are still valid are copied into the
new variable's configuration, one field at a time. After the copy, a carried value looks like a pick.
Code: the blocks in `selectClimateVariable` (`context/climate-variable-provider.tsx`).

**S2D.** Seasonal to Decadal Forecasts: the dataset of forecasts. Its variables use their own sidebar.
Code: `S2DClimateVariable` (`lib/s2d-climate-variable.ts`), detected with `instanceof` in `hooks/use-s2d.ts`.

**AHCCD.** A dataset type (`ahccd`). For it, the analyze class offers no
versions, no date range and the station mode.
Code: `datasetType === 'ahccd'` in `RasterAnalyzeClimateVariable` (`lib/raster-analyze-climate-variable.ts`).

**Station variable.** A variable shown at stations, not on a grid. Most sidebar fields do not apply to it.
Code: `StationClimateVariable` (`lib/station-climate-variable.ts`) and `StationDataClimateVariable`.

**Spike.** The worked example of Path A, with this folder: the '`CLIM-1508: SPIKE Path-A`' self-contained commit
(full subject: "CLIM-1508: SPIKE Path-A selection store, version field and workspace"). Refer to it by that
identifier, not by its hash.

**Home Repo.** The private wrapper repository that holds the working documents of this project. It is
not this code repo.

**binscratch.** Renoir's private git remote. This branch, with this folder, is pushed there and never to
a pull request. Renoir pushes the '`CLIM-1508: SPIKE Path-A`' self-contained commit to it, on branch
`CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`, which starts from
`CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`.
