import type {
	MapCoordinates,
	MapItemsOpacity,
	TaxonomyData,
} from '@/types/types';
import { URL_PARAMS } from './param-names';

/**
 * What the Map URL query says about the Map-only elements of the store.
 */
export interface MapUrlMapOnly {
	/**
	 * Percentages, for each opacity the query gives as a number. The store
	 * checks the range an opacity accepts, not this reader.
	 */
	opacities: { key: keyof MapItemsOpacity; value: number }[];
	/**
	 * `null` unless `lat`, `lng` and `zoom` are all three numbers, so a link
	 * cannot move the map with a part of a position.
	 */
	mapCoordinates: MapCoordinates | null;
	/**
	 * `undefined` when the query has no `maskLowSkill`, and the map then
	 * keeps the visibility it has. Only `maskLowSkill=0` hides the mask.
	 */
	isLowSkillVisible: boolean | undefined;
}

export const parseMapOnlyFromMapUrlParams = (
	params: URLSearchParams,
): MapUrlMapOnly => {
	const opacityParams: [keyof MapItemsOpacity, string][] = [
		['mapData', URL_PARAMS.DATA_OPACITY],
		['labels', URL_PARAMS.LABEL_OPACITY],
	];
	const opacities: MapUrlMapOnly['opacities'] = [];
	for (const [key, urlParam] of opacityParams) {
		const value = parseInt(params.get(urlParam) ?? '');
		if (!isNaN(value)) {
			opacities.push({ key, value });
		}
	}

	const lat = parseFloat(params.get(URL_PARAMS.LATITUDE) ?? '');
	const lng = parseFloat(params.get(URL_PARAMS.LONGITUDE) ?? '');
	const zoom = parseInt(params.get(URL_PARAMS.ZOOM_LEVEL) ?? '');

	return {
		opacities,
		mapCoordinates: isNaN(lat) || isNaN(lng) || isNaN(zoom)
			? null
			: { lat, lng, zoom },
		isLowSkillVisible: params.has(URL_PARAMS.LOW_SKILL_MASKED)
			? params.get(URL_PARAMS.LOW_SKILL_MASKED) !== '0'
			: undefined,
	};
};

/**
 * Find the dataset that the Map URL query names by its id.
 *
 * @returns The first dataset when the query names none, or one that is not
 *   in the list, so the Map always opens on a dataset. `null` only when the
 *   list is empty.
 */
export const findDatasetFromMapUrlParams = (
	params: URLSearchParams,
	datasets: TaxonomyData[],
): TaxonomyData | null => {
	const datasetId = parseInt(params.get(URL_PARAMS.DATASET) ?? '');

	return (
		datasets.find((dataset) => dataset.term_id === datasetId) ??
		datasets[0] ??
		null
	);
};
