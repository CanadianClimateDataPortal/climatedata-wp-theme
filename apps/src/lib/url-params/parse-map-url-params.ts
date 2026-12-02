import {
	AveragingType,
	ClimateVariableConfigInterface,
	FrequencyType,
	InteractiveRegionOption,
} from '@/types/climate-variable-interface';
import { createClimateVariable } from '@/lib/create-climate-variable';
import { isS2DClimateVariable } from '@/lib/is-s2d-climate-variable';
import { isFrequencyOffered } from '@/lib/utils';
import type { PostData } from '@/types/types';
import {
	AssertionError,
	assertIsForecastDisplay,
	assertIsForecastType,
	isFrequencyTypeS2D,
} from '@/types/assertions';
import { URL_PARAMS } from './param-names';

/**
 * What the Map URL query says about the climate variable.
 */
export interface MapUrlClimateVariable {
	/**
	 * The configuration to store as the current climate variable.
	 */
	climateVariableConfig: ClimateVariableConfigInterface;
	/**
	 * The end year of the time period, for the time period slider of the
	 * map. `null` when the query gives none, and the slider then keeps the
	 * value it has.
	 */
	timePeriodEnd: number | null;
}

/**
 * Read a climate variable configuration from a list of URL parameters.
 *
 * Pure: it reads only its arguments and changes nothing. The Map url-sync
 * hook (`use-url-sync.ts`) calls it when the page loads, and stores what it
 * returns.
 *
 * The value of `ver`, `scen`, `region`, `dataVal`, `clr`, `clrType`, `avg`
 * and `dateRange` is taken as it is, with no check against what the variable
 * offers. The other parameters each have a condition:
 *
 * - `freq` is kept only when the variable offers that frequency in `section`.
 * - `fcastType` and `fcastDisp` are kept only when the value is in their own
 *   list of values. The kind of variable is not checked.
 * - `th` is read only when the configuration of the variable has thresholds
 *   or a threshold. Its value is not checked.
 * - `cmp` is true only for the value `1`.
 * - `cmpTo` is read only with `cmp=1`. Its value is not checked.
 * - `period` is read only when the query has no `dateRange`, the
 *   configuration of the variable has a date range configuration, and the
 *   value is a number.
 *
 * @param params - URL parameters to read from.
 * @param matchedVariable - Base configuration of the variable.
 * @param variableList - The variables of the current dataset, which give the
 *   post id and the title of the variable.
 * @param section - The app that reads the query. It selects the frequencies
 *   that the variable offers.
 */
export const parseClimateVariableFromMapUrlParams = (
	params: URLSearchParams,
	matchedVariable: ClimateVariableConfigInterface,
	variableList: PostData[],
	section: 'map' | 'download',
): MapUrlClimateVariable => {
	const newConfig: Partial<ClimateVariableConfigInterface> = {
		...matchedVariable,
	};
	let timePeriodEnd: number | null = null;

	// Find the matching post data from the variable list if available
	const matchingPostData = variableList.find(post => post.id === matchedVariable.id);

	if (matchingPostData) {
		newConfig.postId = matchingPostData.postId;
		newConfig.title = matchingPostData.title;
	}

	if (params.has(URL_PARAMS.VERSION))
		newConfig.version = params.get(URL_PARAMS.VERSION) || undefined;
	if (params.has(URL_PARAMS.THRESHOLD)) {
		if (matchedVariable.thresholds || matchedVariable.threshold) {
			newConfig.threshold = params.get(URL_PARAMS.THRESHOLD) || undefined;
		}
	}
	// Keep the frequency of a link only when the variable offers it, as the
	// Frequencies control does, so a hand-written value cannot leave the
	// map with no data. For a variable that is not S2D, `months` and
	// `seasons` are group labels of that control, never a value. An S2D
	// variable offers both as values.
	const frequency = params.get(URL_PARAMS.FREQUENCY);
	if (frequency) {
		const variable = createClimateVariable(matchedVariable);
		const frequencyConfig = variable.getFrequencyConfig();
		const isOffered = isS2DClimateVariable(variable)
			? isFrequencyTypeS2D(frequency)
			: frequency !== FrequencyType.MONTHLY &&
				frequency !== FrequencyType.SEASONAL &&
				!!frequencyConfig &&
				isFrequencyOffered(frequencyConfig, section, frequency);
		if (isOffered) {
			newConfig.frequency = frequency;
		}
	}
	if (params.has(URL_PARAMS.SCENARIO))
		newConfig.scenario = params.get(URL_PARAMS.SCENARIO) || undefined;
	if (params.has(URL_PARAMS.DO_COMPARE))
		newConfig.scenarioCompare = params.get(URL_PARAMS.DO_COMPARE) === '1';
	if (params.has(URL_PARAMS.COMPARE_TO) && params.get(URL_PARAMS.DO_COMPARE) === '1')
		newConfig.scenarioCompareTo = params.get(URL_PARAMS.COMPARE_TO) || undefined;

	if (params.has(URL_PARAMS.INTERACTIVE_REGION))
		newConfig.interactiveRegion = params.get(URL_PARAMS.INTERACTIVE_REGION) as InteractiveRegionOption;

	if (params.has(URL_PARAMS.DATA_VALUE))
		newConfig.dataValue = params.get(URL_PARAMS.DATA_VALUE) || undefined;

	if (params.has(URL_PARAMS.COLOUR_SCHEME))
		newConfig.colourScheme = params.get(URL_PARAMS.COLOUR_SCHEME) || undefined;

	if (params.has(URL_PARAMS.COLOUR_TYPE))
		newConfig.colourType = params.get(URL_PARAMS.COLOUR_TYPE) || undefined;
	if (params.has(URL_PARAMS.AVERAGING_TYPE))
		newConfig.averagingType = params.get(URL_PARAMS.AVERAGING_TYPE) as AveragingType;

	if (params.has(URL_PARAMS.DATE_RANGE)) {
		const dateRangeStr = params.get(URL_PARAMS.DATE_RANGE);
		if (dateRangeStr) {
			newConfig.dateRange = dateRangeStr.split(',');
			newConfig.dateRangePicked = true;

			const dateRange = dateRangeStr.split(',');
			if (dateRange.length > 1) {
				const endYear = parseInt(dateRange[1]);
				if (!Number.isNaN(endYear)) {
					timePeriodEnd = endYear;
				}
			}
		}
	} else if (params.has(URL_PARAMS.PERIOD) && matchedVariable.dateRangeConfig) {
		const period = parseInt(params.get(URL_PARAMS.PERIOD) || '');
		const interval = matchedVariable.dateRangeConfig.interval || 30;

		if (!isNaN(period)) {
			newConfig.dateRange = [
				(period - interval).toString(),
				period.toString()
			];

			timePeriodEnd = period;
		}
	}

	if (params.has(URL_PARAMS.FORECAST_TYPE)) {
		try {
			const paramValue = params.get(URL_PARAMS.FORECAST_TYPE) ?? '';
			assertIsForecastType(paramValue);
			newConfig.forecastType = paramValue;
		} catch (error) {
			if (!(error instanceof AssertionError)) {
				const originalError = error as Error;
				throw new Error(
					originalError.message,
					{ cause: originalError },
				);
			}
		}
	}

	if (params.has(URL_PARAMS.FORECAST_DISPLAY)) {
		try {
			const paramValue = params.get(URL_PARAMS.FORECAST_DISPLAY) ?? '';
			assertIsForecastDisplay(paramValue);
			newConfig.forecastDisplay = paramValue;
		} catch (error) {
			if (!(error instanceof AssertionError)) {
				const originalError = error as Error;
				throw new Error(
					originalError.message,
					{ cause: originalError },
				);
			}
		}
	}

	return {
		climateVariableConfig: newConfig as ClimateVariableConfigInterface,
		timePeriodEnd,
	};
};

/**
 * Read from a list of URL parameters whether the low-skill mask of an S2D
 * map is visible.
 *
 * Only `maskLowSkill=0` hides the mask. Any other value shows it.
 *
 * @param params - URL parameters to read from.
 * @returns `undefined` when the query has no `maskLowSkill`, and the map
 *   then keeps the visibility it has.
 */
export const parseLowSkillVisibilityFromMapUrlParams = (
	params: URLSearchParams,
): boolean | undefined => {
	if (!params.has(URL_PARAMS.LOW_SKILL_MASKED)) {
		return undefined;
	}

	const lowSkillNotVisible = params.get(URL_PARAMS.LOW_SKILL_MASKED) === '0';
	return !lowSkillNotVisible;
};
