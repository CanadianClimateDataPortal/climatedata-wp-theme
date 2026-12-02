import { describe, expect, test } from 'vitest';

import { ClimateVariables } from '@/config/climate-variables.config';
import { createClimateVariable } from '@/lib/create-climate-variable';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import { buildConfigForSelectedClimateVariable } from './build-config-for-selected-climate-variable';

/**
 * Select the variable `nextId` on the Map, starting from the variable
 * `previousId` with the given choices, the way the app does: the instance of
 * the current variable is built from its stored configuration.
 */
const selectFrom = (
	previousId: string,
	choices: Partial<ClimateVariableConfigInterface>,
	nextId: string,
): ClimateVariableConfigInterface => {
	const previousConfig = ClimateVariables.find((config) => config.id === previousId);
	if (!previousConfig) {
		throw new Error(`No variable configuration has the id: ${previousId}`);
	}
	const previousData: ClimateVariableConfigInterface = {
		...previousConfig,
		...choices,
	};

	return buildConfigForSelectedClimateVariable(
		{ id: nextId, postId: 12, title: nextId },
		undefined,
		createClimateVariable(previousData),
		previousData,
		'map',
	);
};

describe('buildConfigForSelectedClimateVariable', () => {
	test('returns the configuration of the selected variable when no variable was set', () => {
		const config = buildConfigForSelectedClimateVariable(
			{ id: 'hottest_day', postId: 12, title: 'Hottest Day' },
			undefined,
			null,
			null,
			'map',
		);

		expect(config.id).toBe('hottest_day');
		expect(config.class).toBe('RasterPrecalculatedClimateVariable');
		expect(config.postId).toBe(12);
		expect(config.title).toBe('Hottest Day');
	});

	test('throws when no variable configuration has the id', () => {
		expect(() => buildConfigForSelectedClimateVariable(
			{ id: 'no-such-variable', postId: 12, title: 'No such variable' },
			undefined,
			null,
			null,
			'map',
		)).toThrow('No matching variable found for id: no-such-variable');
	});

	/**
	 * The two tests below look at the returned configuration, not at the URL.
	 * The URL leaves out the time period of an S2D variable until the person
	 * picks one, so it cannot show whether a time period was carried to an
	 * S2D variable.
	 */
	test('from a projection to an S2D variable, the frequency and the time period are not carried', () => {
		// The S2D class inherits a frequency list that has `ann` and a time
		// period range that fits `2050` to `2080`, so only the check on the
		// kind of variable keeps these two values out.
		const config = selectFrom(
			'hottest_day',
			{
				frequency: 'ann',
				dateRange: ['2050', '2080'],
			},
			's2d_precip_accum',
		);

		expect(config.frequency).toBeUndefined();
		expect(config.dateRange).toBeUndefined();
	});

	test('from an S2D to a projection variable, the frequency and the time period are not carried', () => {
		// A projection offers `months` in its frequency list, and `2050` to
		// `2080` is a time period it could have produced, so only the check
		// on the kind of variable keeps these two values out.
		const config = selectFrom(
			's2d_precip_accum',
			{
				frequency: 'months',
				dateRange: ['2050', '2080'],
			},
			'hottest_day',
		);

		expect(config.frequency).toBeUndefined();
		expect(config.dateRange).toBeUndefined();
	});
});
