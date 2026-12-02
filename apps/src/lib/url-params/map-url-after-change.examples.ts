/**
 * @file Map URL After A Change — Shared Scenario Fixtures
 *
 * Named scenario factories for what one change of the person keeps and
 * drops. Each factory builds one `MapUrlAfterChangeScenario`: the selection
 * before the change, the change, and the exact query the Map writes from the
 * selection after it.
 *
 * They pin what the code does today, so that a change of behaviour shows up
 * as an edit to one named scenario. Some scenarios pin a behaviour that looks
 * wrong; their comment says so.
 *
 * Three kinds of change are covered, the ones that run with no React
 * component:
 *
 * - The person picks a version: `buildPayloadForVersionPick` and
 *   `isVersionShown` (`@/lib/version-pick`) make the two decisions, and the
 *   scenario repeats the calls of the Versions dropdown around them.
 * - The person selects another variable: `buildConfigForSelectedClimateVariable`
 *   builds the next selection, for the Map or the Download app.
 * - The person changes one field of the current variable: the
 *   `updateClimateVariable` reducer merges the new value into the selection.
 *   The scenario gives the payload that the setter of
 *   `ClimateVariableProvider` dispatches for that field.
 *
 * The scenarios read the real variable configurations, because the code under
 * test looks a variable up by its id.
 *
 * @see {@link ../build-config-for-selected-climate-variable.ts} — a variable change
 * @see {@link ../../store/climate-variable-slice.ts} — updateClimateVariable
 * @see {@link ./build-map-url-params.ts} — the writer
 */

import { ClimateVariables } from '@/config/climate-variables.config';
import { buildConfigForSelectedClimateVariable } from '@/lib/build-config-for-selected-climate-variable';
import { createClimateVariable } from '@/lib/create-climate-variable';
import {
	buildPayloadForVersionPick,
	isVersionShown,
} from '@/lib/version-pick';
import climateVariableReducer, {
	updateClimateVariable,
} from '@/store/climate-variable-slice';
import {
	AveragingType,
	type ClimateVariableConfigInterface,
	ForecastDisplays,
	ForecastTypes,
	InteractiveRegionOption,
	S2DFrequencyTypes,
} from '@/types/climate-variable-interface';
import type { TaxonomyData } from '@/types/types';
import { buildMapUrlParams } from './build-map-url-params';

/**
 * The values that the person chose, on top of the configuration of a
 * variable.
 */
type Choices = Partial<ClimateVariableConfigInterface>;

/**
 * The change the person makes.
 *
 * - `selectVariable`: another variable, in the app that `section` names.
 * - `updateField`: one field of the current variable, with the payload of
 *   `updateClimateVariable`.
 * - `pickVersion`: a version in the Versions dropdown of the Map.
 */
type Change =
	| {
		readonly kind: 'selectVariable';
		readonly variableId: string;
		readonly section: 'map' | 'download';
	}
	| {
		readonly kind: 'updateField';
		readonly payload: Choices;
	}
	| {
		readonly kind: 'pickVersion';
		readonly version: string;
	};

/**
 * One named change, from a selection to the query written after it.
 *
 * `variableId` and `choices` give the selection before the change.
 * `isLowSkillVisible` is the state of the low-skill mask, which no change
 * here touches; it is visible when not given. `expected` is the exact query
 * (no leading `?`) the Map writes after the change.
 */
export interface MapUrlAfterChangeScenario {
	readonly label: string;
	readonly variableId: string;
	readonly choices: Choices;
	readonly isLowSkillVisible?: boolean;
	readonly change: Change;
	readonly expected: string;
}

/**
 * The dataset and the coordinates play no part in the changes under test.
 * Every scenario uses these fixed values, and its `expected` query has them.
 */
const AFTER_CHANGE_FIXTURE_DATASET: TaxonomyData = {
	term_id: 30,
	title: { en: 'Fixture dataset' },
};

const AFTER_CHANGE_FIXTURE_COORDINATES = { lat: 45.5, lng: -73.6, zoom: 7 };

/**
 * From one projection variable to another that offers the same values: the
 * scenario, the comparison, the frequency and the time period are all kept.
 *
 * @returns Scenario expecting `scen`, `cmp`, `cmpTo`, `dateRange` and `freq`.
 */
export const afterVariableChangeProjectionKeepsOfferedValues = (): MapUrlAfterChangeScenario => ({
	label: 'projection to projection: scenario, comparison, frequency and time period are kept',
	variableId: 'hottest_day',
	choices: {
		scenario: 'ssp585',
		scenarioCompare: true,
		scenarioCompareTo: 'ssp126',
		frequency: 'ann',
		dateRange: ['2050', '2080'],
	},
	change: { kind: 'selectVariable', variableId: 'coldest_day', section: 'map' },
	expected:
		'var=coldest_day&th=tn_min&scen=ssp585&cmp=1&cmpTo=ssp126' +
		'&dateRange=2050%2C2080&freq=ann&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * From one S2D variable to another: the forecast display, the forecast type,
 * the frequency and the picked time period are all kept. The time period
 * stays in the query, so it is still marked as picked.
 *
 * @returns Scenario expecting `dateRange`, `fcastType`, `fcastDisp` and `freq`.
 */
export const afterVariableChangeS2DToS2DKeepsEverything = (): MapUrlAfterChangeScenario => ({
	label: 'S2D to S2D: forecast display, forecast type, frequency and picked time period are kept',
	variableId: 's2d_precip_accum',
	choices: {
		forecastDisplay: ForecastDisplays.CLIMATOLOGY,
		forecastType: ForecastTypes.UNUSUAL,
		frequency: S2DFrequencyTypes.MONTHLY,
		dateRange: ['2026-12-01', '2026-12-31'],
		dateRangePicked: true,
	},
	change: { kind: 'selectVariable', variableId: 's2d_air_temp', section: 'map' },
	expected:
		'var=s2d_air_temp&dateRange=2026-12-01%2C2026-12-31' +
		'&fcastType=unusual&fcastDisp=climatology&freq=months&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * From an S2D variable to a variable that is not S2D: the forecast display,
 * the forecast type, the S2D frequency and the S2D time period all leave the
 * query. `maskLowSkill=0` stays, because a variable change does not touch
 * the low-skill mask, although the new variable has none.
 *
 * @returns Scenario expecting only `maskLowSkill=0` from the S2D selection.
 */
export const afterVariableChangeS2DToProjectionDropsS2DValues = (): MapUrlAfterChangeScenario => ({
	label: 'S2D to projection: the S2D values are dropped, maskLowSkill=0 is kept',
	variableId: 's2d_precip_accum',
	choices: {
		forecastDisplay: ForecastDisplays.CLIMATOLOGY,
		forecastType: ForecastTypes.UNUSUAL,
		frequency: S2DFrequencyTypes.MONTHLY,
		dateRange: ['2026-12-01', '2026-12-31'],
		dateRangePicked: true,
	},
	isLowSkillVisible: false,
	change: { kind: 'selectVariable', variableId: 'wet_days', section: 'map' },
	expected:
		'var=wet_days&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7&maskLowSkill=0',
});

/**
 * From a projection variable to an S2D variable: the scenario, the
 * frequency and the time period of the projection leave the query, and so
 * does a region that the S2D variable does not offer.
 *
 * @returns Scenario expecting no `scen`, `freq`, `dateRange` or `region`.
 */
export const afterVariableChangeProjectionToS2DDropsProjectionValues = (): MapUrlAfterChangeScenario => ({
	label: 'projection to S2D: scenario, frequency, time period and region are dropped',
	variableId: 'hottest_day',
	choices: {
		scenario: 'ssp585',
		frequency: 'ann',
		dateRange: ['2050', '2080'],
		interactiveRegion: InteractiveRegionOption.CENSUS,
	},
	change: { kind: 'selectVariable', variableId: 's2d_precip_accum', section: 'map' },
	expected:
		'var=s2d_precip_accum&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * From a projection variable with a picked version to an S2D variable: the
 * version stays in the query.
 *
 * This looks wrong: an S2D variable has no version control. It happens
 * because the S2D class inherits the list of versions of the precalculated
 * raster class, so the version counts as offered.
 *
 * @returns Scenario expecting `ver` on an S2D variable.
 */
export const afterVariableChangeProjectionToS2DKeepsVersion = (): MapUrlAfterChangeScenario => ({
	label: 'projection to S2D: a picked version is kept, although S2D has no version',
	variableId: 'hottest_day',
	choices: {
		version: 'cmip5',
	},
	change: { kind: 'selectVariable', variableId: 's2d_precip_accum', section: 'map' },
	expected:
		'var=s2d_precip_accum&ver=cmip5&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A variable change with the "Compare scenarios" box checked and no compared
 * scenario picked yet: the box is unchecked. The box and the compared
 * scenario are carried together or not at all.
 *
 * @returns Scenario expecting no `cmp`.
 */
export const afterVariableChangeLoneCompareIsDropped = (): MapUrlAfterChangeScenario => ({
	label: 'variable change: cmp=1 with no compared scenario is dropped',
	variableId: 'hottest_day',
	choices: {
		scenarioCompare: true,
	},
	change: { kind: 'selectVariable', variableId: 'coldest_day', section: 'map' },
	expected:
		'var=coldest_day&th=tn_min&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A variable change with values the new variable does not offer: the
 * version leaves the query.
 *
 * @returns Scenario expecting no `ver`.
 */
export const afterVariableChangeValuesNotOfferedAreDropped = (): MapUrlAfterChangeScenario => ({
	label: 'variable change: a version that the new variable does not offer is dropped',
	variableId: 'hottest_day',
	choices: {
		version: 'cmip6',
	},
	change: { kind: 'selectVariable', variableId: 'spei_12', section: 'map' },
	expected:
		'var=spei_12&th=spei_12m&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A variable change with a picked averaging type: it leaves the query. A
 * variable change carries no averaging type, whatever the new variable
 * offers.
 *
 * @returns Scenario expecting no `avg`.
 */
export const afterVariableChangeAveragingTypeIsDropped = (): MapUrlAfterChangeScenario => ({
	label: 'variable change: the averaging type is never carried',
	variableId: 'hottest_day',
	choices: {
		averagingType: AveragingType.ALL_YEARS,
	},
	change: { kind: 'selectVariable', variableId: 'coldest_day', section: 'download' },
	expected:
		'var=coldest_day&th=tn_min&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A variable change in the Map app with the frequency "all months", which
 * the variables offer in the Download app only: it leaves the query.
 *
 * @returns Scenario expecting no `freq`.
 */
export const afterVariableChangeDownloadOnlyFrequencyDroppedOnMap = (): MapUrlAfterChangeScenario => ({
	label: 'variable change on the Map: a frequency offered on Download only is dropped',
	variableId: 'hottest_day',
	choices: {
		frequency: 'allMonths',
	},
	change: { kind: 'selectVariable', variableId: 'coldest_day', section: 'map' },
	expected:
		'var=coldest_day&th=tn_min&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * The same variable change in the Download app: the frequency "all months"
 * is kept, because the variables offer it there.
 *
 * @returns Scenario expecting `freq=allMonths`.
 */
export const afterVariableChangeDownloadOnlyFrequencyKeptOnDownload = (): MapUrlAfterChangeScenario => ({
	label: 'variable change on Download: a frequency offered on Download only is kept',
	variableId: 'hottest_day',
	choices: {
		frequency: 'allMonths',
	},
	change: { kind: 'selectVariable', variableId: 'coldest_day', section: 'download' },
	expected:
		'var=coldest_day&th=tn_min&freq=allMonths&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A scenario pick on a variable whose version, from a link, the variable
 * does not offer: the version stays in the query. A change of one field
 * checks no other field.
 *
 * @returns Scenario expecting the unchecked `ver`, unchanged.
 */
export const afterScenarioPickUncheckedVersionIsKept = (): MapUrlAfterChangeScenario => ({
	label: 'scenario pick: a version that the variable does not offer is kept',
	variableId: 'hottest_day',
	choices: {
		version: 'no-such-version',
	},
	change: { kind: 'updateField', payload: { scenario: 'ssp585' } },
	expected:
		'var=hottest_day&th=tx_max&scen=ssp585&ver=no-such-version&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A scenario pick equal to the compared scenario: both stay in the query,
 * with the same value.
 *
 * This looks wrong: the map then compares a scenario with itself, and the
 * list of compared scenarios never offers the main one. A scenario pick does
 * not look at the compared scenario.
 *
 * @returns Scenario expecting `scen` and `cmpTo` with the same value.
 */
export const afterScenarioPickEqualToComparedScenarioBothAreKept = (): MapUrlAfterChangeScenario => ({
	label: 'scenario pick equal to the compared scenario: cmpTo is kept',
	variableId: 'hottest_day',
	choices: {
		scenario: 'ssp245',
		scenarioCompare: true,
		scenarioCompareTo: 'ssp585',
	},
	change: { kind: 'updateField', payload: { scenario: 'ssp585' } },
	expected:
		'var=hottest_day&th=tx_max&scen=ssp585&cmp=1&cmpTo=ssp585&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A scenario pick with the "Compare scenarios" box checked and no compared
 * scenario picked yet: the box stays checked. Only a variable change
 * unchecks a box with no compared scenario.
 *
 * @returns Scenario expecting `cmp=1` and no `cmpTo`.
 */
export const afterScenarioPickLoneCompareIsKept = (): MapUrlAfterChangeScenario => ({
	label: 'scenario pick: cmp=1 with no compared scenario is kept',
	variableId: 'hottest_day',
	choices: {
		scenarioCompare: true,
	},
	change: { kind: 'updateField', payload: { scenario: 'ssp585' } },
	expected:
		'var=hottest_day&th=tx_max&scen=ssp585&cmp=1&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A pick of another version that does not list the stored scenario: the
 * scenario leaves the query, and so does the scenario comparison. The map
 * then shows the default scenario of the picked version.
 *
 * @returns Scenario expecting `ver` and no `scen`, `cmp` or `cmpTo`.
 */
export const afterVersionPickScenarioNotListedIsCleared = (): MapUrlAfterChangeScenario => ({
	label: 'version pick: a scenario that the version does not list is cleared, with the comparison',
	variableId: 'hottest_day',
	choices: {
		scenario: 'ssp585',
		scenarioCompare: true,
		scenarioCompareTo: 'ssp126',
	},
	change: { kind: 'pickVersion', version: 'cmip5' },
	expected:
		'var=hottest_day&th=tx_max&ver=cmip5&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A pick of another version that lists the stored scenario: the scenario
 * stays in the query. Here the scenario came from a link with no version, so
 * the version shown before the pick did not list it.
 *
 * @returns Scenario expecting `scen` and `ver`.
 */
export const afterVersionPickScenarioListedIsKept = (): MapUrlAfterChangeScenario => ({
	label: 'version pick: a scenario that the version lists is kept',
	variableId: 'hottest_day',
	choices: {
		scenario: 'rcp45',
	},
	change: { kind: 'pickVersion', version: 'cmip5' },
	expected:
		'var=hottest_day&th=tx_max&scen=rcp45&ver=cmip5&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A pick of the version that is already stored: nothing changes. The
 * scenario comparison stays.
 *
 * @returns Scenario expecting the same query as before the pick.
 */
export const afterVersionRepickOfStoredVersionNothingChanges = (): MapUrlAfterChangeScenario => ({
	label: 'version re-pick of the stored version: nothing changes',
	variableId: 'hottest_day',
	choices: {
		version: 'cmip5',
		scenario: 'rcp85',
		scenarioCompare: true,
		scenarioCompareTo: 'rcp26',
	},
	change: { kind: 'pickVersion', version: 'cmip5' },
	expected:
		'var=hottest_day&th=tx_max&scen=rcp85&cmp=1&cmpTo=rcp26&ver=cmip5&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A pick of the version that the dropdown shows when none is stored, the
 * default one: the version enters the query, because the person named it.
 * The scenario and the scenario comparison stay.
 *
 * @returns Scenario expecting `ver` added, and `scen`, `cmp`, `cmpTo` kept.
 */
export const afterVersionRepickOfShownVersionIsStored = (): MapUrlAfterChangeScenario => ({
	label: 'version re-pick of the shown default version: it is stored, the comparison is kept',
	variableId: 'hottest_day',
	choices: {
		scenario: 'ssp585',
		scenarioCompare: true,
		scenarioCompareTo: 'ssp126',
	},
	change: { kind: 'pickVersion', version: 'cmip6' },
	expected:
		'var=hottest_day&th=tx_max&scen=ssp585&cmp=1&cmpTo=ssp126&ver=cmip6&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * Every scenario, in table order. Fed straight into `test.each`.
 *
 * @returns The variable change scenarios, the field change scenarios, then
 * the version pick scenarios.
 */
export const mapUrlAfterChangeScenarios = (): readonly MapUrlAfterChangeScenario[] => [
	afterVariableChangeProjectionKeepsOfferedValues(),
	afterVariableChangeS2DToS2DKeepsEverything(),
	afterVariableChangeS2DToProjectionDropsS2DValues(),
	afterVariableChangeProjectionToS2DDropsProjectionValues(),
	afterVariableChangeProjectionToS2DKeepsVersion(),
	afterVariableChangeLoneCompareIsDropped(),
	afterVariableChangeValuesNotOfferedAreDropped(),
	afterVariableChangeAveragingTypeIsDropped(),
	afterVariableChangeDownloadOnlyFrequencyDroppedOnMap(),
	afterVariableChangeDownloadOnlyFrequencyKeptOnDownload(),
	afterScenarioPickUncheckedVersionIsKept(),
	afterScenarioPickEqualToComparedScenarioBothAreKept(),
	afterScenarioPickLoneCompareIsKept(),
	afterVersionPickScenarioNotListedIsCleared(),
	afterVersionPickScenarioListedIsKept(),
	afterVersionRepickOfStoredVersionNothingChanges(),
	afterVersionRepickOfShownVersionIsStored(),
];

/**
 * Find the configuration of a variable by its id.
 *
 * @throws When no variable configuration has that id.
 */
const findVariableConfig = (
	variableId: string,
): ClimateVariableConfigInterface => {
	const config = ClimateVariables.find((item) => item.id === variableId);
	if (!config) {
		throw new Error(`No variable configuration has the id: ${variableId}`);
	}
	return config;
};

/**
 * Give the selection after a version pick in the Versions dropdown of the
 * Map.
 *
 * It repeats, in the same order, what the dropdown
 * (`@/components/sidebar-menu-items/versions-dropdown`) and the provider
 * (`@/context/climate-variable-provider`) do, with the same functions for
 * the two decisions:
 *
 * 1. `setVersion` stores what `buildPayloadForVersionPick` gives, when it
 *    gives something.
 * 2. Unless the picked version is the one already shown (`isVersionShown`),
 *    the dropdown unchecks the scenario comparison, then clears the compared
 *    scenario.
 *
 * All three steps of one pick read the selection as it was before the pick.
 *
 * @param before - The selection before the pick.
 * @param version - The picked version.
 */
const dataAfterVersionPick = (
	before: ClimateVariableConfigInterface,
	version: string,
): ClimateVariableConfigInterface | null => {
	const climateVariable = createClimateVariable(before);
	const isShownVersion = isVersionShown(climateVariable, version);

	let state: ReturnType<typeof climateVariableReducer> = {
		data: before,
		searchQuery: '',
	};

	const payload = buildPayloadForVersionPick(before, climateVariable, version);
	if (payload) {
		state = climateVariableReducer(state, updateClimateVariable(payload));
	}

	if (!isShownVersion) {
		state = climateVariableReducer(state, updateClimateVariable({ scenarioCompare: false }));
		state = climateVariableReducer(state, updateClimateVariable({ scenarioCompareTo: null }));
	}

	return state.data;
};

/**
 * Apply the change of a scenario to its selection, then write the query, the
 * way the app does: the selection before is the configuration of the
 * variable plus the choices, the change gives the selection after, and the
 * writer serializes it.
 *
 * @param scenario - The scenario to run.
 * @returns The query the Map writes after the change, with no leading `?`.
 */
export const mapUrlAfterChange = (
	scenario: MapUrlAfterChangeScenario,
): string => {
	const { change } = scenario;

	const before: ClimateVariableConfigInterface = {
		...findVariableConfig(scenario.variableId),
		...scenario.choices,
	};

	let after: ClimateVariableConfigInterface | null;
	if (change.kind === 'selectVariable') {
		after = buildConfigForSelectedClimateVariable(
			{ id: change.variableId, postId: 1, title: change.variableId },
			undefined,
			createClimateVariable(before),
			before,
			change.section,
		);
	} else if (change.kind === 'updateField') {
		after = climateVariableReducer(
			{ data: before, searchQuery: '' },
			updateClimateVariable(change.payload),
		).data;
	} else {
		after = dataAfterVersionPick(before, change.version);
	}

	if (!after) {
		throw new Error('The change left no climate variable');
	}

	return buildMapUrlParams({
		climateVariable: after,
		dataset: AFTER_CHANGE_FIXTURE_DATASET,
		opacity: { mapData: 1, labels: 1 },
		opacityPicked: { mapData: false, labels: false },
		mapCoordinates: AFTER_CHANGE_FIXTURE_COORDINATES,
		isLowSkillVisible: scenario.isLowSkillVisible ?? true,
	}).toString();
};
