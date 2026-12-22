import { describe, expect, test } from 'vitest';

import reducer, { userPickedField } from './what-is-currently-selected-by-user';
import { setClimateVariable } from '@/store/climate-variable-slice';

import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';

/**
 * A climate variable configuration as the provider dispatches it on a
 * switch: only `version` matters to the slice, so the rest is the minimum
 * the type asks for.
 */
const config = (
	version?: string,
): ClimateVariableConfigInterface => ({
	id: 'some_variable',
	class: 'RasterPrecalculatedClimateVariable',
	...(version === undefined ? {} : { version }),
});

/**
 * The slice's initial state reads `?ver=` from the page URL. The test page
 * has none, so this starts with no pick.
 */
const initialState = () => reducer(undefined, { type: 'test/init' });

const pickedVersion = (version: string) =>
	reducer(
		initialState(),
		userPickedField({
			field: 'ver',
			value: version,
		}),
	);

describe('whatIsCurrentlySelectedByUser on setClimateVariable', () => {
	test('a pick the new variable keeps in effect stays', () => {
		const state = reducer(pickedVersion('cmip5'), setClimateVariable(config('cmip5')));
		expect(state.global.ver).toBe('cmip5');
	});

	test('a pick is cleared when the new variable has no version (S2D, station)', () => {
		const state = reducer(pickedVersion('cmip5'), setClimateVariable(config()));
		expect(state.global.ver).toBeNull();
	});

	test('a pick is cleared when the new variable carries another version', () => {
		const state = reducer(pickedVersion('cmip5'), setClimateVariable(config('cmip6')));
		expect(state.global.ver).toBeNull();
	});

	test('a null payload leaves the pick as it is', () => {
		const state = reducer(pickedVersion('cmip5'), setClimateVariable(null));
		expect(state.global.ver).toBe('cmip5');
	});

	test.each([
		['no version', config()],
		['cmip5', config('cmip5')],
		['cmip6', config('cmip6')],
	])('with no pick, a payload with %s keeps no pick', (_label, payload) => {
		const state = reducer(initialState(), setClimateVariable(payload));
		expect(state.global.ver).toBeNull();
	});
});
