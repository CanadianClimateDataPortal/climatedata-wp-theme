/**
 * @file Stable code-side names for the datasets that WordPress defines.
 *
 * A dataset groups climate variables, like a top-level folder. For example, the
 * *Seasonal to Decadal Forecasts* dataset holds the `&var=s2d_air_temp` variable.
 * WordPress holds the list of datasets, and the variables in each.
 * A content editor can move a variable from one dataset to another without a
 * frontend release.
 *
 * Both SPAs need `&dataset=<id>` and `&var=<string>` in the URL. The `var` string
 * is stable: the code and WordPress use the same strings. The `dataset` `<id>` is
 * not. It is a WordPress `term_id`, and each WordPress install assigns its own, so
 * one dataset can have different ids on a local workspace, QA and production. Code
 * cannot compare against it.
 *
 * Instead, this module looks for a fixed phrase in the dataset's English title, and
 * uses that phrase as the name that code compares against.
 */

/**
 * Phrase that the English title of the *Climate Normals* dataset contains.
 */
const CLIMATE_NORMALS = 'CLIMATE NORMALS' as const;

/**
 * Phrase that the English title of the *Marine Climate Projections* dataset contains.
 */
const MARINE_CLIMATE_PROJECTIONS = 'MARINE CLIMATE PROJECTIONS' as const;

/**
 * Phrase that the English title of the *Seasonal to Decadal Forecasts* dataset contains.
 */
const S2D = 'SEASONAL TO DECADAL' as const;

/**
 * Phrase that the English title of the *Statistically Downscaled Global Climate Projections* dataset contains.
 */
const SDGCP = 'STATISTICALLY DOWNSCALED GLOBAL CLIMATE PROJECTIONS' as const;

/**
 * Names for the datasets that code can branch on.
 *
 * Each value has two uses. It is the name that code compares, as in
 * `keyword === DatasetKeywords.S2D`. It is also the phrase that the predicate
 * for that dataset looks for in the English title from WordPress. The match needs
 * the words in this order, next to each other, in any letter case.
 *
 * If a content editor rewords a title so that it no longer contains its phrase,
 * the match fails, and code finds no keyword for that dataset.
 */
export const DatasetKeywords = {
	CLIMATE_NORMALS,
	MARINE_CLIMATE_PROJECTIONS,
	S2D,
	SDGCP,
} as const satisfies Record<string, string>;

export type DatasetKeyword = typeof DatasetKeywords[keyof typeof DatasetKeywords];

/**
 * Return an *is*-er function that confirms to contain words mentioned in `DatasetKeywordStr`.
 *
 * @param DatasetKeywordStr - One of {@link DatasetKeywords}, the words to look for.
 * @returns Predicate that narrows its argument to `T` when it returns `true`.
 */
function buildCorrectTypeIsser<T extends DatasetKeyword>(
	phrase: T,
): [(value: string) => value is T, T] {
	const pattern = new RegExp(phrase, 'i');

	const predicate = (value: string): value is T => {
		return pattern.test(value);
	};

	return [predicate, phrase];
}

export const checkForDatasetIsClimateNormals =
	buildCorrectTypeIsser(CLIMATE_NORMALS);

export const checkForDatasetIsMarineClimateProjection =
	buildCorrectTypeIsser(MARINE_CLIMATE_PROJECTIONS);

export const checkForDatasetIsS2D =
	buildCorrectTypeIsser(S2D);

export const checkForDatasetIsStatisticallyDownscaledClimateProjection =
	buildCorrectTypeIsser(SDGCP);

/**
 * Pairs each dataset-title predicate with the `DatasetKeyword` it matches.
 * Code that needs the current dataset reads it through the `selectDatasetKeyword`
 * selector on the map slice. That selector returns the keyword of the first
 * predicate that accepts the title, or `undefined` when none does.
 */
export const DATASET_SYMBOL_RESOLVERS: ReadonlyArray<
	readonly [(input: string) => boolean, DatasetKeyword]
> = [
	checkForDatasetIsClimateNormals,
	checkForDatasetIsMarineClimateProjection,
	checkForDatasetIsS2D,
	checkForDatasetIsStatisticallyDownscaledClimateProjection,
] as const;

