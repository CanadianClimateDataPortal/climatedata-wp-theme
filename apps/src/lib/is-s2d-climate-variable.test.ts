import { describe, expect, test } from 'vitest';

import { ClimateVariables } from '@/config/climate-variables.config';
import { createClimateVariable } from '@/lib/create-climate-variable';
import S2DClimateVariable from '@/lib/s2d-climate-variable';
import {
	isS2DClimateVariable,
	isS2DClimateVariableConfig,
} from './is-s2d-climate-variable';

describe('isS2DClimateVariable and isS2DClimateVariableConfig', () => {
	/**
	 * The named checks read the `class` name of the configuration. The app
	 * builds each instance with `createClimateVariable`, so for every
	 * configured variable both forms must give the answer of
	 * `instanceof S2DClimateVariable`.
	 */
	test.each(ClimateVariables.map((config) => [config.id, config] as const))(
		'both forms agree with the class of the instance for: %s',
		(_id, config) => {
			const climateVariable = createClimateVariable(config);
			const expected = climateVariable instanceof S2DClimateVariable;

			expect(isS2DClimateVariableConfig(config)).toBe(expected);
			expect(isS2DClimateVariable(climateVariable)).toBe(expected);
		},
	);

	test('the configured variables include S2D ones and others', () => {
		const answers = ClimateVariables.map(isS2DClimateVariableConfig);

		expect(answers).toContain(true);
		expect(answers).toContain(false);
	});

	test('the instance form is false when no variable is set', () => {
		expect(isS2DClimateVariable(null)).toBe(false);
		expect(isS2DClimateVariable(undefined)).toBe(false);
	});
});
