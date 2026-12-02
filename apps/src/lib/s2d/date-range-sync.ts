import {
	findPeriodIndexForDateRange,
	formatPeriodRange,
} from './calculate-periods';
import type { PeriodRange } from './types';

export interface S2DDateRangeMatch {
	/**
	 * The index of the period that starts on the first date of the range.
	 * `null` when no period does, or when the range or the periods are
	 * missing.
	 */
	matchingDatePeriodIndex: number | null;
	/**
	 * The index of the period that the control shows as selected: the
	 * matching one, or the first period when none matches.
	 */
	selectedPeriod: number;
	/**
	 * `true` when a period matches, and the range is not exactly the start
	 * and the end of that period.
	 */
	isMatchedEndDifferent: boolean;
}

/**
 * Pure: it reads only its arguments and changes nothing. `TimePeriodsControlS2D`
 * (`@/components/sidebar-menu-items/time-periods-control-s2d`) calls it on
 * each render, to place its slider and to decide, with
 * {@link getS2DDateRangeCorrection}, whether the stored range needs a
 * correction.
 *
 * @param periods - The periods the control offers, or `null` while the
 *   release date of the forecast is not loaded.
 */
export const matchS2DDateRangeToPeriods = (
	dateRange: string[] | null | undefined,
	periods: PeriodRange[] | null,
): S2DDateRangeMatch => {
	let matchingDatePeriodIndex: number | null = null;
	let selectedPeriod = 0;

	if (dateRange && periods) {
		matchingDatePeriodIndex = findPeriodIndexForDateRange(
			dateRange as [string, string],
			periods
		);
		selectedPeriod = matchingDatePeriodIndex ?? 0;
	}

	// findPeriodIndexForDateRange matches the start date only, so a range kept
	// from a longer frequency can match a period and still name another end.
	let isMatchedEndDifferent = false;
	if (periods && matchingDatePeriodIndex !== null) {
		const [periodStart, periodEnd] = formatPeriodRange(periods[matchingDatePeriodIndex]);
		isMatchedEndDifferent = dateRange?.[0] !== periodStart || dateRange?.[1] !== periodEnd;
	}

	return {
		matchingDatePeriodIndex,
		selectedPeriod,
		isMatchedEndDifferent,
	};
};

export interface S2DDateRangeCorrection {
	dateRange: [string, string];
	/**
	 * `false` when the range must stop counting as picked by the person.
	 * Absent when that mark must stay as it is.
	 */
	picked?: false;
}

/**
 * Decide whether the stored date range of an S2D variable must be replaced,
 * so that it is always one of the periods that the control offers.
 *
 * Pure: it reads only its arguments and changes nothing. An effect of
 * `TimePeriodsControlS2D` calls it and stores what it returns.
 *
 * @param match - What {@link matchS2DDateRangeToPeriods} gives for the
 *   stored range and the same periods.
 */
export const getS2DDateRangeCorrection = (
	periods: PeriodRange[] | null,
	{
		matchingDatePeriodIndex,
		selectedPeriod,
		isMatchedEndDifferent,
	}: S2DDateRangeMatch,
): S2DDateRangeCorrection | null => {
	if (!periods) {
		return null;
	}

	const period = periods[selectedPeriod];

	if (matchingDatePeriodIndex !== selectedPeriod) {
		return {
			dateRange: formatPeriodRange(period),
			picked: false,
		};
	} else if (isMatchedEndDifferent) {
		return {
			dateRange: formatPeriodRange(period),
		};
	}

	return null;
};
