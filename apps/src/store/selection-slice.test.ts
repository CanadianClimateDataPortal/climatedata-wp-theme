import {
	describe,
	expect,
	test,
} from 'vitest';

import {
	setClimateVariable,
	updateClimateVariable,
} from './climate-variable-slice';
import selectionReducer from './selection-slice';

/**
 * The state before any action.
 */
const initialState = () => selectionReducer(
	undefined,
	{
		type: '@@INIT',
	},
);

describe('selection state', () => {
	test('starts with no choices and an empty map part', () => {
		expect(initialState()).toEqual({
			data: {
				choices: null,
			},
			map: {},
		});
	});

	test('holds no member of the configuration when a variable is set', () => {
		const state = selectionReducer(
			initialState(),
			setClimateVariable({
				id: 'hottest_day',
				class: 'RasterPrecalculatedClimateVariable',
				version: 'cmip6',
				threshold: 'tx_max',
			}),
		);

		expect(state.data.choices).toEqual({});
	});

	test('has no choices again when the variable is unset', () => {
		const withVariable = selectionReducer(
			initialState(),
			setClimateVariable({
				id: 'hottest_day',
				class: 'RasterPrecalculatedClimateVariable',
			}),
		);

		const state = selectionReducer(
			withVariable,
			setClimateVariable(null),
		);

		expect(state.data.choices).toBeNull();
	});

	test('ignores an update while no variable is set', () => {
		const before = initialState();

		const state = selectionReducer(
			before,
			updateClimateVariable({
				version: 'cmip6',
			}),
		);

		expect(state).toBe(before);
	});

	test('keeps the same state on an update that carries no member it holds', () => {
		const before = selectionReducer(
			initialState(),
			setClimateVariable({
				id: 'hottest_day',
				class: 'RasterPrecalculatedClimateVariable',
			}),
		);

		const state = selectionReducer(
			before,
			updateClimateVariable({
				version: 'cmip6',
				scenario: 'ssp585',
			}),
		);

		expect(state).toBe(before);
	});
});
