import { useEffect, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { setDataset, setCurrentStep } from '@/features/download/download-slice';
import {
	selectClimateVariableConfig,
	setClimateVariable,
} from '@/store/climate-variable-slice';
import { ClimateVariables } from '@/config/climate-variables.config';
import { ClimateVariableConfigInterface } from '@/types/climate-variable-interface';
import { fetchTaxonomyData, fetchPostsData } from '@/services/services';
import { initializeDownloadUrlSync, setDownloadUrlParamsLoaded, resetDownloadUrlSync } from '@/features/download/download-url-sync-slice';
import { buildDownloadUrlParams, URL_PARAMS } from '@/lib/url-params';
import { normalizePostData } from '@/lib/format';
import { useLocale } from '@/hooks/use-locale';

/**
 * Synchronizes download state with URL params
 * Simpler than the map URL sync since we only need dataset and variable
 */
export const useDownloadUrlSync = () => {
	const updateTimeoutRef = useRef<number | null>(null);
	const urlProcessingCompleteRef = useRef<boolean>(false);
	const dispatch = useAppDispatch();
	const { locale } = useLocale();

	// Get the URL sync state
	const isInitialized = useAppSelector((state) => state.downloadUrlSync.isInitialized);
	const dataset = useAppSelector((state) => state.download.dataset);
	const climateVariableData = useAppSelector(selectClimateVariableConfig);
	const currentStep = useAppSelector((state) =>
		state.download.currentStep !== undefined ? state.download.currentStep : 1
	);

	// Serialize download state to URL params using the shared builder (the same
	// one the language switcher reads through `selectDownloadUrlSearch`), then
	// keep the step-1 reset side effect here in the hook.
	const addParamsToUrl = (
		params: URLSearchParams
	) => {
		buildDownloadUrlParams(params, {
			currentStep,
			datasetTermId: dataset?.term_id,
			climateVariableId: climateVariableData?.id,
		});

		// Also reset the URL sync state when going back to step 1
		if (currentStep <= 1) {
			dispatch(resetDownloadUrlSync());
		}
	};

	// Debounced write of the Download state into the URL bar.
	//
	// No DOM event drives this — the trigger is Redux state changing
	// The selectors above subscribe the hook to the store;
	// every change re-creates this callback with fresh
	// values, re-runs the consuming effect, and reschedules the pending
	// timer — so the delayed write always sees the latest state, and a
	// burst of changes collapses into one `history.replaceState`.
	const updateUrlWithDebounce = useCallback(() => {
		if (typeof window === 'undefined' || !isInitialized) return;

		if (updateTimeoutRef.current !== null) {
			window.clearTimeout(updateTimeoutRef.current);
		}

		// The "debouncing"
		updateTimeoutRef.current = window.setTimeout(() => {
			// The query is built FRESH from state (empty URLSearchParams), never
			// seeded from `window.location.search`: Redux state is the single
			// source of truth and the URL bar is write-only output.
			// Fresh build keeps writer and selector the same.
			const params = new URLSearchParams();

			addParamsToUrl(params);

			// Update URL without navigation.
			// Preserve any existing `history.state` instead of replacing it
			// with `{}` — this sync should only swap the URL, never discard
			// history state another part of the app may rely on.
			const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
			const preservedHistoryState = window.history.state;
			window.history.replaceState(preservedHistoryState, '', newUrl);

			updateTimeoutRef.current = null;
		}, 200);
	}, [
		climateVariableData,
		dataset,
		isInitialized,
		currentStep
	]);

	useEffect(() => {
		if (isInitialized || urlProcessingCompleteRef.current) return;
		const params = new URLSearchParams(window.location.search);

		dispatch(initializeDownloadUrlSync());

		// Mark as NOT loaded until processing completes
		dispatch(setDownloadUrlParamsLoaded(false));

		// Process URL parameters
		(async () => {
			try {
				const datasetParam = params.get(URL_PARAMS.DATASET);
				const variableParam = params.get(URL_PARAMS.VARIABLE_ID);

				if (datasetParam) {
					const datasets = await fetchTaxonomyData('datasets', 'download');

					// Find dataset by term_id
					const datasetParamNum = parseInt(datasetParam);
					const matchedDataset = !isNaN(datasetParamNum) ? datasets.find(dataset => dataset.term_id === datasetParamNum) : null;

					if (matchedDataset) {
						dispatch(setDataset(matchedDataset));

						if (variableParam) {
							const variables = await fetchPostsData('variables', 'download', matchedDataset, {});
							const normalizedVariables = await normalizePostData(variables, locale);

							// Find the matching config
							const matchedVariable = ClimateVariables.find(
								(config) => config.id === variableParam
							);

							if (matchedVariable) {
								const matchingPostData = normalizedVariables.find(post => post.id === variableParam);

								if (matchingPostData) {
									// Create a config that includes post data
									const variableConfig: ClimateVariableConfigInterface = {
										...matchedVariable,
										postId: matchingPostData.postId,
										title: matchingPostData.title,
										datasetType: matchedDataset?.dataset_type,
									};

									dispatch(setClimateVariable(variableConfig));
									dispatch(setCurrentStep(2));
								} else {
									// Set the variable without post data
									dispatch(setClimateVariable(matchedVariable));
									dispatch(setCurrentStep(2));
								}
							}
						}
					}
				}

				// Mark URL parameters as loaded
				urlProcessingCompleteRef.current = true;
				dispatch(setDownloadUrlParamsLoaded(true));
			} catch (error) {
				console.error('Error processing URL parameters:', error);
				urlProcessingCompleteRef.current = true;
				dispatch(setDownloadUrlParamsLoaded(true));
			}
		})();
	}, [dispatch, isInitialized, locale]);

	useEffect(() => {
		if (!isInitialized) return;
		updateUrlWithDebounce();
	}, [
		climateVariableData,
		dataset,
		updateUrlWithDebounce,
		isInitialized,
		currentStep
	]);

	// Clean up timeout on unmount
	useEffect(() => {
		return () => {
			if (updateTimeoutRef.current !== null) {
				window.clearTimeout(updateTimeoutRef.current); // Debouncer self-cleanup
			}
		};
	}, []);
};
