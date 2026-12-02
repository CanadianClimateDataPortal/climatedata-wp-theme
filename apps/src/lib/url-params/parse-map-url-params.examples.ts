/**
 * @file Map URL Read Then Write — Shared Scenario Fixtures
 *
 * Named scenario factories for the round trip of a Map link: the query a
 * person opens, and the query the app writes back once it has read it. Each
 * factory builds one `MapUrlReadThenWriteScenario`.
 *
 * They pin what a link keeps and what it loses today, so that a change to the
 * reader (`parse-map-url-params.ts`) or to the writer
 * (`build-map-url-params.ts`) that alters a shared link shows up as an edit
 * to one named scenario.
 *
 * The scenarios read the real variable configurations, because the writer
 * looks up the defaults of a variable by its id.
 *
 * @see {@link ./parse-map-url-params.ts} — the reader under test
 * @see {@link ./build-map-url-params.ts} — the writer under test
 */

import { ClimateVariables } from '@/config/climate-variables.config';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import type { TaxonomyData } from '@/types/types';
import {
	buildMapUrlParams,
	type MapUrlParamsInput,
} from './build-map-url-params';
import { URL_PARAMS } from './param-names';
import { parseMapOnlyFromMapUrlParams } from './parse-map-only-url-params';
import {
	parseClimateVariableFromMapUrlParams,
} from './parse-map-url-params';

/**
 * One named round trip of a Map link.
 *
 * `search` is the query of the link that the person opens, and `expected` is
 * the exact query the app writes back. Neither has a leading `?`.
 *
 * `mapState` replaces values that the round trip does not read from the
 * query. Without it, the opacities are the initial ones and not picked.
 */
export interface MapUrlReadThenWriteScenario {
	readonly label: string;
	readonly search: string;
	readonly mapState?: Pick<MapUrlParamsInput, 'opacity' | 'opacityPicked'>;
	readonly expected: string;
}

/**
 * The dataset and the coordinates do not come from the reader under test: the
 * app gets the dataset from a request to WordPress, and another reader
 * (`parse-map-only-url-params.ts`) reads the coordinates. Every scenario uses
 * these fixed values, and its `expected` query ends with them.
 */
const READ_THEN_WRITE_FIXTURE_DATASET: TaxonomyData = {
	term_id: 30,
	title: { en: 'Fixture dataset' },
};

const READ_THEN_WRITE_FIXTURE_COORDINATES = { lat: 45.5, lng: -73.6, zoom: 7 };

/**
 * An S2D link on the forecast display, with the low-skill mask hidden: both
 * stay in the query.
 *
 * `fcastDisp=forecast` is the value an S2D map shows with no parameter. It
 * stays because the link names it, and a named value counts as chosen.
 *
 * @returns Scenario expecting `fcastDisp=forecast` and `maskLowSkill=0`.
 */
export const mapReadThenWriteS2DForecastLowSkillHidden = (): MapUrlReadThenWriteScenario => ({
	label: 'S2D forecast display with the low-skill mask hidden: both are kept',
	search: 'var=s2d_precip_accum&fcastDisp=forecast&maskLowSkill=0',
	expected:
		'var=s2d_precip_accum&fcastDisp=forecast&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7&maskLowSkill=0',
});

/**
 * An S2D link on the climatology display, with the low-skill mask hidden:
 * both stay in the query.
 *
 * The climatology display shows no low-skill mask and disables its checkbox,
 * but the query keeps `maskLowSkill=0`, so the mask stays hidden when the
 * person goes back to the forecast display.
 *
 * @returns Scenario expecting `fcastDisp=climatology` and `maskLowSkill=0`.
 */
export const mapReadThenWriteS2DClimatologyLowSkillHidden = (): MapUrlReadThenWriteScenario => ({
	label: 'S2D climatology display with the low-skill mask hidden: both are kept',
	search: 'var=s2d_precip_accum&fcastDisp=climatology&maskLowSkill=0',
	expected:
		'var=s2d_precip_accum&fcastDisp=climatology&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7&maskLowSkill=0',
});

/**
 * A link that names the low-skill mask as shown: the parameter leaves the
 * query, because the writer adds `maskLowSkill` only to hide the mask.
 *
 * @returns Scenario expecting no `maskLowSkill`.
 */
export const mapReadThenWriteLowSkillShownIsDropped = (): MapUrlReadThenWriteScenario => ({
	label: 'maskLowSkill=1 is dropped',
	search: 'var=s2d_precip_accum&maskLowSkill=1',
	expected:
		'var=s2d_precip_accum&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A link to a variable that is not S2D, with the low-skill mask hidden: the
 * parameter stays in the query, although such a variable has no low-skill
 * mask. Neither the reader nor the writer looks at the kind of variable for
 * this parameter.
 *
 * @returns Scenario expecting `maskLowSkill=0` on a variable that is not S2D.
 */
export const mapReadThenWriteLowSkillHiddenKeptOnNonS2D = (): MapUrlReadThenWriteScenario => ({
	label: 'maskLowSkill=0 is kept on a variable that is not S2D',
	search: 'var=hottest_day&maskLowSkill=0',
	expected:
		'var=hottest_day&th=tx_max&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7&maskLowSkill=0',
});

/**
 * A link that names the forecast display an S2D map shows with no parameter:
 * the parameter stays in the query. The writer leaves a value out only when
 * it equals the one written in the configuration of the variable, and no
 * variable configuration sets a forecast display.
 *
 * @returns Scenario expecting `fcastDisp=forecast`.
 */
export const mapReadThenWriteExplicitDefaultForecastDisplayKept = (): MapUrlReadThenWriteScenario => ({
	label: 'an explicit fcastDisp=forecast is kept',
	search: 'var=s2d_precip_accum&fcastDisp=forecast',
	expected:
		'var=s2d_precip_accum&fcastDisp=forecast&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A link whose values the variable does not offer: every one of them stays in
 * the query. The reader stores `scen`, `ver`, `region`, `dataVal`, `clr`,
 * `clrType` and `avg` with no check against the variable. It checks
 * `fcastType` and `fcastDisp` only against their own lists of values, so a
 * variable that is not S2D keeps them too.
 *
 * @returns Scenario expecting each unchecked value, unchanged.
 */
export const mapReadThenWriteUncheckedValuesKept = (): MapUrlReadThenWriteScenario => ({
	label: 'values that the variable does not offer are kept unchecked',
	search:
		'var=hottest_day&scen=no-such-scenario&ver=no-such-version' +
		'&region=no-such-region&dataVal=no-such-data-value' +
		'&clr=no-such-scheme&clrType=no-such-type&avg=no-such-averaging' +
		'&fcastType=unusual&fcastDisp=climatology',
	expected:
		'var=hottest_day&th=tx_max&scen=no-such-scenario' +
		'&fcastType=unusual&fcastDisp=climatology' +
		'&region=no-such-region&dataVal=no-such-data-value' +
		'&clr=no-such-scheme&clrType=no-such-type&avg=no-such-averaging' +
		'&ver=no-such-version&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A link with every parameter the writer can add, given in the reverse of the
 * order the writer uses: the query comes back in the order of the writer.
 *
 * Both opacities are picked here, so that their two parameters take their
 * place in the order.
 *
 * @returns Scenario expecting all the parameters, in the order of the writer.
 */
export const mapReadThenWriteFullWriteOrder = (): MapUrlReadThenWriteScenario => ({
	label: 'every parameter comes back in the order of the writer',
	search:
		'maskLowSkill=0&freq=ann&ver=cmip6&avg=allYears&clrType=discrete' +
		'&clr=temperature&dataVal=delta&region=census' +
		'&fcastDisp=climatology&fcastType=unusual&dateRange=2041,2070' +
		'&cmpTo=ssp585&cmp=1&scen=ssp245&th=tx_max&var=hottest_day',
	mapState: {
		opacity: { mapData: 0.5, labels: 0.8 },
		opacityPicked: { mapData: true, labels: true },
	},
	expected:
		'var=hottest_day&th=tx_max&scen=ssp245&cmp=1&cmpTo=ssp585' +
		'&dateRange=2041%2C2070&fcastType=unusual&fcastDisp=climatology' +
		'&region=census&dataVal=delta&clr=temperature&clrType=discrete' +
		'&avg=allYears&ver=cmip6&freq=ann&dataset=30' +
		'&dataOpacity=50&labelOpacity=80' +
		'&lat=45.50000&lng=-73.60000&zoom=7&maskLowSkill=0',
});

/**
 * Every read-then-write scenario, in table order. Fed straight into
 * `test.each`.
 *
 * @returns The low-skill mask, forecast display, unchecked values and write
 * order scenarios.
 */
export const mapUrlReadThenWriteScenarios = (): readonly MapUrlReadThenWriteScenario[] => [
	mapReadThenWriteS2DForecastLowSkillHidden(),
	mapReadThenWriteS2DClimatologyLowSkillHidden(),
	mapReadThenWriteLowSkillShownIsDropped(),
	mapReadThenWriteLowSkillHiddenKeptOnNonS2D(),
	mapReadThenWriteExplicitDefaultForecastDisplayKept(),
	mapReadThenWriteUncheckedValuesKept(),
	mapReadThenWriteFullWriteOrder(),
];

/**
 * Read the query of a scenario, then write it back, the way the Map url-sync
 * hook does when a person opens a link: the reader gives the state, and the
 * writer serializes that state.
 *
 * @param scenario - The scenario whose `search` is read.
 * @returns The query the app writes back, with no leading `?`.
 * @throws When no variable configuration has the id that `var` names.
 */
export const readThenWriteMapUrl = (
	scenario: MapUrlReadThenWriteScenario,
): string => {
	const params = new URLSearchParams(scenario.search);

	const variableId = params.get(URL_PARAMS.VARIABLE_ID);
	const matchedVariable: ClimateVariableConfigInterface | undefined =
		ClimateVariables.find((config) => config.id === variableId);
	if (!matchedVariable) {
		throw new Error(`No variable configuration has the id: ${variableId}`);
	}

	const { climateVariableConfig } = parseClimateVariableFromMapUrlParams(
		params,
		matchedVariable,
		[],
		'map',
	);

	return buildMapUrlParams({
		climateVariable: climateVariableConfig,
		dataset: READ_THEN_WRITE_FIXTURE_DATASET,
		opacity: scenario.mapState?.opacity ?? { mapData: 1, labels: 1 },
		opacityPicked: scenario.mapState?.opacityPicked ?? { mapData: false, labels: false },
		mapCoordinates: READ_THEN_WRITE_FIXTURE_COORDINATES,
		// The map shows the low-skill mask until a query hides it.
		isLowSkillVisible: parseMapOnlyFromMapUrlParams(params).isLowSkillVisible ?? true,
	}).toString();
};
