import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { createClimateVariable } from '@/lib/create-climate-variable';
import type { ClimateVariableInterface } from '@/types/climate-variable-interface';

/**
 * The instance of the climate variable class for the configuration in the
 * store, or `null` when no variable is set.
 *
 * Memoized on `climateVariable.data`: while that object stays the same, every
 * call returns the same instance. So code outside a React component, such as
 * another selector, can read the getters of the current variable without
 * building an instance on each call.
 *
 * The instance is not part of the state. The store keeps only the
 * configuration object, which is serializable, and the instance is derived
 * from it here.
 *
 * @see {@link createClimateVariable}
 */
export const selectClimateVariableInstance = createSelector(
	[
		(state: RootState) => state.climateVariable.data,
	],
	(climateVariableData): ClimateVariableInterface | null =>
		climateVariableData
			? createClimateVariable(climateVariableData)
			: null,
);
