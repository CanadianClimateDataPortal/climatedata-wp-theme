import {
	beforeEach,
	describe,
	expect,
	test,
	vi,
} from 'vitest';

import type { RootState } from '@/app/store';
import S2DClimateVariable from '@/lib/s2d-climate-variable';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import { selectClimateVariableInstance } from './climate-variable-slice';

/**
 * Build the minimal `RootState` the selectors read. Only
 * `climateVariable.data` is populated, with an empty `selection` state; the
 * object is cast once because a full store would test the reducers, not the
 * selector.
 */
const makeRootState = (
	data: ClimateVariableConfigInterface | null,
): RootState => ({
	climateVariable: {
		data,
	},
	selection: {
		data: {
			choices: null,
		},
		map: {},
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

/**
 * These tests go through the store of the app, with its real reducers, so
 * that every state that follows the dispatched actions takes part. Each test
 * gets a new store: the modules are reset, then imported again.
 */
describe('selectClimateVariableConfig, through the store of the app', () => {
	let store: typeof import('@/app/store').store;
	let slice: typeof import('./climate-variable-slice');

	const config: ClimateVariableConfigInterface = {
		id: 's2d_precip_accum',
		class: 'S2DClimateVariable',
	};

	beforeEach(async () => {
		vi.resetModules();
		({ store } = await import('@/app/store'));
		slice = await import('./climate-variable-slice');
	});

	test('returns null when no variable is set', () => {
		expect(slice.selectClimateVariableConfig(store.getState())).toBeNull();
	});

	test('returns the `climateVariable.data` object itself after a variable is set', () => {
		store.dispatch(slice.setClimateVariable(config));

		const state = store.getState();

		expect(state.climateVariable.data).not.toBeNull();
		expect(slice.selectClimateVariableConfig(state)).toBe(
			state.climateVariable.data,
		);
	});

	test('returns the new `climateVariable.data` object itself after an update', () => {
		store.dispatch(slice.setClimateVariable(config));
		const before = slice.selectClimateVariableConfig(store.getState());

		store.dispatch(
			slice.updateClimateVariable({
				version: 'cmip6',
			}),
		);

		const state = store.getState();
		const after = slice.selectClimateVariableConfig(state);

		expect(after).not.toBe(before);
		expect(after).toBe(state.climateVariable.data);
		expect(after?.version).toBe('cmip6');
	});

	test('keeps the same configuration and the same instance after an action that does not change the configuration', () => {
		store.dispatch(slice.setClimateVariable(config));
		const configBefore = slice.selectClimateVariableConfig(store.getState());
		const instanceBefore = slice.selectClimateVariableInstance(
			store.getState(),
		);

		store.dispatch(slice.setSearchQuery('rain'));

		const state = store.getState();

		expect(state.climateVariable.searchQuery).toBe('rain');
		expect(slice.selectClimateVariableConfig(state)).toBe(configBefore);
		expect(slice.selectClimateVariableInstance(state)).toBe(instanceBefore);
	});
});
