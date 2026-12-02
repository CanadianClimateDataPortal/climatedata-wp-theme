/**
 * @file S2D Time Period Correction — Shared Scenario Fixtures
 *
 * Named scenario factories for what the S2D time period control does to a
 * stored date range that is not one of its periods. Each factory builds one
 * `S2DDateRangeSyncScenario`: the S2D selection the control finds, the
 * release date of the forecast, and the exact query the Map writes once the
 * control has made its correction.
 *
 * They pin what the code does today, so that a change of behaviour shows up
 * as an edit to one named scenario.
 *
 * The control finds such a range after the person changes the frequency,
 * after a variable change, or when a link gives one.
 *
 * @see {@link ./date-range-sync.ts} — the two decisions under test
 * @see {@link ../url-params/build-map-url-params.ts} — the writer
 */

import { ClimateVariables } from '@/config/climate-variables.config';
import { createClimateVariable } from '@/lib/create-climate-variable';
import { buildMapUrlParams } from '@/lib/url-params/build-map-url-params';
import { utc } from '@/lib/utils';
import climateVariableReducer, {
	updateClimateVariable,
} from '@/store/climate-variable-slice';
import {
	type ClimateVariableConfigInterface,
	type S2DFrequencyType,
	S2DFrequencyTypes,
} from '@/types/climate-variable-interface';
import type { TaxonomyData } from '@/types/types';
import { getPeriods } from './calculate-periods';
import {
	getS2DDateRangeCorrection,
	matchS2DDateRangeToPeriods,
} from './date-range-sync';

/**
 * One named correction, from the S2D selection the control finds to the
 * query written after it.
 *
 * `choices` are the values stored on top of the configuration of the S2D
 * variable. `releaseDate` is the release date of the forecast, as
 * 'YYYY-MM-DD', or `null` while it is not loaded. `expected` is the exact
 * query (no leading `?`) the Map writes after the correction.
 */
export interface S2DDateRangeSyncScenario {
	readonly label: string;
	readonly choices: Partial<ClimateVariableConfigInterface>;
	readonly releaseDate: string | null;
	readonly expected: string;
}

/**
 * With this release date, the monthly periods are October, November and
 * December 2025, and the seasonal periods are the three-month windows that
 * start on each month from October 2025.
 */
const SYNC_FIXTURE_RELEASE_DATE = '2025-10-15';

const SYNC_FIXTURE_VARIABLE_ID = 's2d_precip_accum';

const SYNC_FIXTURE_DATASET: TaxonomyData = {
	term_id: 30,
	title: { en: 'Fixture dataset' },
};

const SYNC_FIXTURE_COORDINATES = { lat: 45.5, lng: -73.6, zoom: 7 };

/**
 * A stored range that is exactly one of the periods: nothing changes, and
 * the picked range stays in the query.
 *
 * @returns Scenario expecting the same `dateRange`.
 */
export const s2dDateRangeOfAPeriodIsKept = (): S2DDateRangeSyncScenario => ({
	label: 'a range that is one of the periods is kept',
	choices: {
		frequency: S2DFrequencyTypes.MONTHLY,
		dateRange: ['2025-11-01', '2025-11-30'],
		dateRangePicked: true,
	},
	releaseDate: SYNC_FIXTURE_RELEASE_DATE,
	expected:
		'var=s2d_precip_accum&dateRange=2025-11-01%2C2025-11-30&freq=months&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * The person picked the month of December, then changed the frequency to
 * seasonal: a seasonal period starts on the same day, so the range keeps its
 * start, takes the end of that season, and still counts as picked.
 *
 * @returns Scenario expecting `dateRange` from December to February.
 */
export const s2dDateRangeWithMatchingStartTakesThePeriodEnd = (): S2DDateRangeSyncScenario => ({
	label: 'a range whose start matches a period takes the end of that period, and stays picked',
	choices: {
		frequency: S2DFrequencyTypes.SEASONAL,
		dateRange: ['2025-12-01', '2025-12-31'],
		dateRangePicked: true,
	},
	releaseDate: SYNC_FIXTURE_RELEASE_DATE,
	expected:
		'var=s2d_precip_accum&dateRange=2025-12-01%2C2026-02-28&freq=seasons&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * The person picked a season that starts in June 2026, then changed the
 * frequency to monthly: no monthly period starts then, so the range becomes
 * the first month and stops counting as picked. The range leaves the query.
 *
 * @returns Scenario expecting no `dateRange`.
 */
export const s2dDateRangeWithNoMatchingPeriodSnapsAndIsUnpicked = (): S2DDateRangeSyncScenario => ({
	label: 'a range that matches no period snaps to the first period, and is no longer picked',
	choices: {
		frequency: S2DFrequencyTypes.MONTHLY,
		dateRange: ['2026-06-01', '2026-08-31'],
		dateRangePicked: true,
	},
	releaseDate: SYNC_FIXTURE_RELEASE_DATE,
	expected:
		'var=s2d_precip_accum&freq=months&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * A link gives an S2D variable a range that is not an S2D period: it is
 * replaced by the first period and stops counting as picked, so the range
 * leaves the query. So the Map does replace this value of a link, once the
 * release date has loaded after the page opens.
 *
 * @returns Scenario expecting no `dateRange`.
 */
export const s2dDateRangeOfALinkThatIsNoPeriodIsReplaced = (): S2DDateRangeSyncScenario => ({
	label: 'a range from a link that is no S2D period is replaced, and is no longer picked',
	choices: {
		dateRange: ['2050', '2080'],
		dateRangePicked: true,
	},
	releaseDate: SYNC_FIXTURE_RELEASE_DATE,
	expected:
		'var=s2d_precip_accum&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * While the release date of the forecast is not loaded, the control knows no
 * period and corrects nothing: a range that is no S2D period stays in the
 * query.
 *
 * @returns Scenario expecting the same `dateRange`.
 */
export const s2dDateRangeIsNotCorrectedBeforeTheReleaseDateLoads = (): S2DDateRangeSyncScenario => ({
	label: 'no correction while the release date is not loaded',
	choices: {
		dateRange: ['2050', '2080'],
		dateRangePicked: true,
	},
	releaseDate: null,
	expected:
		'var=s2d_precip_accum&dateRange=2050%2C2080&dataset=30' +
		'&lat=45.50000&lng=-73.60000&zoom=7',
});

/**
 * Every scenario, in table order. Fed straight into `test.each`.
 *
 * @returns The kept, end-corrected, snapped, link and not-loaded scenarios.
 */
export const s2dDateRangeSyncScenarios = (): readonly S2DDateRangeSyncScenario[] => [
	s2dDateRangeOfAPeriodIsKept(),
	s2dDateRangeWithMatchingStartTakesThePeriodEnd(),
	s2dDateRangeWithNoMatchingPeriodSnapsAndIsUnpicked(),
	s2dDateRangeOfALinkThatIsNoPeriodIsReplaced(),
	s2dDateRangeIsNotCorrectedBeforeTheReleaseDateLoads(),
];

/**
 * Give the selection after the S2D time period control has made its
 * correction, when it makes one.
 *
 * It repeats what `TimePeriodsControlS2D`
 * (`@/components/sidebar-menu-items/time-periods-control-s2d`) does on a
 * render, with the same functions for the two decisions: it reads the range
 * and the frequency through the climate variable, computes the periods from
 * the release date, and stores the correction the way `setDateRange` of the
 * provider does, with the picked mark only when the correction gives one.
 *
 * @param scenario - The scenario to run.
 * @returns The stored configuration after the correction.
 */
export const s2dDataAfterDateRangeSync = (
	scenario: S2DDateRangeSyncScenario,
): ClimateVariableConfigInterface => {
	const config = ClimateVariables.find((item) => item.id === SYNC_FIXTURE_VARIABLE_ID);
	if (!config) {
		throw new Error(`No variable configuration has the id: ${SYNC_FIXTURE_VARIABLE_ID}`);
	}
	const before: ClimateVariableConfigInterface = {
		...config,
		...scenario.choices,
	};

	const climateVariable = createClimateVariable(before);
	const dateRange = climateVariable.getDateRange();
	const frequencyType = climateVariable.getFrequency() as null | S2DFrequencyType;
	const releaseDate = scenario.releaseDate ? utc(scenario.releaseDate) : null;
	const periods =
		releaseDate && frequencyType
			? getPeriods(releaseDate, frequencyType)
			: null;

	const correction = getS2DDateRangeCorrection(
		periods,
		matchS2DDateRangeToPeriods(dateRange, periods),
	);
	if (!correction) {
		return before;
	}

	const after = climateVariableReducer(
		{ data: before, searchQuery: '' },
		updateClimateVariable({
			dateRange: correction.dateRange,
			...(correction.picked !== undefined && { dateRangePicked: correction.picked }),
		}),
	).data;
	if (!after) {
		throw new Error('The correction left no climate variable');
	}

	return after;
};

/**
 * Run a scenario, then write the query from the stored configuration.
 *
 * @param scenario - The scenario to run.
 * @returns The query the Map writes after the correction, with no leading `?`.
 */
export const mapUrlAfterS2DDateRangeSync = (
	scenario: S2DDateRangeSyncScenario,
): string => {
	return buildMapUrlParams({
		climateVariable: s2dDataAfterDateRangeSync(scenario),
		dataset: SYNC_FIXTURE_DATASET,
		opacity: { mapData: 1, labels: 1 },
		opacityPicked: { mapData: false, labels: false },
		mapCoordinates: SYNC_FIXTURE_COORDINATES,
		isLowSkillVisible: true,
	}).toString();
};
