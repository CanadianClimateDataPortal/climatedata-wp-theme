# CLIM-1508 climate variable URL vocabulary

Work under ticket **CLIM-1508** ("[Map] Refactoring to simplify parameter
handling", step 3 of 3): one shared vocabulary for what the Map and Download
apps carry in their URL about the climate variable selection.

## The problem

The relationship between "what data a view shows" and "what the URL says" is
restated in several places: the Map URL writer (`../url-params/build-map-url-params.ts`),
the Download URL writer (`../url-params/build-download-url-params.ts`), the
Redux slice, the `ClimateVariable*` classes, and the sidebar components. Each
states part of the mapping in its own words, so a URL and the on-screen state
can disagree, and adding a variable or a dataset touches several files.

## What this folder is

- `climate-variable-map.ts` — the vocabulary itself:
  - `URL_PARAM_DESCRIPTORS`: one entry per tracked URL parameter, naming the
    `ClimateVariableConfigInterface` property that carries the value and the
    `ClimateVariableInterface` getter that reads it. Adding a tracked
    parameter whose value encodes as a plain string means one entry here;
    a field needing a non-generic encoding (today: `dateRange` joins years
    with commas, `scenarioCompare` writes `cmp=1` only when true) also needs
    its case handled in the value encoders of that file.
    `region` is tracked provisionally: its grouping — shared "what data"
    field or app-specific "how" — is an open classification question of
    CLIM-1508.
  - `ClimateDataDataSelectorUrlSearchParams`: a transfer object that moves a
    selection between the three representations of the same thing — the
    config object shape (`ClimateVariableInterface.toObject()`), the live
    variable's getters, and the URL query string
    (`fromConfig` / `fromClimateVariable` / `fromUrl` in,
    `toUrlSearchParams` / `toObject` / `toParamObject` out).

## What it deliberately does not own

- The per-app URL writers and their Map-view fields (`lat`, `lng`, `zoom`,
  `dataOpacity`, ...). `dataset` is a shared "what data" field that currently
  still lives with the writers; moving it here is planned.
- Inclusion rules (default comparison, variable-support gating, S2D
  unpicked-range suppression): the transfer object carries the whole
  selection; the caller decides what belongs in a URL.
- Validation (`getValidScenarioForVersion`, threshold validity): stays in the
  variable classes.
- Heavy state (selected areas, points): stays out of the URL by design.

## Value encodings

Matching `build-map-url-params.ts` so both produce compatible URLs:

- `dateRange` joins its years with `,` (e.g. `1990,2020`)
- `scenarioCompare` writes `cmp=1` only when true, nothing when false
- every other tracked value is written as its `String()` form
- `null`/`undefined` values are omitted, never written as empty strings

Parameter write order follows the Map writer's, for readable, diffable URLs.

## Status

Experiment on branch `CLIM-1508_Map-Selection-Store.RENOIRS`. Planned next:
`fromClimateVariable` reduces to `fromConfig(variable.toObject())`; an
optional `defaultConfigKey` per descriptor entry for the writer's default
comparison; the store's URL sync reads and writes through this vocabulary;
Download adopts it step by step (today its URL carries only `dataset` and
`var`).

## Tests and checks

```shell
./dev.sh test-apps apps/src/lib/clim1508   # unit tests, once added
./dev.sh typecheck-apps                    # type check over apps/
```
