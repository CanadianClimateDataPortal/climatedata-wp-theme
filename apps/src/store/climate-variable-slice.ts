import { createSlice, createSelector } from "@reduxjs/toolkit";
import { ClimateVariableConfigInterface } from "@/types/climate-variable-interface";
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
			console.log('RBx 0\tclimateVariableSlice.data', structuredClone( action.payload ?? {} ));
			/**
			 * @example `action.payload`, basically the currently valid options.
			 *
			 * Values we can find in the URL:
			 * - `&var` => `id`
			 *
			 * ```json
			 * {
       *    "id": "days_humidex_above_threshold",
       *    "class": "RasterAnalyzeClimateVariable",
       *    "finch": "hxmax_days_above",
       *    "versions": [
       *        "cmip6"
       *    ],
       *    "gridType": "era5landgrid",
       *    "scenarios": {
       *        "cmip6": [
       *            "ssp126",
       *            "ssp245",
       *            "ssp585"
       *        ]
       *    },
       *    "legendConfigs": {
       *        "absolute": {
       *            "addTopPadding": true
       *        },
       *        "delta": {
       *            "hideTopLabel": true
       *        }
       *    },
       *    "thresholds": [
       *        {
       *            "value": "HXmax30",
       *            "label": "> 30"
       *        },
       *        {
       *            "value": "HXmax35",
       *            "label": "> 35"
       *        },
       *        {
       *            "value": "HXmax40",
       *            "label": "> 40"
       *        }
       *    ],
       *    "averagingOptions": [
       *        "allYears",
       *        "30years"
       *    ],
       *    "analysisFields": [
       *        {
       *            "key": "threshold",
       *            "type": "input",
       *            "label": "Daily Maximum Humidex Threshold (HXMax)",
       *            "description": "Set the daily maximum Humidex (HXMax) value that must be exceeded for a day to be included in the analysis.",
       *            "help": "Only days where the daily maximum Humidex (HXMax) exceeds this threshold will be counted.",
       *            "comparison": ">",
       *            "attributes": {
       *                "type": "number",
       *                "placeholder": "0"
       *            }
       *        }
       *    ],
       *    "frequencyConfig": {
       *        "ann": "always",
       *        "annual_jul_jun": "download",
       *        "allMonths": "download",
       *        "months": "always",
       *        "seasons": "download"
       *    },
       *    "unit": "days",
       *    "preCalculatedCanDCSConfig": {
       *        "HXmax30": [
       *            "ys",
       *            "ms",
       *            "qsdec"
       *        ],
       *        "HXmax35": [
       *            "ys",
       *            "ms",
       *            "qsdec"
       *        ],
       *        "HXmax40": [
       *            "ys",
       *            "ms",
       *            "qsdec"
       *        ]
       *    },
       *    "interactiveRegionConfig": {
       *        "gridded_data": "always",
       *        "census": "always",
       *        "health": "always",
       *        "watershed": "always",
       *        "user": "none"
       *    },
       *    "postId": 10811,
       *    "title": "Days with Humidex above threshold",
       *    "datasetType": "projection"
			 * }
			 * ```
			 */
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
			console.log('climateVariableSlice.searchQuery', action.payload); // Never used?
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

export default climateVariableSlice.reducer;
