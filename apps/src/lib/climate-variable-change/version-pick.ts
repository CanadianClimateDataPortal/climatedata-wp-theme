import {
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
} from '@/types/climate-variable-interface';

/**
 * Pure: it reads only its arguments and changes nothing. `setVersion` of
 * `ClimateVariableProvider` (`@/context/climate-variable-provider`) calls it,
 * in the Map app and in the Download app, and stores what it returns with
 * `updateClimateVariable`.
 *
 * @param climateVariable - The instance of the current climate variable,
 *   built from `climateVariableData`, or `null`.
 */
export const buildPayloadForVersionPick = (
	climateVariableData: ClimateVariableConfigInterface | null,
	climateVariable: ClimateVariableInterface | null,
	version: string,
): Partial<ClimateVariableConfigInterface> | null => {
	if (!climateVariableData || climateVariableData.version === version) return null;

	const updatePayload: Partial<ClimateVariableConfigInterface> = {
		version,
	};

	// A version pick is no scenario pick, so it stores no scenario. A
	// stored scenario stays when the new version lists it. Otherwise the
	// payload clears it, and the scenario getter gives the default.
	const scenario = climateVariableData.scenario;
	if (
		scenario != null &&
		!climateVariable?.getScenariosConfig()?.[version]?.includes(scenario)
	) {
		updatePayload.scenario = null;
	}

	return updatePayload;
};
