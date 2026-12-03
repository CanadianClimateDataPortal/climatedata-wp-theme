/**
 * Redux Store Configuration
 *
 * This file defines and configures the Redux store for the application,
 * integrating multiple reducers and middleware.
 *
 * @module store
 */
import { configureStore } from '@reduxjs/toolkit';

// Store Slices and Reducers
import climateVariableReducer from '@/store/climate-variable-slice';
import mapReducer from '@/features/map/map-slice';
import downloadReducer from '@/features/download/download-slice';
import urlSyncReducer from '@/features/url-sync/url-sync-slice';
import downloadUrlSyncReducer from '@/features/download/download-url-sync-slice';
import s2dReducer from '@/features/s2d/s2d-slice';

// API Slices and Reducers - Fetch requests that are going to populate the store
import { wpApiSlice } from '@/services/wp-node';

/*

**whatIsCurrentlySelectedByUser** -- The state of what's selected by the user and what we can control on the screen. The whole point of CLIM-1508.

**The state here is example of what it should be for the URL, not a representation of the state inside the `climateVariable` object.**

Continuing here with example of: **`?var=wet_days&dataset=216`**  <https://dev-en.climatedata.ca/maps/?var=wet_days&dataset=216&lat=45.93348&lng=-71.29921&zoom=10>

IDEA, not explored yet:
	A way to distinct between absent and not set. Instead of of a symbol or a string,
	we could use `undefined` as to signal the field is not visible, and `null` when it is visible
	but not selected and therefore should show the default.
	That might not work well for React though

const whatIsCurrentlySelectedByUser = {
	data: {
	dataset,  │
		var: 'wet_days',
		dataset: 216,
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
	},
	download: {
		// out of scope
	},
};
*/

/**
 * Configures and exports the Redux store for the application.
 *
 * The store is configured with the following reducers:
 * - `map`: Handles state related to the map feature.
 * - `wpApiSlice.reducerPath`: Handles state related to Wordpress API interactions using the `wpApiSlice` reducer.
 *
 * Middleware:
 * - The default middleware is extended with the middleware from `apiSlice`.
 *
 * @see {@link https://redux-toolkit.js.org/api/configureStore} for more information on configuring the store.
 */
export const store = configureStore({
	reducer: {
		climateVariable: climateVariableReducer,
		map: mapReducer,
		download: downloadReducer,
		urlSync: urlSyncReducer,
		downloadUrlSync: downloadUrlSyncReducer,
		s2d: s2dReducer,
		[wpApiSlice.reducerPath]: wpApiSlice.reducer,
		// whatIsCurrentlySelectedByUser,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware().concat(wpApiSlice.middleware),
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
