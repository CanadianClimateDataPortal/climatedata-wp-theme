/**
 * The named checks that answer "is this an S2D (Seasonal To Decadal) climate
 * variable?".
 *
 * There are two forms, because some code has the instance of the climate
 * variable class and some code has only its configuration object, for
 * example the code that writes the URL from the state.
 *
 * Both forms read the `class` name of the configuration, so they cannot
 * disagree. `createClimateVariable` (`@/lib/create-climate-variable`) builds
 * every instance of the app from that same name, so the answer is also the
 * one of `instanceof S2DClimateVariable`.
 *
 * This file imports the class as a type only, on purpose. The code that
 * writes the URL is loaded with the Redux store, and the class imports React
 * components that read the store: a value import here would make them depend
 * on each other.
 */

import type S2DClimateVariable from '@/lib/s2d-climate-variable';
import type {
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
} from '@/types/climate-variable-interface';

const S2D_CLIMATE_VARIABLE_CLASS_NAME = 'S2DClimateVariable';

export const isS2DClimateVariableConfig = (
	config: Pick<ClimateVariableConfigInterface, 'class'>,
): boolean => {
	return config.class === S2D_CLIMATE_VARIABLE_CLASS_NAME;
};

export const isS2DClimateVariable = (
	climateVariable: ClimateVariableInterface | null | undefined,
): climateVariable is S2DClimateVariable => {
	if (!climateVariable) {
		return false;
	}

	return isS2DClimateVariableConfig({
		class: climateVariable.getClass(),
	});
};
