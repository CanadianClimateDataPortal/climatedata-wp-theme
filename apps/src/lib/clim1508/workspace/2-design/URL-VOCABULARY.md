Source: the CLIM-1508 URL vocabulary charter (Home Repo, frontend docs) merged with the earlier `lib/clim1508/README.md` of this branch.
Snapshot date: 2026-12-04
Trimmed: section 3.4 rewritten to the current two-layer truth; Download adoption, the stale status, the machine pointers and the duplicate README sections cut.

# Climate variable URL vocabulary

The charter of `lib/clim1508/climate-variable-map.ts`: the problem it solves, the eleven "what data"
fields, what the module owns and does not own, and its value encodings. Code facts for each field live
in DATA-DESCRIPTOR-FIELDS.md and FIELD-INVENTORY.md (in 3-fields).

## 1. The problem this work solves

### 1.1. What the site is

The site (climatedata.ca / donneesclimatiques.ca) publishes climate data
collected over decades by ECCC meteorologists: past data (the code calls this
"climatology") and future projections (the code calls this "forecast"). The
content lives in WordPress; two React SPAs mounted by the theme do the data
work: `/maps/` (+ `/cartes/`) and `/download/` (+ `/telechargement/`). The
SPAs talk to several APIs, not only WordPress'.

### 1.2. The pain point

The relationship between "what data we are looking at" and "what the URL
says" has no single home in the code. The Map URL writer, the Download URL
writer, the Redux slice, the `ClimateVariable*` classes and the sidebar
components each re-state parts of the mapping, in their own words. The
consequences:

- Working on any URL/state change requires re-deriving the mapping each time,
  or loading heavy documents (see DATA-DESCRIPTOR-FIELDS.md).
- A URL and the on-screen state can disagree, because nothing enforces one
  vocabulary. Sync bugs follow.
- The `ClimateVariableInterface` classes do more than describe and validate
  the data model (as an ORM would): they also maintain state, and the Redux
  slice is heavily tied to them. There is no clear way to keep what is shown
  and what the URL carries consistent across the many API round-trips.
- The data config lives in
  `apps/src/config/climate-variables.config.ts` (about 2k lines),
  entries keyed by `id` — the string the URL carries as `&var=`.

### 1.3. Validity rule

Any valid SPA view must carry both `&var=` and `&dataset=` in the URL. The
site is read-only (no data writes). State is built only through the buttons;
if the URL is manipulated by hand, validity is the manipulator's problem.
This is a deliberate priority: valid state first, hand-edited URLs second.

### 1.4. History context

The codebase changed hands twice before Luqia: a design agency built the
WordPress site, a second agency did the React rewrite (cutting corners under
pressure), and Luqia (formerly CRIM, merged 2026-04) took over via its
Software Engineering department. Renoir joined in 2025 as the frontend
engineer and is the author of the S2D part (released late 2025). Public
record rules apply to the code repos: every commit, pull request and review comment is public.

## 2. The vocabulary: the eleven "what data" fields

The URL fields that name the data a view shows: `var`, `dataset`, `ver`,
`th`, `scen`, `cmp`, `cmpTo`, `freq`, `dateRange`, `fcastType`, `fcastDisp`.
`dataset` selects the group (like a folder: S2D, Statistically Downscaled
Global Climate Projections, ...); `var` is a predictable id string
(`frost_free_season`, `s2d_precip_accum`, `freeze_thaw_cycles`, ...).
DATA-DESCRIPTOR-FIELDS.md (in 3-fields) holds the verified per-app read/write state of
each field, checked against the code; do not restate it here. `dataset` is
a WordPress numeric term ID assigned per deployment's database
(`dataset.term_id.toString()` in the per-app writers), so the same `var`
pairs with different `dataset` numbers across deployments (prod EN/FR,
local dev, work VM); `var` is code-visible and stable, and URL portability
rests on `var`.

`region` is additionally tracked by the descriptor table today,
provisionally: its grouping — "what data" or app-specific "how" — is the
open question recorded in section 2.1, and it stays in the table pending
that question rather than as a member of the list above.

### 2.1. Known traps (recorded from the field)

- `th=` can be present in a URL while no threshold selector is visible in the
  sidebar. Examples: `?var=mean_temp&th=tg_mean&dataset=216` and
  `?var=allowance&th=allowance&scen=ssp245&ver=cmip6&dataset=219`. "The param
  exists" and "the sidebar field is shown" are two different facts.
- `fcastType`/`fcastDisp` exist only since the S2D release (late 2025), in the
  sidebar and the `ClimateVariable*` classes — not elsewhere. Anything older
  than that predates them.
- Notes disagree on which grouping `region` belongs to ("what data" vs
  app-specific "how"). That grouping question is open and is to be resolved
  and documented as part of this work, not assumed either way.

## 3. The charter: what `climate-variable-map.ts` becomes

Destination: a shared vocabulary
module for the serialization/deserialization of the state that describes
"what data" a view looks at or downloads.

### 3.1. Three representations, one canonical

1. **Config shape** (`ClimateVariableConfigInterface`) — the raw data, and
   the canonical representation for this module's transfers.
   `ClimateVariableInterface.toObject()` returns it. The current store keeps
   its own shape, heavily tied to `ClimateVariableInterface`; changing that
   is not part of the present work.
2. **Live variable** — the `ClimateVariableInterface` getters over the store.
3. **URL** — the query string the user bookmarks and shares.

`URL_PARAM_DESCRIPTORS` is the single source of truth: one entry per URL
param the vocabulary knows, naming its config property and its getter.
Params it does not carry (`dataset`, `lat`, `lng`, `zoom` — their values
live with the per-app writers and the map view) have `null` fields: the
name is known, no config/getter counterpart is claimed. `fromClimateVariable`
becomes a `toObject()` bridge to `fromConfig` (planned; see section 6, step 1), so
the config shape is what the store keeps and what the URL layer consumes.

### 3.2. What the module owns, and does not own

Owns: the param ↔ config ↔ getter mapping; value encodings (`dateRange`
comma-joined, `cmp=1` only when true, else `String()`); nulls never written.

Does not own:

- Map-view "how" fields (`lat`, `lng`, `zoom`, `dataOpacity`, ...) — they
  stay with the per-app writers (`build-map-url-params.ts`,
  `build-download-url-params.ts`).
- `dataset`, on the write side only: it is a shared "what data" field
  (section 2, and required for validity per section 1.3) and it **will be
  stored** — the selection state stores it (`global.dataset`,
  `RequiredSelectedValue`; the sketch's silent listener already fills it
  from the map slice's `setDataset`). It has no counterpart on
  `ClimateVariableInterface` because `dataset` is the group the variable
  belongs to, not a property of the variable. Today its only persistent
  form is the URL, its value coming from the WordPress API — the scattering
  of "what the user asked to see" that this work targets. Its write side
  stays composed with the per-app writers until the URL sync is wired
  through the vocabulary.
- Inclusion rules — defaults comparison, variable-support gating, S2D
  unpicked-range suppression. The transfer object carries the whole
  selection; the caller decides what belongs in a URL.
- Validation — `getValidScenarioForVersion`, threshold validity, and
  friends stay in the variable classes, where they live today.
- Heavy state (selected areas/points) — stays out of the URL by design.

### 3.3. How the apps consume it

The Map consumes it through its store sync. Download is out of scope (OUT-3):
today its URL carries only `var` and `dataset` (see DATA-DESCRIPTOR-FIELDS.md).

### 3.4. State representation

Two layers (PATH-A.md, in this folder, holds the detail):

1. **What the user explicitly selected** (layer 1): picks only. No fallback lives here. A value from
   the URL counts as a pick. `var` and `dataset` are mandatory picks: they are always in the URL, and
   when the URL lacks them, the existing bootstrap resolves them and writes them (`traces.ts`, trace 1).
   Absent or `null` for an unpicked field: open, see STATUS.md SQ-3.
2. **What is currently resolved** (layer 2): the default, with the pick on top. A pure resolver per
   field computes it; it is never stored (PATH-A AD-6). This is what the sidebar shows.

The component-facing triad (not applicable / defaulted / selected) is part of that resolved view,
never stored. React and Redux compare by identity (`Object.is`) and never call `toJSON()` for change
detection, so a canonical string is derived explicitly where value comparison is needed. A state that
needs "disabled" distinct from "defaulted" gets a named case in the view union, never a numeric
sentinel (`Infinity`/`-0` die on a JSON round-trip). Open: the binding question per field (early-load
URL parse, a silent listener, or both), decided by the requirement plus the smallest change. It is closed
for `ver`: a lazy initial state reads the URL once, and the control dispatches `userPickedField` (PATH-A
section 5.1).

## 4. The code: `climate-variable-map.ts`

  - `URL_PARAM_DESCRIPTORS`: the table of URL parameters this vocabulary
    knows, naming for each the `ClimateVariableConfigInterface` property
    that carries the value and the `ClimateVariableInterface` getter that
    reads it. Parameters the vocabulary knows but does not carry (`dataset`,
    `lat`, `lng`, `zoom` — their values live with the per-app writers and the map view) carry `null`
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

## 5. Value encodings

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

## 6. Status and next steps

Code facts (2026-12-04, branch `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`): the transfer object
`ClimateDataDataSelectorUrlSearchParams` is implemented with `fromConfig` / `fromClimateVariable` /
`fromUrl` in and `toUrlSearchParams` / `toObject` / `toParamObject` out, with encoders that match the
Map writer. `fromUrl` is called at store start-up (`features/what-is-currently-selected-by-user.ts`, the lazy initial state) and, as an illustration, during render in `components/sidebar-menu-items/emission-scenarios-control.tsx`. The branch has two known type errors, both in
`emission-scenarios-control.tsx` (BRANCH-HYGIENE.md, in 5-follow-ups).

Next steps for this module, in order:

1. `fromClimateVariable(variable)` becomes `fromConfig(variable.toObject())`; drop the getter half of
   the descriptor if nothing else needs it.
2. Optional `defaultConfigKey` per descriptor entry (the config already carries `defaultDateRange`,
   `versions`, `thresholds`, `scenarios`, `frequencyConfig`, `dateRangeConfig`); the writer compares
   selected against default, as `build-map-url-params.ts` does today.
3. Settle the `region` grouping (an open question, STATUS.md SQ-2) and record it in the descriptor table.
4. One reconciliation pass over the two vocabularies in `lib/clim1508` (the config-keyed descriptor
   table and the param-keyed visible-state types) when the groupings separate.

Replacing and removing the old sync code is not part of this module's work. Defaults need no per-field
slot here: they live in the variable's configuration, the resolver produces the value in effect, and
components consume it as a controlled `value`.
