Source: the follow-up entry `02-url-search-params-order.md` (Home Repo, frontend tracker, CLIM-1508 follow-up pull requests).
Snapshot date: 2026-12-04
Trimmed: the code-facts line re-headed: read on another branch, with the files that differ here named.

# A predictable order of the Map URL search parameters

Status: needs-triage
Type: task
Follow-up of: CLIM-1508 (a follow-up pull request, not part of CLIM-1508)
Code facts read at: branch `CLIM-1508_Map-Selection-Store` (another branch, not in this branch's
history), commit `6366396e`. The line numbers in `lib/url-params/build-map-url-params.ts` still match
this branch. `lib/url-params/parse-map-url-params.ts` and its examples file exist only on that other
branch; here the same reading code is inline in `hooks/use-url-sync.ts`, where line numbers differ (for
example, the `replaceState` calls are at lines 127 and 462).
Paths below are relative to `apps/src/` in that repository.

## What it is

The order of the parameters in the Map address bar follows the order of the
code that writes them. `var` is first, but `dataset` comes late.

## Confirmed text

> Follow-up PR: a predictable order of the URL search parameters, `var` first and `dataset` right after.

## Code facts

### The write order today

`buildMapUrlParams` (`lib/url-params/build-map-url-params.ts:169-184`) calls
`addClimateVariableParamsToUrl` (39-106), then `addMapOnlyParamsToUrl`
(117-156). The order of the keys, when all of them are present:

1. `var` (46), `th` (52), `scen` (56), `cmp` (61), `cmpTo` (64), `dateRange` (81)
2. the simple fields, in the order of the list at lines 87-97: `fcastType`,
   `fcastDisp`, `region`, `dataVal`, `clr`, `clrType`, `avg`, `ver`, `freq`
3. `dataset` (131)
4. `dataOpacity` (138), `labelOpacity` (143)
5. `lat`, `lng`, `zoom` (148-150)
6. `maskLowSkill` (154)

The example `mapReadThenWriteFullWriteOrder`
(`lib/url-params/parse-map-url-params.examples.ts:177`) pins this order: the
link is given in the reverse order, and the expected query comes back in the
order above, with `dataset=30` after `ver` and `freq`.

So `dataset` is written after up to nine optional fields. With few optional
fields it lands right after `var` and `th`. The position of `dataset`
therefore depends on what else is set.

### A first-load path writes another order

The hand-built block of `initializeWithDefaults`
(`hooks/use-url-sync.ts:331-348`) writes `var`, `th`, `dataset`, `lat`, `lng`,
`zoom`, and sets `lastUrlUpdateRef`. It is the subject of a CLIM-1507 follow-up entry in the Home Repo (not copied).
It is still in the code at this commit.

### An order difference alone does not rewrite the address bar

- `haveParamsChanged` (`hooks/use-url-sync.ts:64-86`) compares the number of
  keys, then each new key against the current value (`lat` and `lng` with a
  tolerance of 0.0001). It does not look at the order.
- The write at lines 115-120 happens only when `haveParamsChanged` is true
  and the new URL differs from `lastUrlUpdateRef.current`.
- The consequence, read from the code: a link whose parameters are in
  another order keeps that order in the address bar until another change
  produces a write. Then the whole query comes back in the writer's order.

## Not known yet

- Which order is wanted beyond `var` first and `dataset` right after.
- Whether a link in another order must be rewritten on load, or left alone.
- Whether the Download app (`lib/url-params/build-download-url-params.ts`) and
  the language switcher share this wish. The language switcher reads the same
  builder through `selectMapUrlSearch`.
- Whether any test, link or documentation outside the examples file depends
  on the current order. Not searched.

## Comments
