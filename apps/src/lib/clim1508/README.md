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
  - `URL_PARAM_DESCRIPTORS`: the table of URL parameters this vocabulary
    knows, naming for each the `ClimateVariableConfigInterface` property
    that carries the value and the `ClimateVariableInterface` getter that
    reads it. Parameters the vocabulary knows but does not carry (`lat`,
    `lng`, `zoom` — their values live with the map view) carry `null`
    fields: they are skipped where a
    config/getter counterpart is needed, and retained raw on a URL
    round-trip. Adding a tracked parameter whose value encodes as a plain
    string means one entry here; a field needing a non-generic encoding
    (today: `dateRange` joins years with commas, `scenarioCompare` writes
    `cmp=1` only when true) also needs its case handled in the value
    encoders of that file.
    `region` is tracked provisionally: whether it is a shared "what data"
    field or an app-specific "how" field is an open classification question
    of CLIM-1508.
  - `ClimateDataDataSelectorUrlSearchParams`: a transfer object over
    `URLSearchParams` that moves one selection between the three
    representations of the same thing — the config object shape
    (`ClimateVariableInterface.toObject()`), the live variable's getters,
    and the URL query string (`fromConfig` / `fromClimateVariable` /
    `fromUrl` in, `toUrlSearchParams` / `toObject` / `toParamObject` out).
    `URL` and `URLSearchParams` own the serialization, so outputs are
    deterministic and consumers compare the derived strings by value.

## What it deliberately does not own

- The per-app URL writers and their Map-view fields (`lat`, `lng`, `zoom`,
  `dataOpacity`, ...). `dataset` **will be stored** — the selection state
  stores it (it is the group the variable belongs to, not a property of the
  variable, so it has no `ClimateVariableInterface` counterpart); until the
  URL sync is wired, its write side stays composed with the per-app writers.
- Inclusion rules (default comparison, variable-support gating, S2D
  unpicked-range suppression): the transfer object carries the whole
  selection; the caller decides what belongs in a URL.
- Validation (`getValidScenarioForVersion`, threshold validity): stays in the
  variable classes.
- Heavy state (selected areas, points): stays out of the URL by design.

## Value encodings

Matching `build-map-url-params.ts` so both produce compatible URLs.
`addClimateVariableParamsToUrl` in that file is the right shape for this
work and stays the writer of record — it takes the `URLSearchParams` to
fill, the selected config and the default config, and owns the per-field
write rules; the URL-sync work composes it rather than replacing it:

- `dateRange` joins its years with `,` (e.g. `1990,2020`)
- `scenarioCompare` writes `cmp=1` only when true, nothing when false
- every other tracked value is written as its `String()` form
- `null`/`undefined` values are omitted, never written as empty strings

Parameter write order is the descriptor table's entry order, for readable, diffable URLs.

## Status

Sketch on branch `CLIM-1508_Map-Selection-Store.RENOIRS`; the direction is
not final. Planned next: `fromClimateVariable` reduces to
`fromConfig(variable.toObject())`; the store's URL sync
reads and writes through this vocabulary, composing the writer of record;
Download adopts it step by step
(today its URL carries only `dataset` and `var`). Defaults need no
per-field slot here: they live in the variable's configuration, the
resolution layer produces the effective per-field value, and components
consume it as a controlled `value`.

## Sketches elsewhere in this branch

The idea files of this work, kept few and small so they stand out from the
rest of the code. Each sketch lives with the code it sketches and moves to
its real home when its idea graduates; the line here is deleted then.

- `../../features/what-is-currently-selected-by-user.ts` — the
  selection state: the user's explicit selections only (sparse picks);
  applicability and the not-applicable / defaulted / selected triad are
  derived by selectors, never stored. Updated silently by reacting to the
  same dispatched actions (`extraReducers`), with the URL-sync half
  sketched in comments (listener middleware out, `popstate` in).
- `../../app/store.ts` — where that state would live: registered as
  `whatIsCurrentlySelectedByUser`.
- `traces.ts` — the situations checklist: every path the climate-variable
  selection takes through the system (open, change, back/forward, share,
  switch, validate), each with where it is handled today, its target home,
  and the gaps found while verifying. The column to check when wiring a
  field manually or refactoring; an empty "Handled today" column is a
  visible hole.

## Tests and checks

```shell
./dev.sh test-apps apps/src/lib/clim1508   # unit tests, once added
./dev.sh typecheck-apps                    # type check over apps/
```
