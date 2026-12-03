/*
Checking a quick idea regarding the relationship between URL_PARAMS and ClimateVariableConfigInterface types and what we get in an URL

What's the technique in TypeScript to get the keys of values out of (in this example) URL_PARAMS. I'm looking for the equivalent to get the values instead of keys that we can get in `type Keys = typeof URL_PARAMS;`?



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
 * The Keys we can map back to a `ClimateVariableConfigInterface`
 *
 * Copy of {@link ClimateVariableConfigInterface} example to illustrate mapping with URLSearchParams
 *
 * Comments of this class are on this file only, they are here to visualize parameter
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
		| 'scenarioCompareTo'
		| 'threshold'
		| 'version'
	>
>;

/**
 * This typing is intended to illustrate the relationship between other types.
 *
 * @see {@link ClimateVariableConfigInterface}
 */
interface ClimateVariableConfigInterface$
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
	 *  or {@link URL_PARAMS.}
	 */
	interactiveRegion?: InteractiveRegionOption;
	/**
	 *  or {@link URL_PARAMS.FREQUENCY}
	 */
	frequency?: string;
	/**
	 *  or {@link URL_PARAMS.DATE_RANGE}
	 */
	dateRange?: string[] | null;
	/**
	 *  or {@link URL_PARAMS.FORECAST_TYPE}
	 */
	forecastType?: ForecastType;
	/**
	 *  or {@link URL_PARAMS.FORECAST_DISPLAY}
	 */
	forecastDisplay?: ForecastDisplay;
}

/**
 * Sanity check map for mapping and provide the info for utilites to do the mapping between the configuration
 * object property, the method, and the URL.
 */
const URL_PARAM_TO_CONFIG_KEY: Record<
	UrlParamName,
	keyof ClimateVariableConfigInterface$
> = {
	[URL_PARAMS.DATE_RANGE]: 'dateRange',
	[URL_PARAMS.FORECAST_DISPLAY]: 'forecastDisplay',
	[URL_PARAMS.FORECAST_TYPE]: 'forecastType',
	[URL_PARAMS.FREQUENCY]: 'frequency',
	[URL_PARAMS.VARIABLE_ID]: 'id',
	[URL_PARAMS.INTERACTIVE_REGION]: 'interactiveRegion',
	[URL_PARAMS.SCENARIO]: 'scenario',
	[URL_PARAMS.DO_COMPARE]: 'scenarioCompare',
	[URL_PARAMS.COMPARE_TO]: 'scenarioCompareTo',
	[URL_PARAMS.THRESHOLD]: 'threshold',
	[URL_PARAMS.VERSION]: 'version',
} as const; // satisfies Record<UrlParamName, string>;

type ConfigKey = keyof typeof URL_PARAM_TO_CONFIG_KEY;

type UrlKey = (typeof URL_PARAM_TO_CONFIG_KEY)[ConfigKey];

// config → param, typed
const getUrlKeyFromConfigKeys = (config: ConfigKey): UrlKey =>
	URL_PARAM_TO_CONFIG_KEY[config];

// param → config, built once from the same source
const CONFIG_KEY_OF = Object.fromEntries(
	Object.entries(URL_PARAM_TO_CONFIG_KEY).map(([k, v]) => [v, k])
) as Record<UrlKey, ConfigKey>;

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
		| 'getThreshold'
		| 'getVersion'
	>
>;

/**
 * This typing is intended to illustrate the relationship between other types.
 *
 * @see {@link ClimateVariableConfigInterface}
 */
interface ClimateVariableInterface$ extends ClimateVariableInterfaceWeTrack {
	_config: ClimateVariableConfigInterface$;
	getDateRange(): string[] | null;
	getForecastDisplay(): ForecastDisplay | null;
	getForecastType(): ForecastType | null;
	getFrequency(): string | null;
	getId(): string;
	getInteractiveRegion(): InteractiveRegionOption | null;
	getScenario(): string | null;
	getScenarioCompare(): boolean;
	getScenarioCompareTo(): string | null;
	getThreshold(): string | null;
	getVersion(): string | null;
}

/**
 * Sanity check map for mapping and provide the info for utilites to do the mapping between the configuration
 * object property, the method, and the URL.
 */
const URL_PARAM_TO_METHOD_NAME: Record<
	UrlParamName,
	keyof ClimateVariableInterface$
> = {
	[URL_PARAMS.DATE_RANGE]: 'getDateRange',
	[URL_PARAMS.FORECAST_DISPLAY]: 'getForecastDisplay',
	[URL_PARAMS.FORECAST_TYPE]: 'getForecastType',
	[URL_PARAMS.FREQUENCY]: 'getFrequency',
	[URL_PARAMS.VARIABLE_ID]: 'getId',
	[URL_PARAMS.INTERACTIVE_REGION]: 'getInteractiveRegion',
	[URL_PARAMS.SCENARIO]: 'getScenario',
	[URL_PARAMS.DO_COMPARE]: 'getScenarioCompare',
	[URL_PARAMS.COMPARE_TO]: 'getScenarioCompareTo',
	[URL_PARAMS.THRESHOLD]: 'getThreshold',
	[URL_PARAMS.VERSION]: 'getVersion',
} as const; // satisfies Record<UrlParamName, string>;

/**
 * Representation of what we get in the URL Search Params
 */
export class ClimateDataDataSelectorUrlSearchParams {
	data = new Map<UrlParamName, string | null>();

	get [Symbol.toStringTag]() {
		return 'ClimateDataDataSelectorUrlSearchParams';
	}

	toURLSearchParams(): URLSearchParams {
		const out = new URLSearchParams();
		for (const [k, v] of Object.entries(this.data)) {
			if (v) {
				out.set(k, v);
			}
		}
		return out;
	}

	toJSON(): string {
		return String(this.toURLSearchParams());
	}

	toObject(): Record<UrlParamName, string | null> {
		return Object.fromEntries(this.data);
	}

	constructor(
		input?: [UrlParamName, string | null][],
	) {
		this.data = input ?? ({} as [UrlParamName, string | null][]);
	}
}

export const fromObjToUrlSearhParams = (
	obj: ClimateVariableInterface | ClimateVariableInterface$
): ClimateDataDataSelectorUrlSearchParams => {
	const ctorParam: [UrlParamName, string | null][] = [];
	if (obj) {
		for (const [_urlParamKey, _objKey] of Object.entries(
			URL_PARAM_TO_CONFIG_KEY
		)) {
			const maybeValue = structuredClone(obj ?? {})?._config?.[_objKey] ?? null;
			if (typeof maybeValue !== 'undefined') {
				ctorParam.push([_urlParamKey as UrlParamName, maybeValue]);
			} else {
				ctorParam.push([_urlParamKey as UrlParamName, null]);
			}
		}
	}
	const out = new ClimateDataDataSelectorUrlSearchParams(ctorParam)
	return out;
};
