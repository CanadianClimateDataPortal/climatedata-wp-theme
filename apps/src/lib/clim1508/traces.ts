/**
 * The situations checklist of CLIM-1508: every path the climate-variable
 * selection takes through the system, one entry per path.
 *
 * How to use it: when wiring a field manually or refactoring how the
 * selection is stored, find the trace(s) that touch that field, check its
 * "Handled today" column against the code, and update that column to the
 * field's new home as you move it. An empty "Handled today" column is a
 * visible hole: a path nothing owns yet. Do not delete a trace when its
 * move is done — rewrite its columns so the checklist keeps describing
 * the whole system, not just the part still pending.
 *
 * Each trace has four columns:
 *
 * - Path — the situation, end to end: what starts it and what the
 *   selection state and the URL each do.
 * - Handled today — where the behavior lives in the code now, by file
 *   and function. Verified against this branch; keep it true.
 * - Target home — where CLIM-1508 intends the behavior to live once the
 *   refactor lands (the selection slice, the `clim1508` vocabulary, a
 *   pure validator, ...). "None" marks a constraint the design must
 *   respect rather than a piece to move.
 * - Gap — what is undefined, unowned, or contradicts another trace.
 *   Discoveries made while verifying belong here, not in silent edits.
 *
 * This file is documentation only: no executable code, no types. It is
 * a module (`export {}`) so its path is stable for imports of nothing —
 * the comments are the content.
 */

/**
 * 1. Bootstrap — no `var` or `dataset` in the URL.
 *
 * Path: the Map opens with an empty query (or opacity params only) →
 * resolve the first dataset and its first variable as defaults → write
 * them (with default coordinates) into the URL and the store.
 *
 * Handled today: `use-url-sync.ts` — `initializeWithDefaults` plus the
 * empty-query branch of its init effect. ALREADY HANDLED ELSEWHERE,
 * TANGLED with the URL-sync hook's init effect and the taxonomy fetches.
 *
 * Target home: none — moving it is not this work's target. It is
 * recorded as a design constraint: the selection store must preserve
 * what is actively selected, and the validators and the applicability
 * function must be able to read it.
 *
 * Gap: none recorded beyond the tangling itself.
 */

/**
 * 2. Open with a full valid URL.
 *
 * Path: the Map opens with a query carrying the whole selection → parse
 * it through the `clim1508` vocabulary
 * (`ClimateDataDataSelectorUrlSearchParams.fromUrl`) → hydrate the
 * selection state → the sidebar reflects it; fields the URL omits show
 * their resolved defaults.
 *
 * Handled today: the vocabulary's `fromUrl` (`climate-variable-map.ts`) is
 * called at store start-up (`features/what-is-currently-selected-by-user.ts`,
 * the lazy initial state) and, as an illustration, during render in
 * `components/sidebar-menu-items/emission-scenarios-control.tsx`. The live
 * path is the hand-rolled per-field parse in `use-url-sync.ts`
 * (`setClimateVariableFromUrlParams` and its sibling updaters), which
 * dispatches into the `climateVariable` and `map` slices directly.
 *
 * Target home: the URL-in binding reads through the vocabulary once; the
 * selection slice is hydrated from it (see trace 6 for the binding
 * question), and defaulted fields are resolved by the resolution layer,
 * not by re-parsing.
 *
 * Gap: two parallel parsers exist until the wiring lands, and they can
 * disagree (the hand-rolled one keeps a `freq` value only when the
 * variable offers it — an inclusion rule the vocabulary's caller owns).
 */

/**
 * 3. Open with a partial URL — `var` + `dataset` only.
 *
 * Path: the Map opens with just the fields Download shares today → the
 * variable config starts from its base configuration and the present
 * params are overlaid → every field the URL omits resets to its default;
 * nothing else survives.
 *
 * Handled today: `use-url-sync.ts` — `setClimateVariableFromUrlParams`
 * spreads the matched base config (`...matchedVariable`) and assigns
 * only the params present, so omitted fields revert to defaults on
 * every reopen.
 *
 * Target home: same hydrate path as trace 2; the design accepts the
 * reset for shared links (trace 9), so this trace's behavior is the
 * correct one and stays.
 *
 * Gap: none — recorded because it is the shared-link case users actually
 * hit, and any new binding must keep the reset.
 */

/**
 * 4. User change through the sidebar.
 *
 * Path: the user picks a value in the sidebar → the control records the
 * pick in the selection slice and calls the provider setter as before →
 * the URL write stays where it is today.
 *
 * Handled today: for `ver`, `VersionsDropdown` dispatches
 * `userPickedField` (`features/what-is-currently-selected-by-user.ts`),
 * and a `?ver=` in the URL is read once into the slice's lazy initial
 * state at store start-up. `dataset` reaches the slice through an
 * `extraReducers` case on `setDataset`. Other fields only dispatch into
 * the `climateVariable` / `map` slices. The URL write is a React effect
 * in `use-url-sync.ts` (`updateUrlWithDebounce`, debounced, then
 * `history.replaceState` through `buildMapUrlParams`). The
 * listener-middleware URL write is sketched in comments in the selection
 * slice, not implemented.
 *
 * Target home: the pick path of `ver` (`userPickedField`) for each field.
 * Its shape for fields outside the `global` group, or with a non-string
 * value, is open, and so is whether the provider setter records the pick.
 * URL writes keep composing the writer of record (trace 5).
 *
 * Gap: today's writer depends on a `useEffect` dependency list — a field
 * added to the store without touching that list silently stops syncing
 * to the URL.
 */

/**
 * 5. URL write rules — the writer of record.
 *
 * Path: any URL write (bootstrap, user change, language switch) fills the
 * query, field by field, under fixed rules: `var` always when the
 * variable has an id; `th` only when the variable supports thresholds and
 * has a value; `scen` whenever set; `cmp=1` only when comparing (and
 * `cmpTo` only with it); any variable's `dateRange` when it differs from the
 * static `dateRange` value, and for an S2D variable only once `dateRangePicked`
 * is true; the remaining simple fields only when different from the
 * static config value; write order is fixed.
 *
 * Handled today: `addClimateVariableParamsToUrl` in
 * `lib/url-params/build-map-url-params.ts` (with `addMapOnlyParamsToUrl`
 * alongside it for the Map-only fields: `dataset`, opacities,
 * coordinates, the low-skill mask). All the rules above verified there.
 *
 * Target home: stays the writer of record; the selection slice's URL
 * sync composes it rather than replacing it (see the selection sketch
 * and the vocabulary's doc comment).
 *
 * Gap: `region` is written here as a simple default-compared field while
 * its classification is still open (trace 12).
 */

/**
 * 6. Back and forward — `popstate`, the URL-in binding.
 *
 * Path: the user navigates history → the browser fires `popstate` with a
 * URL the app may not have written → the selection must bind from that
 * URL the same way an open does.
 *
 * Handled today: nowhere. No `popstate` listener exists in production
 * code; the mechanism is a placeholder in the selection sketch, pending
 * the per-field binding decision (early-load parse, silent listener, or
 * both, one per field). For `ver` the binding is decided: a lazy initial
 * state reads the URL once, and the control dispatches `userPickedField`.
 * `popstate` stays unhandled; back and forward is a follow-up.
 *
 * Target home: whichever binding is chosen; the constraint any choice
 * must respect is that the selection slice keeps no reducers of its own.
 *
 * Gap: the whole path is unhandled today — a back press leaves the store
 * and the URL disagreeing.
 */

/**
 * 7. Hand-edited or invalid URL.
 *
 * Path: someone edits the query by hand or pastes a broken link → a
 * value is unknown, unparseable, or out of the supported set → the app
 * needs a defined, non-crash behavior: either accept, repair, or reject
 * with a message, per field.
 *
 * Handled today: partial and inconsistent. An unknown `dataset` falls
 * back silently to the first dataset; a known-but-invalid `freq` is
 * dropped when the variable does not offer it; forecast assertions are
 * caught and rethrown; but an unknown `var` matches no config, so no
 * variable is dispatched at all — the page stays without a variable, no
 * error, no redirect, no message.
 *
 * Target home: out of CLIM-1508 (the Q-307 answer, and OUT-5: no new
 * validity check on URL values). The work only states the policy per
 * field, in one place.
 *
 * Gap: the unknown-`var` silence; and the per-field policies that do
 * exist are scattered inline in `use-url-sync.ts` rather than stated in
 * one place.
 */

/**
 * 8. Language switch EN/FR.
 *
 * Path: the user switches locale → the current query is reconstructed on
 * the other locale's host and path, carrying the same selection.
 *
 * Handled today: `components/header-language-links.tsx` derives the query
 * from Redux state (`selectMapUrlSearch` / `selectDownloadUrlSearch`,
 * both reusing the URL writers — not `window.location.search`, which
 * lags) and builds the destination with `lib/language-switch`
 * (`buildSwitchUrl`); the vocabulary is registered in
 * `lib/url-params/param-names.ts`, whose doc comment states the shared
 * vocabulary and the switcher's reuse of it.
 *
 * Target home: unchanged in shape — the switcher keeps reading the same
 * serialization the URL sync writes, so the two cannot drift.
 *
 * Gap: on Download the query carries only `dataset`/`var` (trace 9), so
 * a language switch reloads the app onto the dataset/variable step and
 * the wizard step is lost — a documented, accepted consequence, worth
 * revisiting when Download carries more of the vocabulary.
 */

/**
 * 9. Download shared links.
 *
 * Path: a Download URL is shared and reopened → only `var` and `dataset`
 * round-trip; the wizard fills the rest from its steps; a
 * shapefile / `InteractiveRegionOption.USER` region exists on Download
 * only and never enters the URL.
 *
 * Handled today: `build-download-url-params.ts` writes `dataset` and
 * `var` and nothing else, gated by the wizard step (both cleared back on
 * step 1); the Map-side region gate (no `USER` region on the map) is
 * noted in the selection sketch's example state.
 *
 * Target home: none in CLIM-1508 — Download is out of its scope, and the
 * `download` group of the selection slice gets no logic. The
 * Download-only region value stays app-specific.
 *
 * Gap: the wizard's non-URL state (format, layers, points/areas) has no
 * persistence at all — a shared link is a restart of the wizard, not a
 * resume.
 */

/**
 * 10. Scenario-trio validation.
 *
 * Path: comparison is requested → `cmp=1` requires a selected `scen` and
 * a `cmpTo`; a URL therefore carries the full trio, a lone `scen`, or
 * none. Same family of cross-field rules: `getValidScenarioForVersion`,
 * threshold validity.
 *
 * Handled today: tangled. `getValidScenarioForVersion` lives as a method
 * on the `ClimateVariable*` classes (`lib/climate-variable-base.ts`);
 * the `cmp`/`cmpTo` pairing rule is an inline conditional in the URL
 * parse (`use-url-sync.ts`) mirrored by another in the URL write
 * (`build-map-url-params.ts`); the sidebar components re-derive
 * applicability in their own conditionals.
 *
 * Target home: pure validation functions outside Redux that read the
 * stored values — the selection sketch's second concern; components and
 * the URL paths call the same functions.
 *
 * Gap: three restatements of the trio rule that can drift; no single
 * place answers "is this combination valid?".
 */

/**
 * 11. `dataset` portability.
 *
 * Path: a URL is shared across deployments (dev / staging / production)
 * → `dataset` is a WordPress numeric term id, deployment-local: the same
 * `var` pairs with different `dataset` numbers → the URL's portability
 * rests on `var` alone.
 *
 * Handled today: the id is matched by `term_id` in `use-url-sync.ts`
 * (`setDatasetFromUrlParams`) and written in `addMapOnlyParamsToUrl`;
 * the vocabulary stores `dataset` in the selection state with no
 * `ClimateVariableInterface` counterpart (descriptor table comment).
 *
 * Target home: `var` is the portable key; `dataset` is resolved per
 * deployment like any other taxonomy reference, not treated as portable.
 *
 * Gap: nothing enforces the "var is the portable key" rule — a link
 * with `dataset` only (no `var`) resolves to that deployment's first
 * variable, which may differ across deployments.
 */

/**
 * 12. `region` classification.
 *
 * Path: the interactive-region value is read and written like a shared
 * "what data" field, but on Download the user can also upload a
 * shapefile (`InteractiveRegionOption.USER`), which the map never
 * offers — so the field may be app-specific "how" instead.
 *
 * Handled today: tracked provisionally in the vocabulary's descriptor
 * table (`climate-variable-map.ts`, the `region` entry) and called out
 * as an open classification question (`workspace/2-design/URL-VOCABULARY.md`
 * section 2.1, `workspace/1-start/STATUS.md` SQ-2); written as a
 * simple default-compared field by the Map writer (trace 5).
 *
 * Target home: one settled classification, recorded in the descriptor
 * table — shared (stays in the selection state) or app-specific (stays
 * with the per-app writers).
 *
 * Gap: the classification itself; until it settles, the selection
 * state's field list should not assume either answer.
 */

/**
 * 13. Slice extraction.
 *
 * Path: the selection slice moves out of the big store later (its own
 * slice, store, or package) → nothing about its wiring should need
 * rework.
 *
 * Handled today: the extraction contract is stated in the comment block
 * at the end of
 * `features/what-is-currently-selected-by-user.ts`: reducers may only
 * react to actions and never read another slice's state; selectors may
 * compose across the root state. The sketched `extraReducers` case
 * already obeys it (dependency on an action creator, not on the map
 * slice's shape).
 *
 * Target home: the contract travels with the slice; action creators it
 * listens to are re-exported from wherever they live.
 *
 * Gap: none in the contract; the risk is any future reducer or selector
 * added to the slice that breaks it before the extraction happens.
 */

/**
 * 14. Two-layer landing.
 *
 * Path: layer 1 holds explicit picks only, and layer 2 resolves
 * defaults plus picks into the value the components consume. Absent or
 * `null` for an unpicked field: open, see
 * `workspace/1-start/STATUS.md` SQ-3.
 *
 * Handled today: the selection slice
 * (`features/what-is-currently-selected-by-user.ts`) stores `null` for
 * an unpicked field. One field resolves through layer 2: `ver`, with the
 * pure resolver `resolveVersionField` (`lib/clim1508/resolve-version-field.ts`)
 * read through `useVersionField` (`hooks/use-version-field.ts`). It
 * returns the not-applicable / defaulted / selected view with the value
 * and the options; the parent hides the control on `not-applicable`.
 *
 * Target home: layer 1 in the selection slice; layer 2 as one pure
 * resolver per field, computed on read and never stored, as
 * `resolveVersionField` does (`workspace/2-design/PATH-A.md` AD-6).
 *
 * Gap: the `null`-in-state shape and the two-layer shape cannot both
 * hold — every consumer reading `=== null` as "defaulted" must move to
 * the triad selector when layer 2 lands, or the meanings split.
 */

export {};
