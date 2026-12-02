import { beforeEach, describe, expect, test, vi } from 'vitest';

import {
	downloadFieldValuesThroughStoreAfterEachMove,
	type DownloadUrlStore,
	downloadUrlThroughStoreAfterEachMove,
	downloadUrlThroughStoreScenarios,
} from './download-url-through-store.examples';

/**
 * Regression tests for the Download query, through the store of the app.
 *
 * Each row dispatches the actions of the Download app on a new store, one
 * move of the person at a time, then reads the query with the selector of
 * the app. These tests assert the query and the values the fields show,
 * never where the store keeps a value, so a value can move inside the store
 * and the tests still hold.
 */
describe('Download URL through the store', () => {
	let store: DownloadUrlStore;

	/**
	 * The app has one store, created when its module loads, and no action
	 * that puts it back to its initial state. Loading the module again gives
	 * each row a new store, made of the reducers the app really uses.
	 */
	beforeEach(async () => {
		vi.resetModules();
		({ store } = await import('@/app/store'));
	});

	test.each(downloadUrlThroughStoreScenarios())(
		'the query after each move is as pinned for: $label',
		(scenario) => {
			expect(downloadUrlThroughStoreAfterEachMove(store, scenario)).toEqual(scenario.expected);
		},
	);

	test.each(
		downloadUrlThroughStoreScenarios().filter(
			(scenario) => scenario.expectedFieldValues !== undefined,
		),
	)(
		'the field values after each move are as pinned for: $label',
		(scenario) => {
			expect(downloadFieldValuesThroughStoreAfterEachMove(store, scenario)).toEqual(scenario.expectedFieldValues);
		},
	);
});
