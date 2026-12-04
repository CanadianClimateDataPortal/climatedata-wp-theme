/**
 * The URL vocabulary of the climate variable selection (CLIM-1508).
 *
 * One table, {@link URL_PARAM_DESCRIPTORS}, maps each URL parameter that
 * names "what data" a view shows — `var`, `ver`, `th`, `scen`, `cmp`,
 * `cmpTo`, `freq`, `dateRange`, `fcastType`, `fcastDisp`, plus `region`,
 * tracked provisionally pending the open classification question (see
 * `workspace/2-design/URL-VOCABULARY.md` in this folder, section 2.1) — to the `ClimateVariableConfigInterface` property
 * that carries it and the `ClimateVariableInterface` getter that reads it.
 * `dataset` is also a shared "what data" field and stays to be moved in:
 * today only the per-app writers carry it.
 *
 * {@link ClimateDataDataSelectorUrlSearchParams} is a transfer object over
 * `URLSearchParams`. It moves one selection between the three
 * representations of the same thing:
 *
 * 1. config shape (`ClimateVariableConfigInterface`) — the canonical
 *    representation for this module's transfers, obtained via
 *    `ClimateVariableInterface.toObject()`; the current store keeps its own
 *    shape and is not changed by this module yet;
 * 2. the live variable's getters — what the sidebar components read;
 * 3. the URL query string — what the user bookmarks and shares.
 *
 * The platform primitives do the serialization: `URL` and `URLSearchParams`
 * own how a query string is written, so outputs are deterministic, and
 * consumers compare the derived strings by value (React-friendly: no object
 * identity to track).
 *
 * Adding a tracked parameter whose value encodes as a plain string means
 * one entry in {@link URL_PARAM_DESCRIPTORS}; a non-generic encoding (today:
 * `dateRange`, `scenarioCompare`) also needs its case in the value encoders
 * below. `workspace/2-design/URL-VOCABULARY.md` in this folder (section 3)
 * describes the charter and the ownership boundaries.
 *
 * Encodings (matching `build-map-url-params.ts`; parameter write order is
 * the descriptor table's entry order, for readable, diffable URLs):
 * - `dateRange` joins its years with `,` (e.g. `1990,2020`)
 * - `scenarioCompare` writes `cmp=1` only when true, nothing when false
 * - every other tracked value is written as its `String()` form
 * - `null`/`undefined` values are omitted, never written as empty strings
 *
 * Deliberately not owned here (the caller decides, the classes keep it):
 * - Map-view "how" fields (`lat`, `lng`, `zoom`, `dataOpacity`, ...) and the
 *   per-app writers `build-map-url-params.ts` / `build-download-url-params.ts`
 *   — `dataset` sits with those writers for now, as an implementation matter,
 *   though it is conceptually one of the shared "what data" fields
 * - inclusion rules (default comparison, variable-support gating, S2D
 *   unpicked-range suppression) — this object carries the whole selection
 * - validation (`getValidScenarioForVersion`, threshold validity) — stays in
 *   the variable classes
 * - heavy state (selected areas/points) — stays out of the URL by design
 *
 * The Map's existing writer `addClimateVariableParamsToUrl`
 * (`../url-params/build-map-url-params.ts`) is the right shape for this
 * work and stays the writer of record: it takes the `URLSearchParams` to
 * fill, the selected config, and the default config, and owns the per-field
 * write rules (default comparison, variable-support gating, S2D
 * unpicked-range suppression, `cmp=1`-only-when-true). This module mirrors
 * its encodings; the URL-sync work (see the selection-state sketch)
 * composes it rather than replacing it.
 *
 * Status: sketch on branch `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`; the
 * direction is not final.
 */

import {
	type ClimateVariableConfigInterface,
	type ClimateVariableInterface,
	type ForecastDisplay,
	type ForecastType,
	type InteractiveRegionOption,
} from '@/types/climate-variable-interface';
import { URL_PARAMS } from '@/lib/url-params';

type UrlParamName = (typeof URL_PARAMS)[keyof typeof URL_PARAMS];

/**
 * The `ClimateVariableConfigInterface` properties the Map URL carries.
 *
 * @see {@link ClimateVariableConfigInterface$} for the per-property URL name
 */
type ClimateVariableConfigInterfaceWeTrack = Partial<
	Pick<
		ClimateVariableConfigInterface,
		| 'dateRange'
		| 'forecastDisplay'
		| 'forecastType'
		| 'frequency'
		| 'id'
		| 'interactiveRegion'
		| 'scenario'
		| 'scenarioCompare'
		| 'scenarioCompareTo'
		| 'threshold'
		| 'version'
	>
>;

type ConfigKey = keyof ClimateVariableConfigInterfaceWeTrack;

/**
 * The `ClimateVariableInterface` getters the Map URL carries.
 *
 * @see {@link ClimateVariableInterface$} for the per-getter URL name
 */
type ClimateVariableInterfaceWeTrack = Partial<
	Pick<
		ClimateVariableInterface,
		| 'getDateRange'
		| 'getForecastDisplay'
		| 'getForecastType'
		| 'getFrequency'
		| 'getId'
		| 'getInteractiveRegion'
		| 'getScenario'
		| 'getScenarioCompare'
		| 'getScenarioCompareTo'
		| 'getThreshold'
		| 'getVersion'
	>
>;

type GetterKey = keyof ClimateVariableInterfaceWeTrack;

/**
 * This typing is intended to illustrate the relationship between other types.
 *
 * @see {@link ClimateVariableConfigInterface}
 */
export interface ClimateVariableConfigInterface$
	extends ClimateVariableConfigInterfaceWeTrack {
	/**
	 * var or {@link URL_PARAMS.VARIABLE_ID}
	 */
	id: string;
	/**
	 * ver or {@link URL_PARAMS.VERSION}
	 */
	version?: string | null;
	/**
	 * th or {@link URL_PARAMS.THRESHOLD}
	 */
	threshold?: string | null;
	/**
	 * scen or {@link URL_PARAMS.SCENARIO}
	 */
	scenario?: string | null;
	/**
	 * cmp or {@link URL_PARAMS.DO_COMPARE}
	 */
	scenarioCompare?: boolean;
	/**
	 * cmpTo or {@link URL_PARAMS.COMPARE_TO}
	 */
	scenarioCompareTo?: string | null;
	/**
	 * region or {@link URL_PARAMS.INTERACTIVE_REGION}
	 */
	interactiveRegion?: InteractiveRegionOption;
	/**
	 * freq or {@link URL_PARAMS.FREQUENCY}
	 */
	frequency?: string;
	/**
	 * dateRange or {@link URL_PARAMS.DATE_RANGE}
	 */
	dateRange?: string[] | null;
	// Illustration, not tracked by the vocabulary: defaults like this live
	// in the variable's configuration, which is where the resolution layer
	// reads them.
	defaultDateRange: string[] | null;
	/**
	 * fcastType or {@link URL_PARAMS.FORECAST_TYPE}
	 */
	forecastType?: ForecastType;
	/**
	 * fcastDisp or {@link URL_PARAMS.FORECAST_DISPLAY}
	 */
	forecastDisplay?: ForecastDisplay;
}

/**
 * This typing is intended to illustrate the relationship between other types.
 *
 * The commented-out members exist on the real `ClimateVariableInterface`;
 * they sit here commented to show the component complexity adjacent to the
 * current value — the "which value do we use" conditionals the components
 * carry today, inline and tangled. They are three different kinds:
 * defaults (`getDefaultScenario`, `getDefaultDateRange`), option
 * availability (`getScenarios`), and validation
 * (`getValidScenarioForVersion`). This vocabulary's focus is the current
 * value and mapping the state from a `climateVariable` instance; which of
 * these kinds joins which layer or function is for the resolution and
 * validation work to place, not for this illustration.
 *
 * @see {@link ClimateVariableInterface}
 */
export interface ClimateVariableInterface$
	extends ClimateVariableInterfaceWeTrack {
	_config: ClimateVariableConfigInterface$;
	getDateRange(): string[] | null;
	// getDefaultDateRange(): string[] | null;
	getForecastDisplay(): ForecastDisplay | null;
	getForecastType(): ForecastType | null;
	getFrequency(): string | null;
	getId(): string;
	getInteractiveRegion(): InteractiveRegionOption | null;
	getScenario(): string | null;
	// getDefaultScenario(): string | null;
	// getScenarios(): string[];
	// getValidScenarioForVersion(version: string): string | null;
	getScenarioCompare(): boolean;
	getScenarioCompareTo(): string | null;
	getThreshold(): string | null;
	getVersion(): string | null;
}

/**
 * One entry of {@link URL_PARAM_DESCRIPTORS}: where a tracked parameter's
 * value lives in config shape, and how to read it from a live variable.
 *
 * `null` means the parameter has no counterpart in that representation.
 */
type UrlParamDescriptorsItem = {
	/**
	 * The key from ClimateVariableConfigInterface
	 */
	readonly configKey: ConfigKey | null;
	/**
	 * The method name on ClimateVariableInterface
	 */
	readonly getter: GetterKey | null;
	// No default source here on purpose: defaults live in the variable's
	// configuration; the resolution layer produces the effective per-field
	// value, and components consume it as a controlled `value`. The writer
	// of record keeps its whole-`defaultConfig` input — the caller shape
	// its inclusion rules read.
};

/**
 * The one source of truth for a tracked URL parameter: the configuration
 * property it carries, and the getter that reads it. Adding a tracked
 * parameter means one entry here (CLIM-1508: one place to change).
 *
 * `satisfies` keeps every key a `URL_PARAMS` name, every value a tracked
 * config property and a tracked getter, while leaving keys not in the
 * registry out (this table tracks a subset of `URL_PARAMS` on purpose).
 *
 * Entry order is the write order of {@link toUrlSearchParams}.
 */
const URL_PARAM_DESCRIPTORS = {
	[URL_PARAMS.VARIABLE_ID]: {
		configKey: 'id',
		getter: 'getId',
	},
	[URL_PARAMS.THRESHOLD]: {
		configKey: 'threshold',
		getter: 'getThreshold',
	},
	[URL_PARAMS.SCENARIO]: {
		configKey: 'scenario',
		getter: 'getScenario',
	},
	[URL_PARAMS.DO_COMPARE]: {
		configKey: 'scenarioCompare',
		getter: 'getScenarioCompare',
	},
	[URL_PARAMS.COMPARE_TO]: {
		configKey: 'scenarioCompareTo',
		getter: 'getScenarioCompareTo',
	},
	[URL_PARAMS.DATE_RANGE]: {
		configKey: 'dateRange',
		getter: 'getDateRange',
	},
	[URL_PARAMS.FORECAST_TYPE]: {
		configKey: 'forecastType',
		getter: 'getForecastType',
	},
	[URL_PARAMS.FORECAST_DISPLAY]: {
		configKey: 'forecastDisplay',
		getter: 'getForecastDisplay',
	},
	[URL_PARAMS.INTERACTIVE_REGION]: {
		configKey: 'interactiveRegion',
		getter: 'getInteractiveRegion',
	},
	[URL_PARAMS.VERSION]: {
		configKey: 'version',
		getter: 'getVersion',
	},
	[URL_PARAMS.FREQUENCY]: {
		configKey: 'frequency',
		getter: 'getFrequency',
	},
	[URL_PARAMS.DATASET]: {
		// No counterpart in ClimateVariableInterface: `dataset` is the group
		// the variable belongs to, not a property of the variable. It will
		// be stored in the selection state (`RequiredSelectedValue`); today
		// its only persistent form is the URL, its value coming from the
		// WordPress API. Its write side stays composed with the per-app
		// writers until the URL sync is wired.
		configKey: null,
		getter: null,
	},
	[URL_PARAMS.LATITUDE]: {
		// No counterpart in ClimateVariableInterface: a Map-view field the
		// caller owns, not this vocabulary.
		configKey: null,
		getter: null,
	},
	[URL_PARAMS.LONGITUDE]: {
		// No counterpart in ClimateVariableInterface: a Map-view field the
		// caller owns, not this vocabulary.
		configKey: null,
		getter: null,
	},
	[URL_PARAMS.ZOOM_LEVEL]: {
		// No counterpart in ClimateVariableInterface: a Map-view field the
		// caller owns, not this vocabulary.
		configKey: null,
		getter: null,
	},
} as const satisfies {
	readonly [K in UrlParamName]?: UrlParamDescriptorsItem;
};

/**
 * The stored value of one user-selected field: a string when selected,
 * `null` when the user has not picked it and the resolved default applies.
 * Whether a field applies at all is not stored — it is a property of the
 * variable's configuration. Components get that distinction from a pure
 * selector's explicit view union (not applicable / defaulted / selected),
 * never from an `undefined`-carrying stored type: `undefined` does not
 * survive a JSON round trip.
 *
 * Open question: a distinct "disabled" state, if needed, joins that view
 * union as a named case. It cannot ride on a numeric sentinel, since
 * `JSON.stringify(Infinity)` produces `null` and would not survive a JSON
 * round trip.
 */
export type UserSelectedValue = string | null;

/**
 * Special case for `var` and `dataset`: unlike the other fields, these are
 * always resolved past bootstrap, so they hold the resolved value even when
 * the user has not explicitly selected them. The empty string is the
 * bootstrap state, before the first dataset and the first available
 * variable have been found and the redirect has happened.
 */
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

/** The URL parameter names this transfer object tracks. */
type UrlKey = keyof typeof URL_PARAM_DESCRIPTORS;

/**
 * Whether a descriptor carries the parameter in this vocabulary: both a
 * config property and a getter exist. `dataset`, `lat`, `lng` and `zoom`
 * have entries whose fields are `null`: the vocabulary knows the URL-facing
 * name, and the value lives with the per-app writers and the map view.
 */
const isTrackedDescriptor = (
	descriptor: UrlParamDescriptorsItem
): descriptor is UrlParamDescriptorsItem & {
	readonly configKey: ConfigKey;
	readonly getter: GetterKey;
} => descriptor.configKey !== null && descriptor.getter !== null;

/**
 * One tracked value, config shape → URL string, or `null` when the parameter
 * should be absent from the URL.
 */
const serializeConfigValue = (value: unknown): string | null => {
	if (value === undefined || value === null) {
		return null;
	}
	if (Array.isArray(value)) {
		// Only `dateRange` is tracked as an array: `1990,2020`
		return value.join(',');
	}
	if (typeof value === 'boolean') {
		// `build-map-url-params.ts` writes `cmp=1` when comparing, and omits
		// the parameter when not.
		return value ? '1' : null;
	}
	return String(value);
};

/**
 * One URL string → config shape. The inverse of {@link serializeConfigValue}
 * for the tracked keys; untracked URL parameter names stay raw.
 */
const deserializeUrlValue = (key: ConfigKey, raw: string): unknown => {
	switch (key) {
		case 'dateRange':
			return raw.split(',');
		case 'scenarioCompare':
			return raw === '1';
		default:
			// `interactiveRegion` comes back as a raw string; compare it
			// against `InteractiveRegionOption` values on the consumer side.
			return raw;
	}
};

/**
 * Representation of the climate variable selection carried in the URL
 * Search Params. Fill it with one of the `from*` static methods, read it
 * back with one of the `to*` methods.
 */
export class ClimateDataDataSelectorUrlSearchParams {
	private readonly values = new Map<UrlKey, string>();

	get [Symbol.toStringTag](): string {
		return 'ClimateDataDataSelectorUrlSearchParams';
	}

	/**
	 * Fill from a plain configuration object.
	 */
	static fromConfig(
		config: ClimateVariableConfigInterfaceWeTrack
	): ClimateDataDataSelectorUrlSearchParams {
		const out = new ClimateDataDataSelectorUrlSearchParams();
		for (const [param, descriptor] of Object.entries(URL_PARAM_DESCRIPTORS) as [
			UrlKey,
			UrlParamDescriptorsItem,
		][]) {
			if (!isTrackedDescriptor(descriptor)) {
				continue;
			}
			const value = serializeConfigValue(config[descriptor.configKey]);
			if (value !== null) {
				out.values.set(param, value);
			}
		}
		return out;
	}

	/**
	 * Fill from a live climate variable, through its getters.
	 */
	static fromClimateVariable(
		variable: ClimateVariableInterface
	): ClimateDataDataSelectorUrlSearchParams {
		const getters: ClimateVariableInterfaceWeTrack = variable;
		const out = new ClimateDataDataSelectorUrlSearchParams();
		for (const [param, descriptor] of Object.entries(URL_PARAM_DESCRIPTORS) as [
			UrlKey,
			UrlParamDescriptorsItem,
		][]) {
			if (!isTrackedDescriptor(descriptor)) {
				continue;
			}
			const value = serializeConfigValue(getters[descriptor.getter]?.());
			if (value !== null) {
				out.values.set(param, value);
			}
		}
		return out;
	}

	/**
	 * Fill from what a URL already carries, as a `URL` object or the
	 * `URLSearchParams` of one. Every parameter the vocabulary knows is
	 * retained with its raw string value — including the ones with no
	 * config/getter counterpart (`dataset`, `lat`, `lng`, `zoom`), so a URL
	 * round-trips through {@link toUrlSearchParams} unchanged. Truly
	 * unknown parameter names are ignored.
	 */
	static fromUrl(
		urlOrParams: URL | URLSearchParams
	): ClimateDataDataSelectorUrlSearchParams {
		const params =
			urlOrParams instanceof URL ? urlOrParams.searchParams : urlOrParams;
		const out = new ClimateDataDataSelectorUrlSearchParams();
		for (const param of Object.keys(URL_PARAM_DESCRIPTORS) as UrlKey[]) {
			const value = params.get(param);
			if (value !== null) {
				out.values.set(param, value);
			}
		}
		return out;
	}

	/** The URL query fragment this selection serializes to. */
	toUrlSearchParams(): URLSearchParams {
		const out = new URLSearchParams();
		for (const [param, value] of this.values) {
			out.set(param, value);
		}
		return out;
	}

	/** Configuration-shaped values, keyed by config property names. */
	toObject(): ClimateVariableConfigInterfaceWeTrack {
		const out: Record<string, unknown> = {};
		for (const [param, value] of this.values) {
			const configKey = URL_PARAM_DESCRIPTORS[param].configKey;
			if (configKey === null) {
				continue;
			}
			out[configKey] = deserializeUrlValue(configKey, value);
		}
		return out as ClimateVariableConfigInterfaceWeTrack;
	}

	/**
	 * Parameter-keyed raw string values, as they appear in the URL.
	 * Parameters absent from this selection are absent from the object.
	 */
	toParamObject(): Partial<Record<UrlKey, string>> {
		const out: Partial<Record<UrlKey, string>> = {};
		for (const [param, value] of this.values) {
			out[param] = value;
		}
		return out;
	}

	toJSON(): string {
		return this.toUrlSearchParams().toString();
	}
}

/**
 * Usage example — the round trip of one URL, all three fill points agreeing:
 *
 * URL: `https://dev-en.climatedata.ca/maps/?var=frost_free_season&th=frost_free_season&dateRange=1990%2C2020&region=health&ver=cmip5`
 *
 * ```ts
 * const fromUrl = ClimateDataDataSelectorUrlSearchParams.fromUrl(
 *     new URL('https://dev-en.climatedata.ca/maps/?var=frost_free_season&th=frost_free_season&dateRange=1990%2C2020&region=health&ver=cmip5')
 * );
 * fromUrl.toObject();
 * // {
 * //     id: 'frost_free_season',
 * //     threshold: 'frost_free_season',
 * //     dateRange: ['1990', '2020'],
 * //     interactiveRegion: 'health',
 * //     version: 'cmip5',
 * // }
 * fromUrl.toParamObject();
 * // {
 * //     var: 'frost_free_season',
 * //     th: 'frost_free_season',
 * //     dateRange: '1990,2020',
 * //     region: 'health',
 * //     ver: 'cmip5',
 * // }
 * fromUrl.toUrlSearchParams().toString();
 * // 'var=frost_free_season&th=frost_free_season&dateRange=1990%2C2020&region=health&ver=cmip5'
 *
 * const fromGetters = ClimateDataDataSelectorUrlSearchParams.fromClimateVariable(climateVariable);
 * fromGetters.toUrlSearchParams().toString(); // same fragment, when the store matches
 * ```
 */
