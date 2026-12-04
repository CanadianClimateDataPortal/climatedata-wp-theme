Source: the follow-up entry `01-url-params-dropped-when-default.md` (Home Repo, frontend tracker, CLIM-1508 follow-up pull requests).
Snapshot date: 2026-12-04
Trimmed: the code-facts line re-headed: read on another branch, with the files that differ here named.

# Some Map URL parameters disappear from the URL, such as `maskLowSkill=1`

Status: needs-triage
Type: research
Follow-up of: CLIM-1508 (a follow-up pull request, not part of CLIM-1508)
Code facts read at: branch `CLIM-1508_Map-Selection-Store` (another branch, not in this branch's
history), commit `6366396e`. The line numbers in `lib/url-params/build-map-url-params.ts` still match
this branch. `lib/url-params/parse-map-url-params.ts` and its examples file exist only on that other
branch; here the same reading code is inline in `hooks/use-url-sync.ts`, where line numbers differ (for
example, the `replaceState` calls are at lines 127 and 462).
Paths below are relative to `apps/src/` in that repository.

## What it is

A person opens a Map link that carries a parameter. After the page loads,
the address bar no longer has that parameter. The clearest case is
`maskLowSkill=1`.

## Confirmed text

> Follow-up PR: why some parameters, such as `&maskLowSkill=1`, disappear from the URL when `1` means checked.

## Code facts

### The `maskLowSkill` case

- The writer, `lib/url-params/build-map-url-params.ts:153-155`, adds
  `maskLowSkill` with the value `0`, and only when `isLowSkillVisible` is
  `false`. It never writes `1`.
- The reader, `parseLowSkillVisibilityFromMapUrlParams` in
  `lib/url-params/parse-map-url-params.ts:194-204`, returns `undefined`
  when the parameter is missing. Only the value `0` gives `false`: any
  other value gives `true`.
- The initial state of the visibility is `true`: `features/map/map-slice.ts:91`.
- `hooks/use-url-sync.ts:241-244` calls the reader and dispatches
  `setLowSkillVisibility` when it returns a value.
- The example `mapReadThenWriteLowSkillShownIsDropped`
  (`lib/url-params/parse-map-url-params.examples.ts:103`) pins today's
  behaviour: the query `var=s2d_precip_accum&maskLowSkill=1` is written back
  without `maskLowSkill`.
- Related examples that pin the same area:
  `mapReadThenWriteS2DForecastLowSkillHidden` (line 71),
  `mapReadThenWriteS2DClimatologyLowSkillHidden` (line 89) and
  `mapReadThenWriteLowSkillHiddenKeptOnNonS2D` (line 119).

### The other parameters the writer leaves out

All in `lib/url-params/build-map-url-params.ts`. The query is rebuilt from
the store each time. A value that equals its default leaves no trace.

| Parameter | Left out when | Lines |
|---|---|---|
| `dataOpacity`, `labelOpacity` | the opacity was not picked (`opacityPicked` is false) | 136, 141 |
| `dateRange` | it equals the `dateRange` of the static configuration, or the variable is S2D and the range was not picked | 70-83 |
| `fcastType`, `fcastDisp`, `region`, `dataVal`, `clr`, `clrType`, `avg`, `ver`, `freq` | the value equals the one in the static configuration of the variable, or is `undefined` | 87-105 |
| `cmp` | `scenarioCompare` is not exactly `true` (so `cmp=0` is dropped, and `cmpTo` with it) | 60-66 |
| `th` | no threshold, or the static configuration has neither `threshold` nor `thresholds` | 50-53 |

Not left out: `var` (45-47), `scen` (55-57, written whenever set, with no
default comparison), `dataset` (130-132), `lat`, `lng`, `zoom` (147-151).

A value equal to the default is kept when no static configuration holds it:
`mapReadThenWriteExplicitDefaultForecastDisplayKept`
(`parse-map-url-params.examples.ts:135`) shows `fcastDisp=forecast` staying,
because no variable configuration sets a forecast display.

The reader also accepts `period` (`lib/url-params/parse-map-url-params.ts:132`),
and the writer has no code for it (a search of `build-map-url-params.ts`
for `PERIOD` finds nothing). Whether that counts as the same problem is not
known.

## Not known yet

- Why the writer omits `maskLowSkill=1` and the defaults above. The comments
  in the writer say only that a default adds no parameter. No reason is given
  for it in the code read here.
- Whether the omission is a defect for the people who share links, or the
  intended short URL.
- Which parameters, apart from `maskLowSkill`, a person can see disappear in
  practice. This was read from the code, not observed in a browser.
- What "`1` means checked" covers beyond `maskLowSkill`.

## Comments
