import { describe, expect, test } from 'vitest';

import { buildConfigForSelectedClimateVariable } from './build-config-for-selected-climate-variable';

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
});
