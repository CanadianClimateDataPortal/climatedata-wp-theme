import ClimateVariableBase from '@/lib/climate-variable-base';
import {
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
} from '@/types/climate-variable-interface';
import RasterPrecalculatedClimateVariable from '@/lib/raster-precalculated-climate-variable';
import RasterPrecalculatedWithDailyFormatsClimateVariable from '@/lib/raster-precalculated-with-daily-formats-climate-variable';
import RasterAnalyzeClimateVariable from '@/lib/raster-analyze-climate-variable';
import SeaLevelClimateVariable from '@/lib/sea-level-climate-variable';
import StationClimateVariable from '@/lib/station-climate-variable';
import StationDataClimateVariable from '@/lib/station-data-climate-variable';
import AllowanceClimateVariable from '@/lib/allowance-climate-variable';
import S2DClimateVariable from '@/lib/s2d-climate-variable';
import ReturnPeriodClimateVariable from '@/lib/return-period-climate-variable';

type ClassMapType = Record<
	string,
	new (arg: ClimateVariableConfigInterface) => ClimateVariableInterface
>;

/**
 * Maps climate variable class names to their corresponding class implementations.
 */
const CLIMATE_VARIABLE_CLASS_MAP: ClassMapType = {
	AllowanceClimateVariable: AllowanceClimateVariable,
	ClimateVariableBase: ClimateVariableBase,
	RasterPrecalculatedClimateVariable: RasterPrecalculatedClimateVariable,
	RasterPrecalculatedWithDailyFormatsClimateVariable:
		RasterPrecalculatedWithDailyFormatsClimateVariable,
	RasterAnalyzeClimateVariable: RasterAnalyzeClimateVariable,
	SeaLevelClimateVariable: SeaLevelClimateVariable,
	StationClimateVariable: StationClimateVariable,
	StationDataClimateVariable: StationDataClimateVariable,
	S2DClimateVariable: S2DClimateVariable,
	ReturnPeriodClimateVariable: ReturnPeriodClimateVariable,
};

/**
 * Returns an instance of the class that `config.class` names in
 * {@link CLIMATE_VARIABLE_CLASS_MAP}.
 *
 * @throws When the map does not have that class.
 */
export const createClimateVariable = (
	config: ClimateVariableConfigInterface
): ClimateVariableInterface => {
	const climateVariableClass = CLIMATE_VARIABLE_CLASS_MAP[config.class];
	if (!climateVariableClass) {
		throw new Error(`Invalid climate variable class: ${config.class}`);
	}
	return new climateVariableClass(config);
};
