import {
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
} from '@/types/climate-variable-interface';

/**
 * Build what to store when the person picks a version.
 *
 * Pure: it reads only its arguments and changes nothing. `setVersion` of
 * `ClimateVariableProvider` (`@/context/climate-variable-provider`) calls it,
 * in the Map app and in the Download app, and stores what it returns with
 * `updateClimateVariable`.
 *
 * @param climateVariableData - The stored configuration of the current
 *   climate variable, or `null` when none is set.
 * @param climateVariable - The instance of the current climate variable,
 *   built from `climateVariableData`, or `null`.
 * @param version - The version the person picked.
 * @returns The fields to merge into the stored configuration. `null` when
 *   there is nothing to store: no climate variable is set, or `version` is
 *   the stored version already.
 */
export const buildPayloadForVersionPick = (
	climateVariableData: ClimateVariableConfigInterface | null,
	climateVariable: ClimateVariableInterface | null,
	version: string,
): Partial<ClimateVariableConfigInterface> | null => {
	// Get current climate variable data
	const currentData = climateVariableData;
	if (!currentData || currentData.version === version) return null;

	const updatePayload: Partial<ClimateVariableConfigInterface> = {
		version,
	};

	// A version pick is no scenario pick, so it stores no scenario. A
	// stored scenario stays when the new version lists it. Otherwise the
	// payload clears it, and the scenario getter gives the default.
	const scenario = currentData.scenario;
	if (
		scenario != null &&
		!climateVariable?.getScenariosConfig()?.[version]?.includes(scenario)
	) {
		updatePayload.scenario = null;
	}

	return updatePayload;
};

/**
 * Tells whether a version is the one the Versions control shows for the
 * current climate variable. That is the stored version, or the default
 * version of the variable when none is stored.
 *
 * @param climateVariable - The instance of the current climate variable, or
 *   `null` when none is set.
 * @param version - The version to compare.
 * @returns `false` when no climate variable is set.
 */
export const isVersionShown = (
	climateVariable: ClimateVariableInterface | null,
	version: string,
): boolean => {
	return version === climateVariable?.getVersion();
};
