/*
Checking a quick idea regarding the relationship between URL_PARAMS and ClimateVariableConfigInterface types and what we get in an URL

What's the technique in TypeScript to get the keys of values out of (in this example) URL_PARAMS. I'm looking for the equivalent to get the values instead of keys that we can get in `type Keys = typeof URL_PARAMS;`?



*/

import {
	type ClimateVariableInterface,
	type ClimateVariableConfigInterface,
	type InteractiveRegionOption,
	type ForecastType,
	type ForecastDisplay,
} from '@/types/climate-variable-interface';
import { URL_PARAMS } from '@/lib/url-params';

/**
 * Copy of {@link ClimateVariableConfigInterface} example to illustrate mapping with URLSearchParams
 *
 * Comments of this class are on this file only, they are here to visualize parameter
 */
export interface ClimateVariableConfigInterface$
	extends Partial<
		Pick<
			ClimateVariableConfigInterface,
			| 'id'
			| 'version'
			| 'threshold'
			| 'scenario'
			| 'scenarioCompareTo'
			| 'interactiveRegion'
			| 'frequency'
			| 'dateRange'
			| 'forecastType'
			| 'forecastDisplay'
		>
	> {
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
 * Copy of apps/src/lib/climate-variable-base.ts
 */
class ClimateVariableBase implements ClimateVariableInterface {
	private readonly _config: ClimateVariableConfigInterface;

	constructor(config: ClimateVariableConfigInterface) {
		this._config = config;
	}

	// ...
}

/* Experimenting...  */

type UrlSearchQueryParamKey = typeof URL_PARAMS; // Get the string values 'var', not the key 'VARIABLE_id'

type ObjKey = keyof ClimateVariableConfigInterface$;

const SWITCHEROO_MAP_THING_TO_NAME_BETTER: ReadonlyArray<
	[ObjKey, keyof UrlSearchQueryParamKey]
> = [
	// ... I know this is wrong on the right side, but that's the mapping I need.
	['dateRange', URL_PARAMS.DATE_RANGE],
	['forecastDisplay', URL_PARAMS.FORECAST_DISPLAY],
	['forecastType', URL_PARAMS.FORECAST_TYPE],
	['frequency', URL_PARAMS.FREQUENCY],
	['id', URL_PARAMS.VARIABLE_ID],
	['interactiveRegion', URL_PARAMS.INTERACTIVE_REGION],
	['scenario', URL_PARAMS.SCENARIO],
	['scenarioCompare', URL_PARAMS.COMPARE_TO],
	['scenarioCompareTo', URL_PARAMS.DO_COMPARE],
	['threshold', URL_PARAMS.THRESHOLD],
	['version', URL_PARAMS.VERSION],
] as const;

/*
const MAP_FROM_OBJKEY_TO_URLPARAM = new Map<ObjKey, UrlSearchQueryParamKey>(
	SWITCHEROO_MAP_THING_TO_NAME_BETTER
);

const MAP_FROM_URLPARAM_TO_OBJKEY = new Map<UrlSearchQueryParamKey, ObjKey>(
	SWITCHEROO_MAP_THING_TO_NAME_BETTER.map(([k, v]) => [v, k])
);
*/

/**
 * Usage example
 *
 * The key for a climateVariable config when we have an URL Search Query Param
 */
// const objKey = MAP_FROM_URLPARAM_TO_OBJKEY.get(URL_PARAMS.FORECAST_DISPLAY /* fcastDisp */); // forecastDisplay

// const urlKey = MAP_FROM_OBJKEY_TO_URLPARAM.get('forecastDisplay'); // fcastDisp

export const fromObjToUrlSearhParams = (
	obj: ClimateVariableBase,
): Record<string, unknown> => {
	const out = {}; // new URLSearchParams();
	console.log('fromObjToUrlSearhParams 0', obj);
	if (obj) {
		for (const [_objKey, _urlParamKey] of SWITCHEROO_MAP_THING_TO_NAME_BETTER) {
			const maybeValue = structuredClone(obj)?._config?.[_objKey];
			console.log('fromObjToUrlSearhParams 1', {
				_objKey,
				_urlParamKey,
				maybeValue,
			});
			if (typeof maybeValue !== 'undefined') {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				out[_urlParamKey] = maybeValue;// out.set(_urlParamKey, maybeValue as any);
			}
		}
	}

	return out;
};
