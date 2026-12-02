import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';

/**
 * The members of the climate variable configuration that the `selection`
 * state holds, in place of `climateVariable.data`.
 *
 * The list is empty: every member is still held by `climateVariable.data`.
 * A member is added here when its value moves to the `selection` state.
 *
 * @see `store/selection-slice.ts` for the state that holds these members.
 */
export const MIGRATED_DATA_KEYS = [] as const satisfies ReadonlyArray<
	keyof ClimateVariableConfigInterface
>;

/**
 * The name of one member listed in {@link MIGRATED_DATA_KEYS}.
 */
export type MigratedDataKey = (typeof MIGRATED_DATA_KEYS)[number];
