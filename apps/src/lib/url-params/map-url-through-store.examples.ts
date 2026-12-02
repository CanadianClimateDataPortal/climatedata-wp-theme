/**
 * @file Map URL Through The Store — Shared Runners
 *
 * Runners that take a scenario of the Map query to a store of the app: they
 * dispatch the actions the app dispatches, then read the query the way the
 * app reads it, with `selectMapUrlSearch`.
 *
 * The scenarios are the ones of the three fixture files beside this one, with
 * their expected queries unchanged. Those files pin the functions that read
 * and write the query. The runners here pin the same queries one level up:
 * the actions, the reducers that handle them, and the selector that reads
 * the state back.
 *
 * A runner never reads a part of the state by its place in the store. It
 * dispatches actions and reads through selectors only, so the pins hold
 * wherever the store keeps a value. A runner takes the store as an argument,
 * and the test gives each scenario a new one.
 *
 * - `mapUrlThroughStoreFromState`: a state, set with the actions of the app.
 * - `mapUrlThroughStoreAfterLink`: a link that a person opens.
 * - `mapUrlThroughStoreAfterChange`: one change of the person.
 *
 * @see {@link ./build-map-url-params.examples.ts} — the state scenarios
 * @see {@link ./parse-map-url-params.examples.ts} — the link scenarios
 * @see {@link ./map-url-after-change.examples.ts} — the change scenarios
 * @see {@link ../../features/url-sync/url-sync-slice.ts} — selectMapUrlSearch
 */

import type {
	AppDispatch,
	RootState,
} from '@/app/store';
import { ClimateVariables } from '@/config/climate-variables.config';
import {
	setDataset,
	setLowSkillVisibility,
	setMapCoordinates,
	setOpacity,
	setTimePeriodEnd,
} from '@/features/map/map-slice';
import { selectMapUrlSearch } from '@/features/url-sync/url-sync-slice';
import { buildConfigForSelectedClimateVariable } from '@/lib/build-config-for-selected-climate-variable';
import {
	buildPayloadForVersionPick,
	isVersionShown,
} from '@/lib/version-pick';
import {
	setClimateVariable,
	updateClimateVariable,
} from '@/store/climate-variable-slice';
import { selectClimateVariableInstance } from '@/store/climate-variable-slice';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import type {
	MapCoordinates,
	MapItemsOpacity,
	TaxonomyData,
} from '@/types/types';
import type { MapUrlParamsInput } from './build-map-url-params';
import type { MapUrlScenario } from './build-map-url-params.examples';
import type { MapUrlAfterChangeScenario } from './map-url-after-change.examples';
import { URL_PARAMS } from './param-names';
import { parseMapOnlyFromMapUrlParams } from './parse-map-only-url-params';
import {
	parseClimateVariableFromMapUrlParams,
} from './parse-map-url-params';
import type { MapUrlReadThenWriteScenario } from './parse-map-url-params.examples';

/**
 * What a runner needs from a store of the app: a way to dispatch an action,
 * and a way to get the state for a selector.
 */
export interface MapUrlStore {
	readonly dispatch: AppDispatch;
	readonly getState: () => RootState;
}

/**
 * The dataset and the coordinates of the link scenarios and of the change
 * scenarios. Their fixture files use the same values, and each `expected`
 * query has them.
 */
const THROUGH_STORE_FIXTURE_DATASET: TaxonomyData = {
	term_id: 30,
	title: { en: 'Fixture dataset' },
};

const THROUGH_STORE_FIXTURE_COORDINATES: MapCoordinates = {
	lat: 45.5,
	lng: -73.6,
	zoom: 7,
};

/**
 * Find the configuration of a variable by its id.
 *
 * @throws When no variable configuration has that id.
 */
const findVariableConfig = (
	variableId: string | null,
): ClimateVariableConfigInterface => {
	const config = ClimateVariables.find((item) => item.id === variableId);
	if (!config) {
		throw new Error(`No variable configuration has the id: ${variableId}`);
	}
	return config;
};

/**
 * Dispatch the opacities that a scenario marks as picked.
 *
 * `setOpacity` takes a percentage and marks the opacity as picked, the same
 * action for a link and for the opacity slider. No action sets an opacity
 * without marking it as picked, so an opacity that is not picked is left at
 * its initial value.
 *
 * @param store - The store to dispatch to.
 * @param opacity - The opacities, each from 0 to 1.
 * @param opacityPicked - Which of them the person picked.
 */
const dispatchPickedOpacities = (
	store: MapUrlStore,
	opacity: MapUrlParamsInput['opacity'],
	opacityPicked: MapUrlParamsInput['opacityPicked'],
): void => {
	const keys: (keyof MapItemsOpacity)[] = [
		'mapData',
		'labels',
	];

	for (const key of keys) {
		if (opacity && opacityPicked?.[key]) {
			store.dispatch(
				setOpacity({
					key,
					value: Math.round(opacity[key] * 100),
				}),
			);
		}
	}
};

/**
 * Set the state of a scenario with the actions of the app, then read the
 * query.
 *
 * A scenario with no input dispatches nothing: the store keeps its initial
 * state, which has no climate variable.
 *
 * @param store - A new store of the app.
 * @param scenario - A scenario of `mapUrlScenarios`.
 * @returns The query the Map writes for that state, with no leading `?`.
 */
export const mapUrlThroughStoreFromState = (
	store: MapUrlStore,
	scenario: MapUrlScenario,
): string => {
	const { input } = scenario;

	if (input) {
		store.dispatch(setDataset(input.dataset ?? null));
		store.dispatch(setClimateVariable(input.climateVariable));
		dispatchPickedOpacities(store, input.opacity, input.opacityPicked);
		if (input.mapCoordinates) {
			store.dispatch(setMapCoordinates(input.mapCoordinates));
		}
		store.dispatch(
			setLowSkillVisibility({ visible: input.isLowSkillVisible }),
		);
	}

	return selectMapUrlSearch(store.getState());
};

/**
 * Open the link of a scenario, then read the query.
 *
 * It repeats, in the same order, what the Map url-sync hook
 * (`@/hooks/use-url-sync`) dispatches when a person opens a link:
 *
 * 1. The dataset. The hook gets it from a request to WordPress; the fixture
 *    dataset stands for it.
 * 2. The climate variable that the reader builds from the query, and the end
 *    of the time period when the query gives one.
 * 3. The opacities, the coordinates and the low-skill mask. The link
 *    scenarios keep the opacities and the coordinates out of their query, so
 *    these come from the scenario and from the fixture.
 *
 * @param store - A new store of the app.
 * @param scenario - A scenario of `mapUrlReadThenWriteScenarios`.
 * @returns The query the Map writes back, with no leading `?`.
 * @throws When no variable configuration has the id that `var` names.
 */
export const mapUrlThroughStoreAfterLink = (
	store: MapUrlStore,
	scenario: MapUrlReadThenWriteScenario,
): string => {
	const params = new URLSearchParams(scenario.search);

	store.dispatch(setDataset(THROUGH_STORE_FIXTURE_DATASET));

	const matchedVariable = findVariableConfig(
		params.get(URL_PARAMS.VARIABLE_ID),
	);
	const {
		climateVariableConfig,
		timePeriodEnd,
	} = parseClimateVariableFromMapUrlParams(
		params,
		{
			...matchedVariable,
			datasetType: THROUGH_STORE_FIXTURE_DATASET.dataset_type,
		},
		[],
		'map',
	);
	if (timePeriodEnd !== null) {
		store.dispatch(setTimePeriodEnd([timePeriodEnd]));
	}
	store.dispatch(setClimateVariable(climateVariableConfig));

	dispatchPickedOpacities(
		store,
		scenario.mapState?.opacity,
		scenario.mapState?.opacityPicked,
	);
	store.dispatch(setMapCoordinates(THROUGH_STORE_FIXTURE_COORDINATES));

	const { isLowSkillVisible } = parseMapOnlyFromMapUrlParams(params);
	if (isLowSkillVisible !== undefined) {
		store.dispatch(setLowSkillVisibility({ visible: isLowSkillVisible }));
	}

	return selectMapUrlSearch(store.getState());
};

/**
 * Set the selection of a scenario, apply its change, then read the query.
 *
 * The change is dispatched the way `ClimateVariableProvider`
 * (`@/context/climate-variable-provider`) and the Versions dropdown
 * (`@/components/sidebar-menu-items/versions-dropdown`) dispatch it. Like
 * them, the runner takes the current variable from the store: the instance
 * comes from `selectClimateVariableInstance`, and its configuration from that
 * instance. So a value that the store does not give back changes what the
 * change keeps, and the pinned query with it.
 *
 * - Another variable: `buildConfigForSelectedClimateVariable` builds the next
 *   selection, and `setClimateVariable` stores it.
 * - One field: `updateClimateVariable` merges the payload.
 * - A version pick: `updateClimateVariable` stores what
 *   `buildPayloadForVersionPick` gives. Unless the picked version is the one
 *   already shown, two more `updateClimateVariable` uncheck the scenario
 *   comparison, then clear the compared scenario. All the steps of one pick
 *   use the variable as it was before the pick.
 *
 * @param store - A new store of the app.
 * @param scenario - A scenario of `mapUrlAfterChangeScenarios`.
 * @returns The query the Map writes after the change, with no leading `?`.
 */
export const mapUrlThroughStoreAfterChange = (
	store: MapUrlStore,
	scenario: MapUrlAfterChangeScenario,
): string => {
	const { change } = scenario;

	store.dispatch(setDataset(THROUGH_STORE_FIXTURE_DATASET));
	store.dispatch(setMapCoordinates(THROUGH_STORE_FIXTURE_COORDINATES));
	store.dispatch(
		setLowSkillVisibility({ visible: scenario.isLowSkillVisible ?? true }),
	);
	store.dispatch(
		setClimateVariable({
			...findVariableConfig(scenario.variableId),
			...scenario.choices,
		}),
	);

	const climateVariable = selectClimateVariableInstance(store.getState());
	const climateVariableData = climateVariable?.toObject() ?? null;

	if (change.kind === 'selectVariable') {
		store.dispatch(
			setClimateVariable(
				buildConfigForSelectedClimateVariable(
					{
						id: change.variableId,
						postId: 1,
						title: change.variableId,
					},
					undefined,
					climateVariable,
					climateVariableData,
					change.section,
				),
			),
		);
	} else if (change.kind === 'updateField') {
		store.dispatch(updateClimateVariable(change.payload));
	} else {
		const isShownVersion = isVersionShown(climateVariable, change.version);

		const payload = buildPayloadForVersionPick(
			climateVariableData,
			climateVariable,
			change.version,
		);
		if (payload) {
			store.dispatch(updateClimateVariable(payload));
		}

		if (!isShownVersion) {
			store.dispatch(updateClimateVariable({ scenarioCompare: false }));
			store.dispatch(updateClimateVariable({ scenarioCompareTo: null }));
		}
	}

	return selectMapUrlSearch(store.getState());
};
