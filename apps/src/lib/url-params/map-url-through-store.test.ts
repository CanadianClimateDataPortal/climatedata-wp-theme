import { beforeEach, describe, expect, test, vi } from 'vitest';

import { mapUrlScenarios } from './build-map-url-params.examples';
import { mapUrlAfterChangeScenarios } from './map-url-after-change.examples';
import {
	type MapUrlStore,
	mapUrlThroughStoreAfterChange,
	mapUrlThroughStoreAfterLink,
	mapUrlThroughStoreFromState,
} from './map-url-through-store.examples';
import { mapUrlReadThenWriteScenarios } from './parse-map-url-params.examples';

/**
 * Regression tests for the Map query, through the store of the app.
 *
 * Each row dispatches the actions of the app on a new store, then reads the
 * query with the selector of the app. The expected queries are the ones the
 * scenarios already pin for the functions that read and write the query.
 * These tests assert only the query, never where the store keeps a value, so
 * a value can move inside the store and the tests still hold.
 */
describe('Map URL through the store', () => {
	let store: MapUrlStore;

	/**
	 * The app has one store, created when its module loads, and no action
	 * that puts it back to its initial state. Loading the module again gives
	 * each row a new store, made of the reducers the app really uses.
	 */
	beforeEach(async () => {
		vi.resetModules();
		({ store } = await import('@/app/store'));
	});

	test.each(mapUrlScenarios())(
		'the query of a state is as pinned for: $label',
		(scenario) => {
			expect(mapUrlThroughStoreFromState(store, scenario)).toBe(scenario.expected);
		},
	);

	test.each(mapUrlReadThenWriteScenarios())(
		'the query of a link comes back as pinned for: $label',
		(scenario) => {
			expect(mapUrlThroughStoreAfterLink(store, scenario)).toBe(scenario.expected);
		},
	);

	test.each(mapUrlAfterChangeScenarios())(
		'the query after a change is as pinned for: $label',
		(scenario) => {
			expect(mapUrlThroughStoreAfterChange(store, scenario)).toBe(scenario.expected);
		},
	);
});
