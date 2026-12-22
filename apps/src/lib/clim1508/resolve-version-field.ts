import type { ClimateVariableInterface } from '@/types/climate-variable-interface';

import type { UserSelectedValue } from './climate-variable-map';

/**
 * What the version control shows: whether it applies at all, its options,
 * and the value it shows, with where that value comes from.
 *
 * - `not-applicable`: the variable offers no version; the control is hidden.
 * - `defaulted`: the version in effect is not the user's pick (there is no
 *   pick, or the pick is not the version in effect); the resolved default
 *   shows.
 * - `selected`: the user picked the version that is in effect.
 */
export type VersionFieldView =
	| { view: 'not-applicable' }
	| {
		view: 'defaulted';
		value: string;
		options: string[];
	}
	| {
		view: 'selected';
		value: string;
		options: string[];
	};

/**
 * Resolve the version control's view from the variable and the user's pick.
 *
 * A pure function: same inputs, same view.
 *
 * The variable class still holds the version in effect (`getVersion()`),
 * and the map reads it from there. So `selected` means "picked by the user
 * and currently in effect": a pick that differs from `getVersion()` shows
 * as `defaulted`, and the shown value is always `getVersion()`'s. The
 * dropdown and the map therefore cannot show different versions. The value
 * shown can fall outside `options` when the URL carries a version the
 * variable does not offer: the URL reader (`hooks/use-url-sync.ts`) copies
 * `ver` into the variable without checking it, and the map uses that same
 * value, so the two still agree; this was already so before this resolver.
 * Once the
 * class stops holding the selection, the `selected` check becomes
 * `getVersions().includes(picked)`.
 *
 * @param variable - The current climate variable, or `null` before one is set.
 * @param picked - The version the user picked, or `null` for no pick.
 */
export function resolveVersionField(
	variable: Pick<ClimateVariableInterface, 'getVersions' | 'getVersion'> | null,
	picked: UserSelectedValue,
): VersionFieldView {
	const options = variable?.getVersions() ?? [];
	if (variable === null || options.length === 0) {
		return { view: 'not-applicable' };
	}

	// The variable's own getter is the default of record for now: the class
	// still holds the current version, which is also set without a pick
	// (carried over from the previous variable, or derived from the
	// scenario). Once the class stops holding the selection, the default
	// becomes `options[0]`.
	const inEffect = variable.getVersion() ?? options[0];

	if (picked !== null && picked === inEffect) {
		return {
			view: 'selected',
			value: picked,
			options,
		};
	}

	return {
		view: 'defaulted',
		value: inEffect,
		options,
	};
}
