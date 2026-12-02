import { createSelector } from '@reduxjs/toolkit';
import {
	isForecastDisplayClimatology,
	isForecastDisplayForecast,
	isS2DVariableShownAsClimatology,
	isS2DVariableShownAsForecast,
} from '@/lib/forecast-display';
import { selectClimateVariableInstance } from './select-climate-variable-instance';

/**
 * Named checks on the "Forecast Display" field, for the climate variable in
 * the store.
 *
 * Each selector applies one function of `@/lib/forecast-display` to the
 * current climate variable. That function holds the logic, and says what the
 * check answers when no climate variable is set. A component reads a check
 * with `useAppSelector`, so that the same condition is written once and has
 * one name to search for.
 */

/**
 * @see {@link isForecastDisplayForecast}
 */
export const selectIsForecastDisplayForecast = createSelector(
	[
		selectClimateVariableInstance,
	],
	isForecastDisplayForecast,
);

/**
 * @see {@link isForecastDisplayClimatology}
 */
export const selectIsForecastDisplayClimatology = createSelector(
	[
		selectClimateVariableInstance,
	],
	isForecastDisplayClimatology,
);

/**
 * @see {@link isS2DVariableShownAsForecast}
 */
export const selectIsS2DVariableShownAsForecast = createSelector(
	[
		selectClimateVariableInstance,
	],
	isS2DVariableShownAsForecast,
);

/**
 * @see {@link isS2DVariableShownAsClimatology}
 */
export const selectIsS2DVariableShownAsClimatology = createSelector(
	[
		selectClimateVariableInstance,
	],
	isS2DVariableShownAsClimatology,
);
