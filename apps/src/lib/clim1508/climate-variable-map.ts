/**
 * The URL vocabulary of the climate variable selection (CLIM-1508 charter).
 *
 * One table maps each URL parameter that names "what data" a view shows —
 * `var`, `ver`, `th`, `scen`, `cmp`, `cmpTo`, `freq`, `dateRange`,
 * `fcastType`, `fcastDisp`, plus `region`, tracked provisionally pending the
 * open classification question (see the charter, section 2.1) — to the
 * `ClimateVariableConfigInterface` property that carries it and the
 * `ClimateVariableInterface` getter that reads it. `dataset` is also a
 * shared "what data" field and stays to be moved in: today only the per-app
 * writers carry it. The transfer object
 * {@link ClimateDataDataSelectorUrlSearchParams} then moves a selection
 * between the three representations of the same thing:
 *
 * 1. config shape (`ClimateVariableConfigInterface`) — the canonical
 *    representation for this module's transfers, obtained via
 *    `ClimateVariableInterface.toObject()`; the current store keeps its own
 *    shape and is not changed by this module yet;
 * 2. the live variable's getters — what the sidebar components read;
 * 3. the URL query string — what the user bookmarks and shares.
 *
 * Adding a tracked parameter whose value encodes as a plain string means
 * one entry in {@link URL_PARAM_DESCRIPTORS}; a non-generic encoding (today:
 * `dateRange`, `scenarioCompare`) also needs its case in the value encoders
 * below. This folder's `README.md` holds the module charter: the problem,
 * the ownership boundaries, and the adoption plan.
 *
 * Encodings (matching `build-map-url-params.ts`):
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
 * Status: experiment on branch `CLIM-1508_Map-Selection-Store.RENOIRS`.
 * Planned next: `fromClimateVariable` reduces to `fromConfig(variable.toObject())`;
 * optional `defaultConfigKey` per descriptor entry for the writer's default
 * comparison. Parameter write order follows the Map writer's, for readable,
 * diffable URLs.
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
 * The commented methods but they should remain abstracted away out of here, but commented for guidance if they come on the subject for this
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
 * Each item from the map to tell to what they
 * can be used to map to.
 *
 * When something is not applicable we use null.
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
	/**
	 * The method name that can return the default value.
	 *
	 * We don't always have a "getDefault"
	 */
	readonly getDefaultMethod?: string;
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
 * Entry order follows `build-map-url-params.ts`'s write order.
 */
const URL_PARAM_DESCRIPTORS = {
	[URL_PARAMS.DATASET]: {
		// Non existent from ClimateVariableInterface
		// [[ClimateData Using WordPress As Data Source]] -- TODO: Document better inline
		configKey: null,
		getter: null,
	},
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
	[URL_PARAMS.LATITUDE]: {
		// Non existent from ClimateVariableInterface?
		configKey: null,
		getter: null,
	},
	[URL_PARAMS.LONGITUDE]: {
		// Non existent from ClimateVariableInterface?
		configKey: null,
		getter: null,
	},
	[URL_PARAMS.ZOOM_LEVEL]: {
		// Non existent from ClimateVariableInterface?
		configKey: null,
		getter: null,
	},
} as const satisfies {
	readonly [K in UrlParamName]?: UrlParamDescriptorsItem;
};

/**
 * String when selected
 * Null when the user hasn't selected
 * Undefined when not present
 * ??? when disabled? -- shoot. We need.. Number.Infinity? or -0 ?
 */
export type UserInterfacePossibleState = null | string | undefined;

/**
 * Contrary to the other fields, when not selected by user, this must become what was resolved and explicitly set
 * If empty string, it is until [[ClimateData Using WordPress As Data Source]] has found the first dataset and the first avaialble variable and redirected.
 */
export type UserInterfaceThatMustBeSetDespiteNotBeingExplicitlySelected = string | '';

export type UserInterfaceVisibleGlobal = {
	[URL_PARAMS.VARIABLE_ID]: UserInterfaceThatMustBeSetDespiteNotBeingExplicitlySelected;
	[URL_PARAMS.DATASET]: UserInterfaceThatMustBeSetDespiteNotBeingExplicitlySelected;
	[URL_PARAMS.VERSION]: UserInterfacePossibleState;
	[URL_PARAMS.THRESHOLD]: UserInterfacePossibleState;
	[URL_PARAMS.SCENARIO]: UserInterfacePossibleState;
	[URL_PARAMS.DATE_RANGE]: UserInterfacePossibleState;
	[URL_PARAMS.FORECAST_TYPE]: UserInterfacePossibleState;
	[URL_PARAMS.FORECAST_DISPLAY]: UserInterfacePossibleState;
	[URL_PARAMS.FREQUENCY]: UserInterfacePossibleState;
};


export type UserInterfaceVisibleMap = {
	[URL_PARAMS.LATITUDE]: UserInterfacePossibleState;
	[URL_PARAMS.LONGITUDE]: UserInterfacePossibleState;
	[URL_PARAMS.ZOOM_LEVEL]: UserInterfacePossibleState;
	[URL_PARAMS.INTERACTIVE_REGION]: UserInterfacePossibleState;
};

/** The URL parameter names this transfer object tracks. */
type UrlKey = keyof typeof URL_PARAM_DESCRIPTORS;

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
			(typeof URL_PARAM_DESCRIPTORS)[UrlKey],
		][]) {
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
			(typeof URL_PARAM_DESCRIPTORS)[UrlKey],
		][]) {
			const value = serializeConfigValue(getters[descriptor.getter]?.());
			if (value !== null) {
				out.values.set(param, value);
			}
		}
		return out;
	}

	/**
	 * Fill from what a URL already carries, as a `URL` object or the
	 * `URLSearchParams` of one. Unknown parameter names are ignored; known
	 * ones keep their raw string value.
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
			out[configKey] = deserializeUrlValue(configKey, value);
		}
		return out as ClimateVariableConfigInterfaceWeTrack;
	}

	/** Parameter-keyed raw string values, as they appear in the URL. */
	toParamObject(): Record<UrlKey, string | null> {
		const out = {} as Record<UrlKey, string | null>;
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
