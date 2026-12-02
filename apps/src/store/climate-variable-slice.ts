import { createSlice, createSelector } from "@reduxjs/toolkit";
import {
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
} from "@/types/climate-variable-interface";
import { createClimateVariable } from "@/lib/create-climate-variable";
import { RootState } from "@/app/store";

interface ClimateVariableStateInterface {
	data: ClimateVariableConfigInterface | null;
	searchQuery: string;
}

const initialState: ClimateVariableStateInterface = {
	data: null,
	searchQuery: '',
}

const climateVariableSlice = createSlice({
	name: "climateVariable",
	initialState,
	reducers: {
		setClimateVariable: (state, action) => {
			state.data = action.payload;
		},
		updateClimateVariable: (state, action) => {
			if (!state.data) return;

			state.data = {
				...state.data,
				...action.payload
			};
		},
		updateClimateVariableAnalysisFieldValue: (state, action) => {
			if (!state.data) return;
			const { key, value } = action.payload;
			// Ensure analysisFieldValues exists before updating
			state.data = {
				...state.data,
				analysisFieldValues: {
					...(state.data.analysisFieldValues ?? {}),
					[key]: value
				}
			};
		},
		setSearchQuery: (state, action) => {
			state.searchQuery = action.payload;
		},
		clearSearchQuery: (state) => {
			state.searchQuery = '';
		},
	}
})

export const {
	setClimateVariable,
	updateClimateVariable,
	updateClimateVariableAnalysisFieldValue,
	setSearchQuery,
	clearSearchQuery,
} = climateVariableSlice.actions;

// Create memoized selectors
export const selectSearchQuery = createSelector(
	[(state: RootState) => state.climateVariable.searchQuery],
	(searchQuery) => searchQuery
);

/**
 * The configuration of the current climate variable, or `null` when no
 * variable is set. Read the configuration through this selector, never from
 * `state.climateVariable.data` directly.
 *
 * The configuration is `climateVariable.data`, with the members that the
 * `selection` state holds laid over it. A member held there, `null`
 * included, wins over the member of the same name in `climateVariable.data`.
 *
 * While the `selection` state holds no member, the result is the
 * `climateVariable.data` object itself, not a copy. So an effect that
 * depends on the configuration runs again only when the store replaces that
 * object.
 */
export const selectClimateVariableConfig = createSelector(
	[
		(state: RootState) => state.climateVariable.data,
		(state: RootState) => state.selection.data.choices,
	],
	(
		climateVariableData,
		choices,
	): ClimateVariableConfigInterface | null => {
		if (!climateVariableData) {
			return null;
		}
		if (
			!choices ||
			Object.keys(choices).length === 0
		) {
			return climateVariableData;
		}
		return {
			...climateVariableData,
			...choices,
		};
	},
);

/**
 * Whether a climate variable is set, with an id.
 */
export const selectHasClimateVariableId = createSelector(
	[
		selectClimateVariableConfig,
	],
	(climateVariableConfig): boolean => !!climateVariableConfig?.id,
);

/**
 * The instance of the climate variable class for the configuration in the
 * store, or `null` when no variable is set.
 *
 * Memoized on the object that {@link selectClimateVariableConfig} returns:
 * while that object stays the same, every call returns the same instance. So
 * code outside a React component, such as another selector, can read the
 * getters of the current variable without building an instance on each call.
 *
 * The instance is not part of the state. The store keeps only the
 * configuration object, which is serializable, and the instance is derived
 * from it here.
 *
 * @see {@link createClimateVariable}
 */
export const selectClimateVariableInstance = createSelector(
	[
		selectClimateVariableConfig,
	],
	(climateVariableData): ClimateVariableInterface | null =>
		climateVariableData
			? createClimateVariable(climateVariableData)
			: null,
);

export default climateVariableSlice.reducer;
