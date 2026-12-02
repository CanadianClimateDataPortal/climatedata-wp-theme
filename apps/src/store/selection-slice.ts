import { createSlice } from '@reduxjs/toolkit';
import { MIGRATED_DATA_KEYS } from '@/lib/data-selection-fields';
import type { MigratedDataKey } from '@/lib/data-selection-fields';
import {
	setClimateVariable,
	updateClimateVariable,
} from '@/store/climate-variable-slice';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';

/**
 * The members of the climate variable configuration held by the `selection`
 * state. A member that is present, `null` included, replaces the member of
 * the same name in `climateVariable.data` for every reader of
 * `selectClimateVariableConfig`. A member that is absent leaves the one in
 * `climateVariable.data` as it is.
 */
export type SelectionDataChoices = Partial<
	Pick<
		ClimateVariableConfigInterface,
		MigratedDataKey
	>
>;

/**
 * What a person selected, split by what the value is about, not by which app
 * shows it.
 *
 * - `data`: what selects the climate data, in the Map and in Download: the
 *   variable, its version, its scenario, and so on.
 * - `map`: how a map shows that data.
 *
 * There is no `download` part. What Download adds to a selection stays where
 * it is today. For reference, those names are:
 *
 * - in the `download` state: `dataset`, `selectionMode`, `selection`, `zoom`
 *   and `center`;
 * - in the climate variable configuration: `selectedPoints`,
 *   `selectedRegion`, `percentiles`, `missingData`, `model`, `fileFormat`,
 *   `decimalPlace` and `analysisFieldValues`, and the value `user` of
 *   `interactiveRegion` (a region from the person's own shapefile).
 */
interface SelectionState {
	data: {
		/**
		 * `null` while no climate variable is set. An update then does
		 * nothing, as in the `climateVariable` state.
		 */
		choices: SelectionDataChoices | null;
	};
	/**
	 * No member yet.
	 */
	map: Record<string, never>;
}

const initialState: SelectionState = {
	data: {
		choices: null,
	},
	map: {},
};

/**
 * Keep, from a payload of `setClimateVariable` or `updateClimateVariable`,
 * only the members listed in `MIGRATED_DATA_KEYS`, with the value they have
 * in the payload, `null` included. A member the payload does not have is not
 * in the result.
 */
const pickSelectionDataChoices = (
	payload: Partial<ClimateVariableConfigInterface>,
): SelectionDataChoices => {
	const choices: SelectionDataChoices = {};
	for (const key of MIGRATED_DATA_KEYS) {
		if (key in payload) {
			Object.assign(
				choices,
				{
					[key]: payload[key],
				},
			);
		}
	}
	return choices;
};

/**
 * The `selection` state has no action of its own. It follows the two actions
 * of the `climateVariable` state that set configuration members, so that one
 * dispatch from either app updates both states.
 */
const selectionSlice = createSlice({
	name: 'selection',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder
			// Replace: the choices become exactly what the new configuration
			// has, or `null` when the climate variable is unset.
			.addCase(setClimateVariable, (state, action) => {
				state.data.choices = action.payload
					? pickSelectionDataChoices(action.payload)
					: null;
			})
			// Merge: only the members in the payload change.
			.addCase(updateClimateVariable, (state, action) => {
				if (!state.data.choices) return;

				Object.assign(
					state.data.choices,
					pickSelectionDataChoices(action.payload),
				);
			});
	},
});

export default selectionSlice.reducer;
