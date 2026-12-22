
/**
 * **whatIsCurrentlySelectedByUser** -- the state of what the user has
 * selected and what the app can control on screen. This is the core of the
 * CLIM-1508 work.
 *
 * This state is an example of what the URL state should be; it is not a
 * representation of the state inside the `climateVariable` object.
 */

import {
	createAction,
	createSlice,
} from '@reduxjs/toolkit';

// `setDataset` is the map slice's action creator. This file reacts to the
// action it dispatches; it never dispatches the map slice's actions itself.

import { setDataset } from './map/map-slice';

// Same contract for the climate variable slice's action creators.
import { setClimateVariable, updateClimateVariable } from '@/store/climate-variable-slice';

import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';

import {
	ClimateDataDataSelectorUrlSearchParams,
	type UserInterfaceVisibleMap,
	type UserInterfaceVisibleGlobal,
	type UserSelectedValue,
} from '@/lib/clim1508'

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

/**
 * Example of a state.
 *
 * The design still needs refinement. This state represents the app's
 * current live state, not every possible state: only what is currently
 * applicable. The download app and the full map are never active at the
 * same time (the download app contains a map, and that map is where a
 * region is selected, including an uploaded shapefile).
 *
 * Continuing here with example of: **`?var=wet_days&dataset=216`**  <https://dev-en.climatedata.ca/maps/?var=wet_days&dataset=216&lat=45.93348&lng=-71.29921&zoom=10>
 */
export const whatIsCurrentlySelectedByUser: UserInterfaceSelectionState = {
	global: {
		var: 'wet_days',				// Contrary to the other fields, when not selected by user, this must become what was resolved and explicitly set
		dataset: '216',					// Same as above. var and dataset are special cases.
		ver: null,							// Missing in URL; app-sidebar will show default. In this case 'cmip6',
		th: null,								// Missing in URL; app-sidebar will show default. In this case 'r1mm'
		scen: null,							// Missing in URL; app-sidebar will show default. In this case 'ssp245'
		cmp: null,							// '1' when comparing; null when not. The trio constraint lives in the validation functions: cmp=1 requires a selected scen and a cmpTo
		cmpTo: null,						// Only meaningful together with cmp=1
		dateRange: null,				// Missing in URL; app-sidebar will show default. In this case '2040-2070'
		fcastType: null,				// Not applicable for this dataset&var; the selector's applicability function says so — stored `null`, the sidebar hides it
		fcastDisp: null,				// Not applicable for this dataset&var; same as above
		freq: null,							// Missing in URL; app-sidebar will show default. In this case 'ann'
	},
	map: {
		lat: '45.93348',
		lng: '-71.29921',
		zoom: '10',
		region: null,						// Missing in URL; app-sidebar will show default. In this case 'gridded_data' InteractiveRegionOption.GRIDDED_DATA
	},												// ^ region in map cannot have InteractiveRegionOption.USER
	download: {
		// out of scope
		// region: null,				// About region: Only on download we can use our own InteractiveRegionOption.USER and upload our own shapefile
	},
};

const initialState: UserInterfaceSelectionState = {
	global: {
		var: '',
		dataset: '',
		ver: null,
		th: null,
		scen: null,
		cmp: null,
		cmpTo: null,
		dateRange: null,
		fcastType: null,
		fcastDisp: null,
		freq: null,
	},
	map: {
		lat: null,
		lng: null,
		zoom: null,
		region: null,
	},
	download: {
	}
}

/**
 * A `ver` value in the page URL counts as a user pick: a shared or
 * reloaded link restores what the user picked. Only `ver` is read from the
 * URL for now; the other fields keep the initial values above until each
 * one is wired the same way.
 *
 * There is no `window` outside a browser (a test without a DOM), and an
 * absent or empty `ver` is no pick.
 */
const readPickedVersionFromUrl = (): UserSelectedValue => {
	if (typeof window === 'undefined') {
		return null;
	}
	const params = ClimateDataDataSelectorUrlSearchParams.fromUrl(
		new URL(window.location.href),
	).toParamObject();
	return params.ver || null;
};

/**
 * The user picked a value for one field, in a sidebar control. It is
 * dispatched on every pick, including a pick of the value already shown:
 * that still turns a resolved default into an explicit pick.
 */
export const userPickedField = createAction<{
	field: keyof UserInterfaceVisibleGlobal;
	value: string;
}>('whatIsCurrentlySelectedByUser/userPickedField');

/**
 * The slice keeps no reducers of its own. How a field's value enters this
 * state is the open binding question, not a decision; the requirement and
 * the smallest footprint of change will decide. Candidate mechanisms:
 *
 * - Early in load: read the URL, parse it through the `clim1508`
 *   vocabulary, and the state knows what is selected — no listener at all.
 * - A silent listener: `extraReducers`, Redux's same-action listener —
 *   when another slice dispatches an action, this slice updates its own
 *   state in reaction. The dispatched action is the event; the caller
 *   never needs to know this slice exists.
 * - Both, one per field, as the footprints suggest.
 *
 * Whatever binds, it must tell a user pick apart from a system resolution:
 * they go to different layers (see the two-layer note below). The
 * remaining map-slice setters (`setVariable`, `setThresholdValue`,
 * `setInteractiveRegion`, `setMapCoordinates`, ...) get the same treatment
 * as their fields join this state — one by one, wired manually; what this
 * branch adds is the scaffolding (the descriptor table, the one-case
 * `addCase` illustration, the listener sketch, the contract below), not a
 * bulk wiring of the fields.
 */
const slice = createSlice({
	name: 'what-is-currently-selected-by-user',
	// A lazy initializer: the URL is read when the store initializes this
	// slice, not when this module is imported.
	initialState: (): UserInterfaceSelectionState => ({
		...initialState,
		global: {
			...initialState.global,
			ver: readPickedVersionFromUrl(),
		},
	}),
	reducers: {},
	extraReducers: (builder) => {
		// Illustration of the silent-listener mechanism, one case, kept
		// minimal. It does not yet tell a user pick apart from a system
		// resolution — that distinction belongs to the open binding
		// question above, not to this case.
		builder.addCase(setDataset, (state, action) => {
			// `var` and `dataset` are the special cases: never "unselected"
			// in a valid view. A null dataset is the bootstrap state, before
			// the first dataset/variable redirect resolves.
			state.global.dataset =
				action.payload === null ? '' : String(action.payload.term_id);
		});

		builder.addCase(userPickedField, (state, action) => {
			state.global[action.payload.field] = action.payload.value;
		});

		// An update that clears the version (for example, a download step
		// reset) clears the pick too.
		builder.addCase(updateClimateVariable, (state, action) => {
			const update: Partial<ClimateVariableConfigInterface> | null = action.payload;
			if (
				update &&
				'version' in update &&
				update.version == null
			) {
				state.global.ver = null;
			}
		});

		// A new climate variable (a switch, or the load of a URL) carries
		// the version in effect for it: the provider keeps the previous
		// version only when the new variable offers it, and a variable
		// with no versions gets none. A pick that differs from that
		// version is no longer in effect, so it is cleared and the default
		// shows. On a URL load both sides read the same `?ver=`, so the
		// pick stays. A `null` payload (no variable) changes nothing.
		builder.addCase(setClimateVariable, (state, action) => {
			const config: ClimateVariableConfigInterface | null = action.payload;
			if (
				config &&
				config.version !== state.global.ver
			) {
				state.global.ver = null;
			}
		});
	},
});

export default slice.reducer;

/**
 * Two layers, and the slice name names the first one exactly:
 *
 * 1. **What the user explicitly selected** — this state, in its intended
 *    shape. Sparse: a field the user picked is present with its value; a
 *    field they have not picked is absent, never `null`. `var`/`dataset`
 *    enter here only when the user picks them. No fallback lives here,
 *    ever.
 * 2. **What is currently resolved** — the effective state: resolved
 *    defaults plus the explicit picks on top. This is what the sidebar
 *    shows as current values, and what the URL projects — through the
 *    writer of record's per-field inclusion rules
 *    (`addClimateVariableParamsToUrl`: `var` is always written, other
 *    fields have their own gates, some write only when they differ from
 *    the default). Whether this layer is stored or derived by a pure
 *    `resolveSelection(variable, selected)` is part of the open
 *    architecture question — the defaults already live in the variable's
 *    configuration.
 *
 * The example state above predates this split: it still shows `null`s with
 * default semantics. When the two-layer model lands, those `null`s move to
 * layer 2 or to absence.
 *
 * Component contract: a sidebar control becomes
 * `<Dropdown value={resolvedPerField} onChange={…} />`, where the resolved
 * value comes from a hook in the shape sketched in
 * `emission-scenarios-control.tsx` (`useFigureOutWhatUserHasSelected()`
 * returning `{ scen, var, th, dataset, ver, … }`), and the tangled inline
 * fallbacks (`climateVariable?.getScenario() ?? undefined`) move into that
 * hook. The `defaultValue` prop in that steering commit illustrates the two
 * sources — the user pick and the resolved default — but is not a working
 * API today: `ui/dropdown.tsx` never forwards it, and a controlled Radix
 * `Select` ignores `defaultValue` while `value` is set. The default
 * mechanism therefore lives in the resolution layer, not in the prop.
 */

/**
 * Open idea, the other half of the loop: URL sync, not implemented here.
 *
 * Store → URL is a side effect, so it belongs in a listener middleware, not
 * a reducer. Sketch of the shape:
 *
 * ```ts
 * const listenerMiddleware = createListenerMiddleware();
 * listenerMiddleware.startListening({
 * 	// run the effect only when the selection slice changed; reducers
 * 	// produce a new object on change, so identity compare works
 * 	predicate: (_action, currentState, previousState) =>
 * 		currentState.whatIsCurrentlySelectedByUser !==
 * 		previousState.whatIsCurrentlySelectedByUser,
 * 	effect: (_action, api) => {
 * 		const query = serializeSelection(api.getState().whatIsCurrentlySelectedByUser);
 * 		window.history.replaceState(null, '', `?${query}`);
 * 	},
 * });
 * // and register it, alongside the other middleware:
 * // configureStore({ reducer, middleware: (gdm) => gdm().prepend(listenerMiddleware.middleware) })
 * ```
 *
 * `history.replaceState` does not fire `popstate`, so this loop cannot feed
 * back into itself. The other direction is the browser's native event:
 *
 * ```ts
 * window.addEventListener('popstate', () => {
 * 	store.dispatch(hydrateFromUrl(new URL(window.location.href)));
 * });
 * ```
 *
 * `hydrateFromUrl` is a placeholder for the URL-in path: it parses the
 * query through the `clim1508` vocabulary and then binds values the same
 * way the open binding question above decides — early-load parse, a silent
 * listener, or both, one per field. It is not a mechanism choice; the
 * slice's contract (no reducers of its own) is a requirement the chosen
 * binding must respect, not something this sketch settles. The store is
 * the source of truth in that sketch; the URL is its projection — open
 * question: whether the store or the URL is authoritative.
 *
 * On the write side, `serializeSelection` composes the Map writer's rules:
 * `addClimateVariableParamsToUrl` (`../url-params/build-map-url-params.ts`)
 * owns the per-field write rules (default comparison, gating, write
 * order), so the vocabulary and the writer cannot drift apart.
 * `serializeSelection` is a placeholder name, not a `clim1508` method yet:
 * when it is implemented it reassembles the full config the writer needs —
 * the writer reads `class` and `dateRangePicked` for the S2D
 * unpicked-range gate — from the existing `climateVariable` slice, and
 * resolves `defaultConfig` by id exactly as `buildMapUrlParams` does; the
 * selection slice supplies only the user-picked overrides.
 *
 * React consumes this state through `useSelector`. The simple case is a
 * primitive — e.g. the derived canonical string — which compares by value.
 * An object selector is also valid when it preserves identity between
 * unchanged states, or when given an equality function. `key` is not change
 * detection: it is reconciliation, and a changing key remounts.
 */

/**
 * Three concerns stay separate, and the scaffolding keeps them separate:
 *
 * 1. What is stored here: what is actively selected — values only.
 * 2. Validation relationships between fields: pure functions outside
 *    Redux, reading the stored values. Example — the scenario trio:
 *    `cmp=1` requires a selected `scen` and a `cmpTo`, so a URL carries
 *    them either as the full trio (`scen=…&cmp=1&cmpTo=…`), a lone
 *    `scen=…`, or none. Same family: `getValidScenarioForVersion`,
 *    threshold validity.
 * 3. Visibility: whether a field is shown is a property of the variable's
 *    configuration, computed by the applicability function — never stored,
 *    never inferred from what is stored.
 *
 * The bootstrap resolution of `var`/`dataset` (no dataset in the URL →
 * resolve the first dataset and variable → redirect) is already handled
 * elsewhere, tangled with the existing code; moving it is not this work's
 * target. The design requirement on this slice is only that the store
 * preserves what is actively selected and that validators and the
 * applicability function can read it.
 */

/**
 * The view model components consume, sketched as types only (not
 * implemented here): the not-applicable / defaulted / selected triad, as an
 * explicit union computed by a pure selector — never stored, never an
 * `undefined`-carrying state type.
 *
 * ```ts
 * export type FieldView =
 * 	| { view: 'not-applicable' }   // applicability function says no
 * 	| { view: 'defaulted' }        // applicable, no selection: resolved default shows
 * 	| { view: 'selected'; value: string };
 *
 * // The one place a field's applicability is decided — the CLIM-1508
 * // centralization — as a pure function outside Redux, with its own tests.
 * export const applicableFields = (variable: ClimateVariableInterface): … => { … };
 *
 * // Memoized so the returned object keeps its identity until its inputs
 * // change; the component consuming it does not re-render gratuitously.
 * // The stored `null` is meaningful ("defaulted"), so the value selector
 * // is passed explicitly per field — never `??`-collapsed across the
 * // global and map groups.
 * export const makeSelectFieldView = (
 * 	selectValue: (state: RootState) => UserSelectedValue,
 * 	selectApplicable: (state: RootState) => boolean,
 * ) =>
 * 	createSelector(
 * 		selectValue,
 * 		selectApplicable,
 * 		(selection, applicable): FieldView =>
 * 			!applicable ? { view: 'not-applicable' }
 * 			: selection === null ? { view: 'defaulted' }
 * 			: { view: 'selected', value: selection },
 * 	);
 * ```
 */

/**
 * The extraction contract for this slice, so it can move out of the bigger
 * store later with no rework:
 *
 * **Reducers may only react to actions; they never read another slice's
 * state. Selectors may compose across the root state.**
 *
 * The `extraReducers` case above already obeys it: the dependency is on an
 * action creator — a stable, serializable contract — not on the map
 * slice's shape. When this slice moves out, the action creators it
 * listens to get re-exported from wherever they live. Within the same
 * store, that is the whole change; if the slice later runs in its own
 * store or package, the actions it listens to need forwarding or a shared
 * action contract. Selectors that need the variable configuration
 * (`selectApplicability`) are pure functions of root state and travel
 * with whatever owns them.
 */
