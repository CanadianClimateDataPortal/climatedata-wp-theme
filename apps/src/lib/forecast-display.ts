/**
 * Named checks on the "Forecast Display" field, which shows either the
 * forecast or the climatology.
 *
 * There are two kinds, and their names say which one a caller gets:
 *
 * - `isForecastDisplay…` looks at the forecast display only. Every climate
 *   variable class answers `getForecastDisplay()`, and a variable that has no
 *   such field answers `forecast`. So with no display stored, only
 *   `isForecastDisplayForecast` is true, for any variable.
 * - `isS2DVariableShownAs…` also requires an S2D variable, the only kind that
 *   has the field.
 */

import { isS2DClimateVariable } from '@/lib/is-s2d-climate-variable';
import {
	type ClimateVariableInterface,
	ForecastDisplays,
} from '@/types/climate-variable-interface';

export const isForecastDisplayForecast = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	if (!climateVariable) {
		return false;
	}

	return climateVariable.getForecastDisplay() === ForecastDisplays.FORECAST;
};

export const isForecastDisplayClimatology = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	if (!climateVariable) {
		return false;
	}

	return climateVariable.getForecastDisplay() === ForecastDisplays.CLIMATOLOGY;
};

export const isS2DVariableShownAsForecast = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	return isS2DClimateVariable(climateVariable) &&
		isForecastDisplayForecast(climateVariable);
};

export const isS2DVariableShownAsClimatology = (
	climateVariable: ClimateVariableInterface | null,
): boolean => {
	return isS2DClimateVariable(climateVariable) &&
		isForecastDisplayClimatology(climateVariable);
};
