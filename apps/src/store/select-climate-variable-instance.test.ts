import { describe, expect, test } from 'vitest';

import type { RootState } from '@/app/store';
import S2DClimateVariable from '@/lib/s2d-climate-variable';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import { selectClimateVariableInstance } from './select-climate-variable-instance';

/**
 * Build the minimal `RootState` the selector reads. Only
 * `climateVariable.data` is populated; the object is cast once because a full
 * store would test the reducers, not the selector.
 */
const makeRootState = (
	data: ClimateVariableConfigInterface | null,
): RootState => ({
	climateVariable: {
		data,
	},
} as unknown as RootState);

describe('selectClimateVariableInstance', () => {
	test('returns null when no variable is set', () => {
		expect(selectClimateVariableInstance(makeRootState(null))).toBeNull();
	});

	test('returns an instance of the class that the configuration names', () => {
		const data: ClimateVariableConfigInterface = {
			id: 's2d_precip_accum',
			class: 'S2DClimateVariable',
		};

		const instance = selectClimateVariableInstance(makeRootState(data));

		expect(instance).toBeInstanceOf(S2DClimateVariable);
		expect(instance?.getId()).toBe('s2d_precip_accum');
	});

	test('returns the same instance while the configuration object is the same', () => {
		const data: ClimateVariableConfigInterface = {
			id: 's2d_precip_accum',
			class: 'S2DClimateVariable',
		};

		const first = selectClimateVariableInstance(makeRootState(data));
		const second = selectClimateVariableInstance(makeRootState(data));
		const other = selectClimateVariableInstance(makeRootState({ ...data }));

		expect(second).toBe(first);
		expect(other).not.toBe(first);
	});
});
