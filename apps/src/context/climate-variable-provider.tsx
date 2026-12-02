import React, {
	useCallback,
	useContext,
	useMemo,
} from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import ClimateVariableContext from '@/hooks/use-climate-variable';
import { PostData, TaxonomyData } from '@/types/types';
import {
	setClimateVariable,
	updateClimateVariable,
	updateClimateVariableAnalysisFieldValue,
} from '@/store/climate-variable-slice';
import { createClimateVariable } from '@/lib/create-climate-variable';
import {
	AveragingType,
	ClimateVariableConfigInterface,
	ClimateVariableInterface,
	FileFormatType,
	ForecastDisplay,
	ForecastType,
	GridCoordinates,
	GridRegion,
	InteractiveRegionOption,
} from '@/types/climate-variable-interface';
import { buildConfigForSelectedClimateVariable } from '@/lib/build-config-for-selected-climate-variable';
import {
	formatUTCDate,
} from '@/lib/utils';
import SectionContext from '@/context/section-provider';

export type ClimateVariableContextType = {
	climateVariable: ClimateVariableInterface | null;
	selectClimateVariable: (variable: PostData, dataset?: TaxonomyData) => void;
	setVersion: (version: string) => void;
	setScenario: (scenario: string) => void;
	setScenarioCompare: (scenarioCompare: boolean) => void;
	setScenarioCompareTo: (scenarioCompareTo: string | null) => void;
	setAnalyzeScenarios: (analyzeScenarios: string[]) => void;
	setThreshold: (threshold: string) => void;
	setInteractiveRegion: (interactiveRegion: InteractiveRegionOption) => void;
	setDataValue: (dataValue: string) => void;
	setColourScheme: (colourScheme: string) => void;
	setColourType: (colourType: string) => void;
	setFrequency: (frequency: string) => void;
	setAnalysisFieldValue: (key: string, value: string | null) => void;
	setAveragingType: (type: AveragingType) => void;
	setSelectedPeriods: (periods: Date[]) => void;
	/**
	 * Store `dateRange`. With `picked`, also store `dateRangePicked`. Without
	 * it, `dateRangePicked` keeps its value.
	 */
	setDateRange: (dates: string[], picked?: boolean) => void;
	setPercentiles: (percentiles: string[]) => void;
	setMissingData: (missingData: string) => void;
	setModel: (model: string) => void;
	setFileFormat: (fileFormat: FileFormatType) => void;
	resetFileFormat: () => void;
	setDecimalPlace: (decimalPlace: number) => void;
	setSelectedPoints: (gridCoordinates: GridCoordinates) => void;
	addSelectedPoints: (gridCoordinate: GridCoordinates) => void;
	removeSelectedPoint: (gid: string) => void;
	resetSelectedPoints: () => void;
	setSelectedRegion: (region: GridRegion) => void;
	resetSelectedRegion: () => void;
	setForecastType: (forecastType: ForecastType) => void;
	setForecastDisplay: (display: ForecastDisplay) => void;
};

/**
 * Provides the ClimateVariable context to the component tree.
 */
export const ClimateVariableProvider: React.FC<{
	children: React.ReactNode;
}> = ({ children }) => {
	const dispatch = useAppDispatch();
	const section = useContext(SectionContext);

	const { data: climateVariableData } = useAppSelector(
		(state) => state.climateVariable
	);

	/**
	 * Returns an instance of a climate variable class, derived from the provided climate variable data.
	 * @see {@link createClimateVariable}
	 */
	const climateVariable = useMemo(
		(): ClimateVariableInterface | null =>
			climateVariableData
				? createClimateVariable(climateVariableData)
				: null,
		[climateVariableData]
	);

	/**
	 * A callback function to select and dispatch a climate variable
	 * based on the provided input variable and optional dataset.
	 *
	 * @callback selectClimateVariable
	 * @param {PostData} variable - The input data containing details of a climate variable to be selected.
	 * @param {TaxonomyData} [dataset] - Optional dataset that may provide additional context.
	 *
	 * @throws {Error} Throws an error if no matching variable is found in the `ClimateVariables` array,
	 *   or if `CLIMATE_VARIABLE_CLASS_MAP` has no class for the variable.
	 */
	const selectClimateVariable = useCallback(
		(variable: PostData, dataset?: TaxonomyData) => {
			const newData = buildConfigForSelectedClimateVariable(
				variable,
				dataset,
				climateVariable,
				climateVariableData,
				section,
			);

			dispatch(setClimateVariable(newData));
		},
		[
			climateVariable,
			climateVariableData,
			dispatch,
			section,
		]
	);

	/**
	 * Updates the version of the climate variable and dispatches the updated information.
	 *
	 * @callback setVersion
	 * @param {string} version - The new version to be updated.
	 * @returns {void}
	 */
	const setVersion = useCallback(
		(version: string) => {
			// Get current climate variable data
			const currentData = climateVariableData;
			if (!currentData || currentData.version === version) return;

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

			dispatch(updateClimateVariable(updatePayload));
		},
		[dispatch, climateVariableData, climateVariable]
	);

	const setAnalyzeScenarios = useCallback(
		(scenarios: string[]) => {
			dispatch(
				updateClimateVariable({
					analyzeScenarios: scenarios,
				})
			);
		},
		[dispatch]
	);

	const setScenario = useCallback(
		(scenario: string) => {
			dispatch(
				updateClimateVariable({
					scenario,
				})
			);
		},
		[dispatch]
	);

	const setScenarioCompare = useCallback(
		(scenarioCompare: boolean) => {
			dispatch(
				updateClimateVariable({
					scenarioCompare,
				})
			);
		},
		[dispatch]
	);

	const setScenarioCompareTo = useCallback(
		(scenarioCompareTo: string | null) => {
			dispatch(
				updateClimateVariable({
					scenarioCompareTo,
				})
			);
		},
		[dispatch]
	);

	const setThreshold = useCallback(
		(threshold: string) => {
			dispatch(
				updateClimateVariable({
					threshold,
				})
			);
		},
		[dispatch]
	);

	const setInteractiveRegion = useCallback(
		(interactiveRegion: InteractiveRegionOption) => {
			dispatch(
				updateClimateVariable({
					interactiveRegion,
				})
			);
		},
		[dispatch]
	);

	const setDataValue = useCallback(
		(dataValue: string) => {
			dispatch(
				updateClimateVariable({
					dataValue,
				})
			);
		},
		[dispatch]
	);

	const setColourScheme = useCallback(
		(colourScheme: string) => {
			dispatch(
				updateClimateVariable({
					colourScheme,
				})
			);
		},
		[dispatch]
	);

	const setColourType = useCallback(
		(colourType: string) => {
			dispatch(
				updateClimateVariable({
					colourType,
				})
			);
		},
		[dispatch]
	);

	const setFrequency = useCallback(
		(frequency: string) => {
			dispatch(
				updateClimateVariable({
					frequency,
				})
			);
		},
		[dispatch]
	);

	const setAnalysisFieldValue = useCallback(
		(key: string, value: string | null) => {
			dispatch(
				updateClimateVariableAnalysisFieldValue({
					key,
					value,
				})
			);
		},
		[dispatch]
	);

	const setAveragingType = useCallback(
		(averagingType: AveragingType) => {
			dispatch(
				updateClimateVariable({
					averagingType,
				})
			);
		},
		[dispatch]
	);

	const setSelectedPeriods = useCallback(
		(selectedPeriods: Date[]) => {
			const periodStrings = selectedPeriods.map(
				period => formatUTCDate(period, 'yyyy-MM')
			);

			periodStrings.sort();

			dispatch(
				updateClimateVariable({
					selectedPeriods: periodStrings,
				})
			);
		},
		[dispatch]
	);

	const setDateRange = useCallback(
		(dates: string[], picked?: boolean) => {
			dispatch(
				updateClimateVariable({
					dateRange: dates,
					...(picked !== undefined && { dateRangePicked: picked }),
				})
			);
		},
		[dispatch]
	);

	const setPercentiles = useCallback(
		(percentiles: string[]) => {
			dispatch(
				updateClimateVariable({
					percentiles,
				})
			);
		},
		[dispatch]
	);

	const setMissingData = useCallback(
		(missingData: string) => {
			dispatch(
				updateClimateVariable({
					missingData,
				})
			);
		},
		[dispatch]
	);

	const setModel = useCallback(
		(model: string) => {
			dispatch(
				updateClimateVariable({
					model,
				})
			);
		},
		[dispatch]
	);

	const setFileFormat = useCallback(
		(fileFormat: FileFormatType) => {
			dispatch(
				updateClimateVariable({
					fileFormat,
				})
			);
		},
		[dispatch]
	);

	const resetFileFormat = useCallback(
		() => {
			dispatch(
				updateClimateVariable({
					fileFormat: null,
				})
			);
		},
		[dispatch]
	);

	const setDecimalPlace = useCallback(
		(decimalPlace: number) => {
			dispatch(updateClimateVariable({ decimalPlace }));
		},
		[dispatch]
	);

	const setSelectedPoints = useCallback(
		(gridCoordinates: GridCoordinates) => {
			dispatch(
				updateClimateVariable({
					selectedPoints: gridCoordinates,
				})
			);
		},
		[dispatch]
	);

	const addSelectedPoints = useCallback(
		(gridCoordinates: GridCoordinates) => {
			if (!climateVariableData) return;
			const { selectedPoints } = climateVariableData;
			dispatch(
				updateClimateVariable({
					selectedPoints: {
						...selectedPoints,
						...gridCoordinates,
					},
					// Also reset selectedRegion
					selectedRegion: null,
				})
			);
		},
		[dispatch, climateVariableData]
	);

	const removeSelectedPoint = useCallback(
		(gid: string) => {
			if (!climateVariableData) return;
			const selectedPoints = { ...climateVariableData.selectedPoints };
			delete selectedPoints[gid];
			dispatch(
				updateClimateVariable({
					selectedPoints,
				})
			);
		},
		[dispatch, climateVariableData]
	);

	const resetSelectedPoints = useCallback(() => {
		if (!climateVariableData) return;
		dispatch(
			updateClimateVariable({
				selectedPoints: {},
			})
		);
	}, [dispatch, climateVariableData]);

	const setSelectedRegion = useCallback(
		(region: GridRegion) => {
			dispatch(
				updateClimateVariable({
					selectedRegion: region,
					// Also reset selectedPoints
					selectedPoints: {},
				})
			);
		},
		[dispatch]
	);

	const resetSelectedRegion = useCallback(
		() => {
			dispatch(
				updateClimateVariable({
					selectedRegion: null,
				})
			);
		},
		[dispatch]
	);

	const setForecastType = useCallback(
		(forecastType: ForecastType) => {
			dispatch(
				updateClimateVariable({
					forecastType,
				})
			);
		},
		[dispatch]
	);

	const setForecastDisplay = useCallback(
		(forecastDisplay: ForecastDisplay) => {
			dispatch(
				updateClimateVariable({
					forecastDisplay,
				})
			);
		},
		[dispatch]
	);

	const value: ClimateVariableContextType = {
		climateVariable,
		selectClimateVariable,
		setVersion,
		setScenario,
		setScenarioCompare,
		setScenarioCompareTo,
		setAnalyzeScenarios,
		setThreshold,
		setInteractiveRegion,
		setDataValue,
		setColourScheme,
		setColourType,
		setFrequency,
		setAnalysisFieldValue,
		setAveragingType,
		setDateRange,
		setPercentiles,
		setMissingData,
		setModel,
		setFileFormat,
		resetFileFormat,
		setDecimalPlace,
		setSelectedPoints,
		addSelectedPoints,
		removeSelectedPoint,
		resetSelectedPoints,
		setSelectedPeriods,
		setSelectedRegion,
		resetSelectedRegion,
		setForecastType,
		setForecastDisplay,
	};

	return (
		<ClimateVariableContext.Provider value={value}>
			{children}
		</ClimateVariableContext.Provider>
	);
};
