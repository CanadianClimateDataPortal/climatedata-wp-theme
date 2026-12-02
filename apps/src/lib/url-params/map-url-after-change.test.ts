import { describe, expect, test } from 'vitest';

import {
	mapUrlAfterChange,
	mapUrlAfterChangeScenarios,
} from './map-url-after-change.examples';

/**
 * Regression tests for what one change of the person keeps and drops.
 *
 * Each row starts from a selection, applies one change (another variable, or
 * one field of the current variable), then writes the Map query from the
 * selection that results. The tests pin the exact query, so a change to what
 * is carried from one selection to the next cannot go unseen.
 */
describe('Map URL after a change', () => {
	test.each(mapUrlAfterChangeScenarios())(
		'the query is as pinned for: $label',
		(scenario) => {
			expect(mapUrlAfterChange(scenario)).toBe(scenario.expected);
		},
	);
});
