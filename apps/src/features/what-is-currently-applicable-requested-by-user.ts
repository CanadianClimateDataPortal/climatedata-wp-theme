
/**
 * **whatIsCurrentlySelectedByUser** -- The state of what's selected by the user and what we can control on the screen. The whole point of CLIM-1508.
 * **The state here is example of what it should be for the URL, not a representation of the state inside the `climateVariable` object.**
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import {
	setDataset,
	// setVariable,
	// setThresholdValue,
	// setInteractiveRegion,
	// setMapCoordinates,
} from './map/map-slice'

import {
	type UserInterfaceVisibleMap,
	type UserInterfaceVisibleGlobal,
	type UserInterfacePossibleState,
} from '@/lib/clim1508'

/**
 * What is currently applicable and selected.
 *
 * IDEA, not explored yet {@link UserInterfacePossibleState}:
 * 	A way to distinct between absent and not set. Instead of of a symbol or a string,
 * we could use `undefined` as to signal the field is not
 * visible, and `null` when it is visible
 * but not selected and therefore should show the default.That might not work well for React though
 */
interface UserInterfaceSelectionState {
	/**
	 * What we will focus on
	 */
	global: UserInterfaceVisibleGlobal;
	// Area of focus too
	map: UserInterfaceVisibleMap;
	download: Record<string, UserInterfacePossibleState>
}

/**
 * Example of a state.
 *
 * This design needs refinement but we have to facilitate
 * This is to represent the current live state of the app, not to
 * keep all possible state. Only what is currently applicable.
 * Since we cannot be both on the download app AND on the full map
 * (there is a map in download, that's where we can select which section)
 * or to upload our own shapefile and select it.
 *
 * Continuing here with example of: **`?var=wet_days&dataset=216`**  <https://dev-en.climatedata.ca/maps/?var=wet_days&dataset=216&lat=45.93348&lng=-71.29921&zoom=10>
 */
export const whatIsCurrentlySelectedByUser: UserInterfaceSelectionState = {
	global: {
		var: 'wet_days',				// Contrary to the other fields, when not selected by user, this must become what was resolved and explicitly set
		dataset: '216',					// Same as above. var and dataset are special cases.
		ver: null,							// Missing in URL; app-sidebar will show default. In this case 'cmip6',
		th: null,								// Missing in URL; app-sidebar will show default. In this case 'r1mm'
		scen: null,							// Missing in URL; app-sidebar will show default. In this case 'ssp245'
		dateRange: null,				// Missing in URL; app-sidebar will show default. In this case '2040-2070'
		fcastType: undefined,		// app-sidebar does not show because it is not applicable for this dataset&var
		fcastDisp: undefined,		// app-sidebar does not show because it is not applicable for this dataset&var
		freq: null,							// Missing in URL; app-sidebar will show default. In this case 'ann'
	},
	map: {
		lat: '45.93348',
		lng: '-71.29921',
		zoom: '10',
		region: null,						// Missing in URL; app-sidebar will show default. In this case 'gridded_data' InteractiveRegionOption.GRIDDED_DATA
	},												// ^ region in map cannot have InteractiveRegionOption.USER
	download: {
		// out of scope
		// region: null,				// About region: Only on download we can use our own InteractiveRegionOption.USER and upload our own shapefile
	},
};

const initialState: UserInterfaceSelectionState = {
	global: {
		var: '',
		dataset: '',
		ver: null,
		th: null,
		scen: null,
		dateRange: null,
		fcastType: null,
		fcastDisp: null,
		freq: null,
	},
	map: {
		lat: null,
		lng: null,
		zoom: null,
		region: null,
	},
	download: {
	}
}

const slice = createSlice({
	name: 'what-is-currently-applicable-requested-by-user',
	initialState,
	reducers: {
		// Most likely NOT the way to do!! We'll see. GOSH I MISS VUEX. Heck. Even Angular RxJS' is nicer than this!
		setDataset(
			_state,
			action: PayloadAction<unknown | null>,
		) {
			setDataset(action.payload)
		},
		// setVariable,
		// setInteractiveRegion,
		// setMapCoordinates,
		// setReleaseDate,
		// setThresholdValue,
	},
});

export default slice.reducer;
