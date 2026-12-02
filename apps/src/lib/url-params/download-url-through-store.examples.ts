/**
 * @file Download URL Through The Store — Shared Scenario Fixtures
 *
 * Named scenario factories for the Download query, through a store of the
 * app. Each factory builds one `DownloadUrlThroughStoreScenario`: the moves
 * of a person in the Download app, and the exact query the app writes after
 * each move.
 *
 * The runner dispatches, for each move, the actions the Download app
 * dispatches, then reads the query the way the app reads it, with
 * `selectDownloadUrlSearch`. It never reads a part of the state by its place
 * in the store, so the pins hold wherever the store keeps a value.
 *
 * The Download query carries only the dataset and the variable. A scenario
 * with `expectedFieldValues` also pins the values that four fields of the
 * variable show after each move, read from the instance of the variable,
 * because the query cannot show them.
 *
 * They pin what the code does today. Some scenarios pin a behaviour that
 * looks wrong; their comment says so.
 *
 * @see {@link ../../features/download/download-url-sync-slice.ts} — selectDownloadUrlSearch
 * @see {@link ../../hooks/use-download-url-sync.ts} — a link that a person opens
 * @see {@link ../../context/download-provider.tsx} — the steps and the reset
 */

import type {
	AppDispatch,
	RootState,
} from '@/app/store';
import { ClimateVariables } from '@/config/climate-variables.config';
import {
	setCurrentStep,
	setDataset,
} from '@/features/download/download-slice';
import { selectDownloadUrlSearch } from '@/features/download/download-url-sync-slice';
import { buildConfigForSelectedClimateVariable } from '@/lib/build-config-for-selected-climate-variable';
import {
	buildResetPayloadForStepsAfter,
	determineStepApplicable,
	DOWNLOAD_STEPS,
} from '@/lib/download';
import {
	setClimateVariable,
	updateClimateVariable,
} from '@/store/climate-variable-slice';
import { selectClimateVariableInstance } from '@/store/select-climate-variable-instance';
import type { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import type { TaxonomyData } from '@/types/types';

/**
 * What the runner needs from a store of the app: a way to dispatch an
 * action, and a way to get the state for a selector.
 */
export interface DownloadUrlStore {
	readonly dispatch: AppDispatch;
	readonly getState: () => RootState;
}

/**
 * One move of a person in the Download app.
 *
 * - `openLink`: the person opens a link that names the fixture dataset and
 *   a variable. The app starts on the variable step.
 * - `pickDataset`: the person picks the fixture dataset on the dataset step.
 * - `goToNextStep`: the person goes to the next step.
 * - `selectVariable`: the person selects a variable on the variable step.
 * - `updateField`: the person changes one field of the current variable,
 *   with the payload of `updateClimateVariable`.
 * - `goBackToStep`: the person goes back to an earlier step, which resets
 *   the steps after it. The scenarios use variables that hide no step, so
 *   the step number is the same on screen and in `DOWNLOAD_STEPS`.
 */
type DownloadMove =
	| {
		readonly kind: 'openLink';
		readonly variableId: string;
	}
	| {
		readonly kind: 'pickDataset';
	}
	| {
		readonly kind: 'goToNextStep';
	}
	| {
		readonly kind: 'selectVariable';
		readonly variableId: string;
	}
	| {
		readonly kind: 'updateField';
		readonly payload: Partial<ClimateVariableConfigInterface>;
	}
	| {
		readonly kind: 'goBackToStep';
		readonly step: number;
	};

/**
 * The values that four fields of the current variable show, as its instance
 * gives them. Every member is `null` when no variable is set.
 */
export interface DownloadFieldValues {
	readonly version: string | null;
	readonly frequency: string | null;
	readonly threshold: string | null;
	readonly forecastType: string | null;
}

/**
 * One named sequence of moves in the Download app.
 *
 * `expected` has one query per move, in order: the exact query (no leading
 * `?`) the app writes after that move. `expectedFieldValues`, when given,
 * has the values of the four fields after each move, in the same order.
 */
export interface DownloadUrlThroughStoreScenario {
	readonly label: string;
	readonly moves: readonly DownloadMove[];
	readonly expected: readonly string[];
	readonly expectedFieldValues?: readonly DownloadFieldValues[];
}

/**
 * The dataset of every scenario. Each `expected` query that has a dataset
 * has this one.
 */
const DOWNLOAD_THROUGH_STORE_FIXTURE_DATASET: TaxonomyData = {
	term_id: 30,
	title: { en: 'Fixture dataset' },
};

/**
 * A link that names a dataset and a variable: the app opens on the variable
 * step, and the query keeps both.
 *
 * @returns Scenario expecting `dataset` and `var`.
 */
export const downloadThroughStoreLinkKeepsDatasetAndVariable = (): DownloadUrlThroughStoreScenario => ({
	label: 'a link with a dataset and a variable: both are kept',
	moves: [
		{ kind: 'openLink', variableId: 'hottest_day' },
	],
	expected: [
		'dataset=30&var=hottest_day',
	],
});

/**
 * A person who starts with no link: the picked dataset enters the query
 * only once the person leaves the dataset step, and the variable enters it
 * when selected.
 *
 * @returns Scenario expecting an empty query, then `dataset`, then `var` too.
 */
export const downloadThroughStoreDatasetEntersQueryAfterDatasetStep = (): DownloadUrlThroughStoreScenario => ({
	label: 'a picked dataset enters the query after the dataset step, the variable once selected',
	moves: [
		{ kind: 'pickDataset' },
		{ kind: 'goToNextStep' },
		{ kind: 'selectVariable', variableId: 'hottest_day' },
	],
	expected: [
		'',
		'dataset=30',
		'dataset=30&var=hottest_day',
	],
});

/**
 * The options of a variable never enter the Download query, and a return to
 * the variable step resets them.
 *
 * The query stays the same through every move. The field values show what
 * the query cannot: the picked version and frequency, then the reset. The
 * forecast type is `expected` all along, the value its getter gives when
 * none is stored, although this variable is no forecast and shows no such
 * field.
 *
 * After the return to the variable step, the threshold is `null`, although
 * the configuration of the variable gives `tx_max`. This looks wrong: the
 * reset stores `null` over the configured value, this variable has no list
 * of thresholds, so no field can give the value back, and the download
 * request of this variable names its data with the threshold. Selecting the
 * variable again gives it back, which the last move pins.
 *
 * @returns Scenario expecting the same query after each move, and the field
 * values after each move.
 */
export const downloadThroughStoreVariableOptionsStayOutOfQuery = (): DownloadUrlThroughStoreScenario => ({
	label: 'the options of a variable stay out of the query, and a return to the variable step resets them',
	moves: [
		{ kind: 'openLink', variableId: 'hottest_day' },
		{ kind: 'goToNextStep' },
		{ kind: 'updateField', payload: { version: 'cmip5' } },
		{ kind: 'updateField', payload: { frequency: 'ann' } },
		{ kind: 'goToNextStep' },
		{ kind: 'goBackToStep', step: DOWNLOAD_STEPS.variable },
		{ kind: 'selectVariable', variableId: 'hottest_day' },
	],
	expected: [
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
	],
	expectedFieldValues: [
		{ version: 'cmip6', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip6', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip5', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip5', frequency: 'ann', threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip5', frequency: 'ann', threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip6', frequency: null, threshold: null, forecastType: 'expected' },
		{ version: 'cmip6', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
	],
});

/**
 * A return to the dataset step: the query becomes empty, and no variable is
 * set any more. The dataset stays picked, but the query has no parameter on
 * the dataset step.
 *
 * @returns Scenario expecting an empty query after the return.
 */
export const downloadThroughStoreReturnToDatasetStepEmptiesQuery = (): DownloadUrlThroughStoreScenario => ({
	label: 'a return to the dataset step empties the query',
	moves: [
		{ kind: 'openLink', variableId: 'hottest_day' },
		{ kind: 'goToNextStep' },
		{ kind: 'goBackToStep', step: DOWNLOAD_STEPS.dataset },
	],
	expected: [
		'dataset=30&var=hottest_day',
		'dataset=30&var=hottest_day',
		'',
	],
	expectedFieldValues: [
		{ version: 'cmip6', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
		{ version: 'cmip6', frequency: null, threshold: 'tx_max', forecastType: 'expected' },
		{ version: null, frequency: null, threshold: null, forecastType: null },
	],
});

/**
 * Every scenario, in table order. Fed straight into `test.each`.
 *
 * @returns The link, the dataset step, the variable options and the return
 * to the dataset step scenarios.
 */
export const downloadUrlThroughStoreScenarios = (): readonly DownloadUrlThroughStoreScenario[] => [
	downloadThroughStoreLinkKeepsDatasetAndVariable(),
	downloadThroughStoreDatasetEntersQueryAfterDatasetStep(),
	downloadThroughStoreVariableOptionsStayOutOfQuery(),
	downloadThroughStoreReturnToDatasetStepEmptiesQuery(),
];

/**
 * Find the configuration of a variable by its id.
 *
 * @throws When no variable configuration has that id.
 */
const findVariableConfig = (
	variableId: string,
): ClimateVariableConfigInterface => {
	const config = ClimateVariables.find((item) => item.id === variableId);
	if (!config) {
		throw new Error(`No variable configuration has the id: ${variableId}`);
	}
	return config;
};

/**
 * Dispatch the actions of one move, and give the step the person is on
 * after it.
 *
 * The Download app keeps the step in a React state of `DownloadProvider`
 * and copies it to the store with `setCurrentStep`; the runner keeps it in
 * `currentStep`. Like the app, a move takes the current variable from the
 * store: the instance comes from `selectClimateVariableInstance`, and its
 * configuration from that instance.
 *
 * A return to an earlier step repeats `resetStepsAfter` of `DownloadProvider`
 * for the climate variable: it unsets the variable when the return passes
 * the variable step, then merges the reset payload of the steps after the
 * target, built from the variable as it was before the return. The other
 * resets of that function (the selection mode, the shapefile, the file
 * format, the request) play no part in the query or in the four fields, and
 * are left out.
 *
 * @param store - The store to dispatch to.
 * @param move - The move to apply.
 * @param currentStep - The step the person is on before the move.
 * @returns The step the person is on after the move.
 */
const applyDownloadMove = (
	store: DownloadUrlStore,
	move: DownloadMove,
	currentStep: number,
): number => {
	const climateVariable = selectClimateVariableInstance(store.getState());

	if (move.kind === 'openLink') {
		store.dispatch(setDataset(DOWNLOAD_THROUGH_STORE_FIXTURE_DATASET));
		store.dispatch(
			setClimateVariable({
				...findVariableConfig(move.variableId),
				postId: 1,
				title: move.variableId,
				datasetType: DOWNLOAD_THROUGH_STORE_FIXTURE_DATASET.dataset_type,
			}),
		);
		store.dispatch(setCurrentStep(DOWNLOAD_STEPS.variable));
		return DOWNLOAD_STEPS.variable;
	}

	if (move.kind === 'pickDataset') {
		store.dispatch(setDataset(DOWNLOAD_THROUGH_STORE_FIXTURE_DATASET));
		return currentStep;
	}

	if (move.kind === 'goToNextStep') {
		store.dispatch(setCurrentStep(currentStep + 1));
		return currentStep + 1;
	}

	if (move.kind === 'selectVariable') {
		store.dispatch(
			setClimateVariable(
				buildConfigForSelectedClimateVariable(
					{
						id: move.variableId,
						postId: 1,
						title: move.variableId,
					},
					DOWNLOAD_THROUGH_STORE_FIXTURE_DATASET,
					climateVariable,
					climateVariable?.toObject() ?? null,
					'download',
				),
			),
		);
		return currentStep;
	}

	if (move.kind === 'updateField') {
		store.dispatch(updateClimateVariable(move.payload));
		return currentStep;
	}

	const isVariableStepReset =
		DOWNLOAD_STEPS.variable > move.step &&
		determineStepApplicable(climateVariable, DOWNLOAD_STEPS.variable);
	if (isVariableStepReset) {
		store.dispatch(setClimateVariable(null));
	}

	const resetPayload = buildResetPayloadForStepsAfter(
		climateVariable,
		move.step,
	);
	if (Object.keys(resetPayload).length > 0) {
		store.dispatch(updateClimateVariable(resetPayload));
	}

	store.dispatch(setCurrentStep(move.step));
	return move.step;
};

/**
 * Apply the moves of a scenario, and give what `read` gives after each
 * move.
 */
const afterEachDownloadMove = <T>(
	store: DownloadUrlStore,
	scenario: DownloadUrlThroughStoreScenario,
	read: (state: RootState) => T,
): T[] => {
	let currentStep: number = DOWNLOAD_STEPS.dataset;

	return scenario.moves.map((move) => {
		currentStep = applyDownloadMove(store, move, currentStep);
		return read(store.getState());
	});
};

/**
 * Apply the moves of a scenario, and read the query after each move.
 *
 * @param store - A new store of the app.
 * @param scenario - The scenario to run.
 * @returns The query the Download app writes after each move, with no
 * leading `?`.
 */
export const downloadUrlThroughStoreAfterEachMove = (
	store: DownloadUrlStore,
	scenario: DownloadUrlThroughStoreScenario,
): string[] =>
	afterEachDownloadMove(store, scenario, selectDownloadUrlSearch);

/**
 * Apply the moves of a scenario, and read the values of the four fields
 * after each move, from the instance of the current variable.
 *
 * @param store - A new store of the app.
 * @param scenario - The scenario to run.
 * @returns The field values after each move.
 */
export const downloadFieldValuesThroughStoreAfterEachMove = (
	store: DownloadUrlStore,
	scenario: DownloadUrlThroughStoreScenario,
): DownloadFieldValues[] =>
	afterEachDownloadMove(store, scenario, (state) => {
		const climateVariable = selectClimateVariableInstance(state);

		return {
			version: climateVariable?.getVersion() ?? null,
			frequency: climateVariable?.getFrequency() ?? null,
			threshold: climateVariable?.getThreshold() ?? null,
			forecastType: climateVariable?.getForecastType() ?? null,
		};
	});
