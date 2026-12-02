import { describe, expect, test } from 'vitest';

import {
	mapUrlAfterS2DDateRangeSync,
	s2dDataAfterDateRangeSync,
	s2dDateRangeOfALinkThatIsNoPeriodIsReplaced,
	s2dDateRangeSyncScenarios,
	s2dDateRangeWithNoMatchingPeriodSnapsAndIsUnpicked,
} from './date-range-sync.examples';

/**
 * Regression tests for the correction that the S2D time period control makes
 * to a stored date range that is not one of its periods.
 */
describe('S2D time period correction', () => {
	test.each(s2dDateRangeSyncScenarios())(
		'the query is as pinned for: $label',
		(scenario) => {
			expect(mapUrlAfterS2DDateRangeSync(scenario)).toBe(scenario.expected);
		},
	);

	/**
	 * The query leaves out an S2D range that is not picked, so the two tests
	 * below look at the stored configuration to see the range a snap stores.
	 */
	test('a snap stores the first period and marks it as not picked', () => {
		const data = s2dDataAfterDateRangeSync(
			s2dDateRangeWithNoMatchingPeriodSnapsAndIsUnpicked(),
		);

		expect(data.dateRange).toEqual(['2025-10-01', '2025-10-31']);
		expect(data.dateRangePicked).toBe(false);
	});

	test('a range from a link that is no period is replaced by the first seasonal period', () => {
		const data = s2dDataAfterDateRangeSync(
			s2dDateRangeOfALinkThatIsNoPeriodIsReplaced(),
		);

		expect(data.dateRange).toEqual(['2025-10-01', '2025-12-31']);
		expect(data.dateRangePicked).toBe(false);
	});
});
