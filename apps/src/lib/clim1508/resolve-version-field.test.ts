import { describe, expect, test } from 'vitest';

import { resolveVersionField } from './resolve-version-field';

/**
 * A stand-in for a climate variable: only the two getters the resolver
 * reads. `version` plays the class's `getVersion()`, which can return a
 * version that is not the first one (carried over from the previous
 * variable, or derived from the scenario).
 */
const stubVariable = (
	versions: string[],
	version: string | null,
) => ({
	getVersions: () => versions,
	getVersion: () => version,
});

describe('resolveVersionField', () => {
	test('no variable is not applicable', () => {
		expect(resolveVersionField(null, 'cmip6')).toEqual({ view: 'not-applicable' });
	});

	test('a variable with no versions is not applicable', () => {
		expect(resolveVersionField(stubVariable([], null), 'cmip6')).toEqual({ view: 'not-applicable' });
	});

	test('a pick that is the version in effect is selected', () => {
		expect(resolveVersionField(stubVariable(['cmip6', 'cmip5'], 'cmip5'), 'cmip5')).toEqual({
			view: 'selected',
			value: 'cmip5',
			options: ['cmip6', 'cmip5'],
		});
	});

	test('a pick the variable offers but that is not in effect shows the getter value', () => {
		// The class dropped the pick (for example, on a switch through a
		// variable that does not offer it), so the getter gives the default.
		expect(resolveVersionField(stubVariable(['cmip6', 'cmip5'], 'cmip6'), 'cmip5')).toEqual({
			view: 'defaulted',
			value: 'cmip6',
			options: ['cmip6', 'cmip5'],
		});
	});

	test('a pick the variable does not offer falls back to the getter', () => {
		expect(resolveVersionField(stubVariable(['cmip6'], 'cmip6'), 'cmip5')).toEqual({
			view: 'defaulted',
			value: 'cmip6',
			options: ['cmip6'],
		});
	});

	test('no pick shows the getter value, even when it is not the first version', () => {
		expect(resolveVersionField(stubVariable(['cmip6', 'cmip5'], 'cmip5'), null)).toEqual({
			view: 'defaulted',
			value: 'cmip5',
			options: ['cmip6', 'cmip5'],
		});
	});

	test('a pick equal to the default is selected, not defaulted', () => {
		expect(resolveVersionField(stubVariable(['cmip6', 'cmip5'], 'cmip6'), 'cmip6')).toEqual({
			view: 'selected',
			value: 'cmip6',
			options: ['cmip6', 'cmip5'],
		});
	});

	// The URL reader copies `ver` into the variable unchecked, so the getter
	// can return a version the variable does not offer. The view follows
	// the getter, as the map does.
	test('a getter value outside the options, with no pick, is defaulted with that value', () => {
		expect(resolveVersionField(stubVariable(['cmip6'], 'bogus'), null)).toEqual({
			view: 'defaulted',
			value: 'bogus',
			options: ['cmip6'],
		});
	});

	test('a getter value outside the options, with a matching pick, is selected with that value', () => {
		expect(resolveVersionField(stubVariable(['cmip6'], 'bogus'), 'bogus')).toEqual({
			view: 'selected',
			value: 'bogus',
			options: ['cmip6'],
		});
	});

	test('no pick and no getter value falls back to the first version', () => {
		expect(resolveVersionField(stubVariable(['cmip6', 'cmip5'], null), null)).toEqual({
			view: 'defaulted',
			value: 'cmip6',
			options: ['cmip6', 'cmip5'],
		});
	});
});
