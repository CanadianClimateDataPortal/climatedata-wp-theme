import { describe, expect, test } from 'vitest';

import {
	mapUrlReadThenWriteScenarios,
	readThenWriteMapUrl,
} from './parse-map-url-params.examples';

/**
 * Regression tests for the round trip of a Map link.
 *
 * A person opens a link, the app reads its query into the state, then writes
 * the query back from that state. These tests pin the exact query that comes
 * back, so a change to what a shared link keeps or loses cannot go unseen.
 */
describe('Map URL read then write', () => {
	test.each(mapUrlReadThenWriteScenarios())(
		'the query comes back as pinned for: $label',
		(scenario) => {
			expect(readThenWriteMapUrl(scenario)).toBe(scenario.expected);
		},
	);
});
