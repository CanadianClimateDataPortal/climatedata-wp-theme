import S2DClimateVariable from '@/lib/s2d-climate-variable';
import {
	type ClimateVariableInterface,
	ForecastDisplays,
} from '@/types/climate-variable-interface';

/**
 * Named checks on the "Forecast Display" field, which shows either the
 * forecast or the climatology.
 *
 * There are two kinds, and their names say which one a caller gets:
 *
 * - `isForecastDisplay…` looks at the forecast display only. Every climate
 *   variable class answers `getForecastDisplay()`, and a variable that has no
 *   such field answers `forecast`. So these are true for a variable that is
 *   not S2D too.
 * - `isS2DVariableShownAs…` also requires an S2D variable, the only kind that
 *   has the field.
 *
 * Each check states what it answers when no climate variable is set.
 */

/**
 * Tells whether the forecast display of the variable is "Forecast".
 *
 * It does not check the kind of variable: it is true for a variable that is
 * not S2D, because `getForecastDisplay()` then answers `forecast`.
 *
 * @param climateVariable - The current climate variable, or `null`.
 * @returns `false` when no climate variable is set.
 */
export const isForecastDisplayForecast = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	if (!climateVariable) {
		return false;
	}

	return climateVariable.getForecastDisplay() === ForecastDisplays.FORECAST;
};

/**
 * Tells whether the forecast display of the variable is "Climatology".
 *
 * It does not check the kind of variable.
 *
 * @param climateVariable - The current climate variable, or `null`.
 * @returns `false` when no climate variable is set.
 */
export const isForecastDisplayClimatology = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	if (!climateVariable) {
		return false;
	}

	return climateVariable.getForecastDisplay() === ForecastDisplays.CLIMATOLOGY;
};

/**
 * Tells whether the variable is an S2D variable shown as "Forecast".
 *
 * @param climateVariable - The current climate variable, or `null`.
 * @returns `false` when no climate variable is set, and for a variable that
 *   is not S2D.
 */
export const isS2DVariableShownAsForecast = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	return climateVariable instanceof S2DClimateVariable &&
		isForecastDisplayForecast(climateVariable);
};

/**
 * Tells whether the variable is an S2D variable shown as "Climatology".
 *
 * @param climateVariable - The current climate variable, or `null`.
 * @returns `false` when no climate variable is set, and for a variable that
 *   is not S2D.
 */
export const isS2DVariableShownAsClimatology = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	return climateVariable instanceof S2DClimateVariable &&
		isForecastDisplayClimatology(climateVariable);
};
