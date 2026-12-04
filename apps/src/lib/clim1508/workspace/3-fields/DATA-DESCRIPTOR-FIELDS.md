Source: the data descriptor fields note (Home Repo, frontend docs, CLIM-1508 folder), checked against the code on 2026-11-23.
Snapshot date: 2026-12-04
Trimmed: the "W when set" cells for ver, freq, dateRange, fcastType and fcastDisp corrected to the real write rule; Download marked as context only.

# Data Descriptor Fields: Shared "What Data" Vocabulary Between Map and Download

## Summary

Renoir's framing: eleven URL fields — `var`, `dataset`, `ver`, `th`, `scen`, `cmp`,
`cmpTo`, `freq`, `dateRange`, `fcastType`, `fcastDisp` — describe **what data** is
being looked at, independent of which app is looking at it. The Map (`/maps/`) and
Download (`/download/`) apps each add their own **how** fields on top: the Map has
`region` (classification open, STATUS.md SQ-2), `lat`, `lng`, `zoom`; Download has its own selection mechanism.

This note exists so that claim does not have to be re-explained from memory each
time: it states the model, then checks it against the code of both apps as the
code stands today (repo read 2026-11-23). Section "Current verified state" is
code fact, with citations. Section "Aspirational / stated direction" is explicitly
*not* code fact — it is Renoir's stated intent, kept separate on purpose.

## The conceptual model

- **What data** — the climate dataset, variable, model version, threshold,
  scenario, frequency, time period and forecast framing. This selects *which
  numbers* the backend would return, regardless of how the user looks at them.
  Both apps query the same WordPress-backed dataset/variable taxonomy and the
  same `ClimateVariableBase`-derived config for every other "what" field — see
  the Entrance Hops and Data Origin sections of
  DATA-SELECTION-FIELDS.md (in 3-fields).
- **How** — app-specific mechanics layered on top of the same data selection:
  for the Map, where the viewport is pointed (`region`/`lat`/`lng`/`zoom`); for
  Download, how the user picks an area to extract data for, and how the result
  is packaged and delivered.

Both apps share one Redux slice for the "what data" side
(`climateVariable`, read through `ClimateVariableBase` getters in
`apps/src/lib/climate-variable-base.ts`, instantiated by
`apps/src/context/climate-variable-provider.tsx`). The apps diverge only in
**which of these fields each app's URL-sync hook actually puts on the query
string**, and in which UI step exposes them. That divergence is the subject of
the next section.

## Current verified state

Download is out of scope for CLIM-1508 (OUT-3). The Download columns and sections below are context
only. The Map write rules were checked again on 2026-12-04 in `lib/url-params/build-map-url-params.ts`
(lines 39-106).

### The eleven "what data" fields: Map vs. Download

| Field | Map URL (R/W) | Download URL (R/W) | Download UI uses the value? |
| --- | --- | --- | --- |
| `var` | R, W | **R, W** | Yes — step 1/2, same `setClimateVariable` flow |
| `dataset` | R, W | **R, W** | Yes — step 1, same flow |
| `ver` | R (unchecked), W when stored and different from the static config value for that key (no static value exists for this key in practice, so it is written whenever stored) | **No** | Yes, internally — `VersionDownloadFields` (`apps/src/components/download/ui/version-download-fields.tsx`) calls `setVersion`/`getVersion()` from the shared `useClimateVariable()` hook, in `StepVariableOptions` (`apps/src/components/download/step-variable-options.tsx`) |
| `th` | R only when config has `thresholds`/`threshold`, W only then | **No** | Yes, internally — `ThresholdSelect` (`apps/src/components/download/ui/threshold-select.tsx`) calls `setThreshold`/`getThreshold()`, same step |
| `scen` | R, W whenever set | **No** | **No** — no call to `setScenario`, and `EmissionScenariosControl` (the Map's scenario picker) is not imported anywhere under `apps/src/components/download/` |
| `cmp` | R, W only when true | **No** | **No** — no reference to `setScenarioCompare`/compare-scenario UI anywhere under `apps/src/components/download/` |
| `cmpTo` | R only with `cmp=1`, W only then | **No** | **No** — same search found nothing under `apps/src/components/download/` |
| `freq` | R with a check, W when stored and different from the static config value (only `test_variable` has a static `frequency`) | **No** | Yes, internally — `step-additional-details.tsx` calls `setFrequency`/`getFrequency()` (`apps/src/components/download/step-additional-details.tsx`) |
| `dateRange` | R, W when stored and different from the static `dateRange` (only `allowance` has one); for S2D only once picked (`dateRangePicked`) | **No** | Yes, internally — same file, `setDateRange`/`getDateRange()` |
| `fcastType` | R with a check, W when stored and different from the static config value for that key (no static value exists for this key in practice, so it is written whenever stored) | **No** | Yes, internally, S2D only — `StepVariableOptions` renders `ForecastTypeDropdownS2D` (reused from the Map sidebar) and reads `climateVariable.getForecastType()` |
| `fcastDisp` | R with a check, W when stored and different from the static config value for that key (no static value exists for this key in practice, so it is written whenever stored) | **No** | **No** — no reference to `ForecastDisplayDropdownS2D`, `setForecastDisplay`, or `fcastDisp` anywhere under `apps/src/components/download/`, `apps/src/features/download/`, or `apps/src/hooks/use-download*.ts` |

The decisive evidence for the "No" column: `buildDownloadUrlParams`
(`apps/src/lib/url-params/build-download-url-params.ts`) is the Download app's
*only* URL-query writer, and it only ever sets or deletes `URL_PARAMS.DATASET`
and `URL_PARAMS.VARIABLE_ID`, gated on `currentStep > 1`. Symmetrically, the
URL-processing effect of `useDownloadUrlSync`
(`apps/src/hooks/use-download-url-sync.ts`) only ever reads
`URL_PARAMS.DATASET` and `URL_PARAMS.VARIABLE_ID` off `window.location.search`
— no other "what data" param is read on load. Both are quoted in full below
because they are the whole contract:

> "Simpler than the map URL sync since we only need dataset and variable" —
> doc comment on `useDownloadUrlSync`, `apps/src/hooks/use-download-url-sync.ts`.

So: **of Renoir's eleven fields, Download shares only two (`var`, `dataset`) on
the URL today.** Five more (`ver`, `th`, `freq`, `dateRange`, `fcastType`) are
used *inside* the Download wizard — through the same shared
`climateVariable`/`ClimateVariableBase` getters and setters the Map uses — but
their values never round-trip through the Download URL; a shared Download link
only ever carries the dataset and variable, and reopening it resets version,
threshold, frequency, date range and forecast type to each variable's defaults.
Three fields (`scen`, `cmp`, `cmpTo`) and one (`fcastDisp`) have no Download
code path at all today — not in the URL and not in the wizard UI.

A field the Mappings doc already flags, worth stating because it sits right
next to this list: `avg` (`AVERAGING_TYPE`) is a "what data" field whose only
setter call site is a Download step (`setAveragingType` in
`apps/src/components/download/step-additional-details.tsx`) — per
FIELD-MAPPINGS.md (in 3-fields),
row FL-15, "called by a Download step only", "none on the Map" sidebar. It is
not one of Renoir's eleven named fields, so it is not in the table above, but
it is a genuine "what data" field and Download-specific in the opposite
direction: a field Download uses that the Map sidebar does not expose at all.

### Map's "how" fields (verified)

Per FIELD-MAPPINGS.md (in 3-fields)
("How to see" table): `region` (classification open, STATUS.md SQ-2; `INTERACTIVE_REGION`), `lat`, `lng`, `zoom`
(plus colour/opacity/mask fields not relevant here). `region` selects which
interactive-region layer the Map displays (grid cells, census subdivisions,
health regions, watersheds); `lat`/`lng`/`zoom` are the Leaflet viewport,
stored in `map.mapCoordinates` and written/read together.

### Download's own "how" fields (verified)

Download has no URL-level equivalent of `lat`/`lng`/`zoom`/`region` — none of
the four is read or written by `buildDownloadUrlParams` or
`useDownloadUrlSync` (same evidence as above: those two functions touch only
`dataset` and `var`). Instead Download carries its own, separate,
**URL-invisible** Redux state in `apps/src/features/download/download-slice.ts`:

- `selectionMode: 'cells' | 'region'` — which selection tool `RasterDownloadMap`
  (`apps/src/components/download/raster-download-map.tsx`) shows, switched by
  `SelectionModeControls` (`apps/src/components/download/ui/selection-mode-controls.tsx`),
  dispatched through `setSelectionMode`. Own slice key, not shared with the Map.
- `zoom`, `center` — the Download map's own Leaflet viewport, initialized to
  `DEFAULT_ZOOM`/`CANADA_CENTER` (`apps/src/lib/constants.ts`) in the slice's
  `initialState`. A separate pair of keys from the Map's `map.mapCoordinates`,
  and neither is URL-synced.
- `selection`, `selectionCount` — the user's chosen cells/regions on the
  Download map, also slice-only.

One genuine overlap exists at the *data-model* level, not the URL level: the
shared `getInteractiveRegion()` getter (the same one the Map's `region` field
reads) is reused by `StepLocation`
(`apps/src/components/download/step-location.tsx`) to detect shapefile mode:
`const isShapefileMode = climateVariable?.getInteractiveRegion() === InteractiveRegionOption.USER;`
(`InteractiveRegionOption.USER`, `apps/src/types/climate-variable-interface.ts`,
commented `// user defined region, i.e. shapefile`). So the concept behind
Map's `region` field does extend into Download's variable config — but, per
the URL evidence above, that value is never read from or written to the
Download URL; it only drives which step-4 UI renders.

### Shapefile upload — this is real, implemented code today

Renoir's "idea of letting a user upload their own Shapefile to select an
arbitrary area instead of using `region`" is **not just an idea — it exists in
the Download app today**:

- `apps/src/components/download/ui/shapefile-upload.tsx` — the upload UI
  (`ShapefileUpload`), with a `FileInput`, a processing/validity state, and a
  warnings popover (`ShapefileWarningsMessage`,
  `apps/src/components/download/ui/shapefile-warnings-message.tsx`).
- `apps/src/hooks/use-shapefile.ts` — the shapefile state machine consumed by
  both `ShapefileUpload` and `StepLocation` (`file`, `errorCode`, `isFileValid`,
  `selectedShapes`, `isSelectionValid`).
- `apps/src/components/download/map-layers/shapefile-geojson-layer.tsx` — the
  Leaflet layer that draws the parsed shapefile shapes
  (`DisplayableShape`, `apps/src/lib/shapefile`).
- `apps/src/components/download/step-location.tsx` gates step 4's validity on
  shapefile state specifically when `isShapefileMode` is true (see above), and
  shows a shapefile-specific error (`getShapefileErrorMessage`) instead of the
  "select a region on the map" message otherwise.

So the Shapefile path is wired through `InteractiveRegionOption.USER`, the
same enum value the Map's `region` field would otherwise hold — Download
substitutes a user-uploaded shape for a `region=` pick, exactly as Renoir
described, and this substitution already ships in code, not merely as intent.
What stays unverified / future, if anything, is covered in the next section.

## Aspirational / stated direction (not code fact)

The following is **not drawn from code** — it is Renoir's framing of intent
from the discussion that produced this document, kept separate from the
verified section above on purpose:

- Renoir frames Shapefile upload as conceptually "Download's own `region`
  substitute" — i.e., the way Download expresses its equivalent of the Map's
  area-of-interest concept. The verified section above confirms the mechanism
  exists in code and is wired through the same `InteractiveRegionOption.USER`
  value the Map's `region` field uses; this entry records only the
  *framing* ("this is the conceptual slot Shapefile fills") as something
  Renoir said, not something re-derived from a code comment or commit.
- No other forward-looking claim from that discussion was passed down for
  this document; everything else above was checked against the current `main`
  tree of the live repo.

## See also

For URL-parameter mechanics, getters/setters, sidebar components, render
conditions, dependencies between fields, and option value sets — on the Map
side — see
DATA-SELECTION-FIELDS.md (in 3-fields) and its
per-field lookup table,
FIELD-MAPPINGS.md (in 3-fields).
This document does not repeat that table; it only states which of its rows
Download does and does not also exercise, and why.
