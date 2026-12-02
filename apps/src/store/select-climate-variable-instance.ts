import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import { createClimateVariable } from '@/lib/create-climate-variable';
import type { ClimateVariableInterface } from '@/types/climate-variable-interface';

/**
 * The instance of the climate variable class for the configuration in the
 * store, or `null` when the store has no variable.
 *
 * Memoized on `climateVariable.data`: while that object stays the same, every
 * call returns the same instance, also for code outside a React component,
 * such as another selector.
 *
 * This selector is not in the file of the slice that it reads, because the
 * store imports each slice file. `createClimateVariable` imports every climate
 * variable class, and some of them import React components, which the store
 * would then load.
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
