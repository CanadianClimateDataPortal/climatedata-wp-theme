Source: a working journal entry of 2026-12-04 that records Renoir's illustration of the selection slice (his notes folder).
Snapshot date: 2026-12-04
Trimmed: one sentence about the chat reworded; nothing else cut.

# CLIM-1508 selection store shape (Renoir's illustration)
Status: illustration
Captured: 2026-12-04T07:29Z (local 02:29)
Tags: clim-1508, selection-store, illustration, types

## What this is
Renoir's own illustration of the CLIM-1508 selection-store shape, saved out of a working
session. It is an illustration, not a plan or a
decision. Source: his sketch on branch `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`. The code lives in
the repo files below; this note holds the shape plus a plain description.

Files in his sketch:
- `apps/src/lib/clim1508/climate-variable-map.ts` — the field types, by namespace.
- `apps/src/features/what-is-currently-selected-by-user.ts` — the store slice to be refactored.

## The shape, in plain words
The store holds one object with three namespaces: `global`, `map`, `download`. The namespace the
earlier confirmed record called `data` is `global` in this illustration (type
`UserInterfaceVisibleGlobal`); `map` is `UserInterfaceVisibleMap`. Rename only, same namespace.

Each field is a VALUE only:
- `RequiredSelectedValue` — a string, always present, never `null`. Only `var` and `dataset`.
- `UserSelectedValue` — a string when the person picked it, `null` when not. Every other field.
  `null` means not picked, so the resolved default shows.

The store records ONLY what the person selected. It does not store:
- the default/fallback — that stays in the `climateVariable` instance;
- whether a field applies at all — that is a property of the variable's configuration, computed as
  a pure function OUTSIDE Redux, kept with the other field rules so they can grow and get their own
  tests.

When a component needs the not-applicable / defaulted / selected distinction, a pure, memoized
selector exposes it as an explicit union, computed from the stored value plus that applicability
function. Memoization yields fresh objects only when its inputs change.

This is the selected-vs-fallback separation that CLIM-1508 is about, expressed in types: the value
(store) and the applicability (pure function) are kept apart, and neither lives in the component.

## Namespaces and fields (from the illustration)
`global` (`UserInterfaceVisibleGlobal`):
- `VARIABLE_ID` (var), `DATASET` (dataset) — `RequiredSelectedValue`
- `VERSION` (ver), `THRESHOLD` (th), `SCENARIO` (scen), `DO_COMPARE` (cmp), `COMPARE_TO` (cmpTo),
  `DATE_RANGE` (dateRange), `FORECAST_TYPE` (fcastType), `FORECAST_DISPLAY` (fcastDisp),
  `FREQUENCY` (freq) — `UserSelectedValue`

`map` (`UserInterfaceVisibleMap`):
- `LATITUDE` (lat), `LONGITUDE` (lng), `ZOOM_LEVEL` (zoom), `INTERACTIVE_REGION` (region) —
  `UserSelectedValue`
- Note: `region` sits in `map` here, beside lat/lng/zoom. His working view; earlier called
  uncertain, so a lean, not a settled rule.

`download`:
- `Record<string, UserSelectedValue>`. Out of scope (OUT-3): names only, no code.

## Relation to the confirmed record
- Rename only: the confirmed record (REQ-5, DONE-1) used `data`; this illustration uses `global`.
  Same namespace under a new name. No other boundary changed.

## The illustration, verbatim
`apps/src/lib/clim1508/climate-variable-map.ts`:

```ts
export type RequiredSelectedValue = string;

export type UserInterfaceVisibleGlobal = {
    [URL_PARAMS.VARIABLE_ID]: RequiredSelectedValue;
    [URL_PARAMS.DATASET]: RequiredSelectedValue;
    [URL_PARAMS.VERSION]: UserSelectedValue;
    [URL_PARAMS.THRESHOLD]: UserSelectedValue;
    [URL_PARAMS.SCENARIO]: UserSelectedValue;
    [URL_PARAMS.DO_COMPARE]: UserSelectedValue;
    [URL_PARAMS.COMPARE_TO]: UserSelectedValue;
    [URL_PARAMS.DATE_RANGE]: UserSelectedValue;
    [URL_PARAMS.FORECAST_TYPE]: UserSelectedValue;
    [URL_PARAMS.FORECAST_DISPLAY]: UserSelectedValue;
    [URL_PARAMS.FREQUENCY]: UserSelectedValue;
};

export type UserInterfaceVisibleMap = {
    [URL_PARAMS.LATITUDE]: UserSelectedValue;
    [URL_PARAMS.LONGITUDE]: UserSelectedValue;
    [URL_PARAMS.ZOOM_LEVEL]: UserSelectedValue;
    [URL_PARAMS.INTERACTIVE_REGION]: UserSelectedValue;
};
```

`apps/src/features/what-is-currently-selected-by-user.ts`:

```ts
/**
 * What is currently applicable and selected.
 *
 * This slice stores values only: a selected field is a string, a field the
 * user has not picked is `null` and the resolved default shows. Whether a
 * field applies at all is not stored here — it is a property of the
 * variable's configuration, so it is computed as a pure function outside
 * Redux, kept with the other field rules so they can grow and get their
 * own tests. When a component needs the not-applicable / defaulted /
 * selected distinction, a pure selector exposes it as an explicit union
 * computed from the stored value plus that applicability function —
 * memoization sees fresh objects only when its inputs changed.
 */
interface UserInterfaceSelectionState {
    /**
     * What we will focus on
     */
    global: UserInterfaceVisibleGlobal;
    // Area of focus too
    map: UserInterfaceVisibleMap;
    download: Record<string, UserSelectedValue>
}
```
