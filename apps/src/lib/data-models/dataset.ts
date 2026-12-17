/**
 * Maps the current dataset, as it comes from WordPress, to a stable code-side symbol.
 *
 * The SPAs pick which dataset to show from the `&dataset=<id>` URL parameter.
 * WordPress owns the dataset content, and a variable can move from one dataset
 * to another without a frontend release. The `&dataset=<id>` value is a WordPress
 * `term_id`, per-deployment, so it cannot anchor a stable reference in code.
 */

/**
 * Words that must be present in english translation title of the *Climate Normals* dataset.
 */
const CLIMATE_NORMALS = 'CLIMATE NORMALS' as const;

/**
 * Words that must be present in english translation title of the *Marine Climate Projections* dataset.
 */
const MARINE_CLIMATE_PROJECTIONS = 'MARINE CLIMATE PROJECTIONS' as const;

/**
 * Words that must be present in english translation title of the *Seasonal to Decadal Forecasts* dataset.
 */
const S2D = 'SEASONAL TO DECADAL' as const;

/**
 * Words that must be present in english translation title of the  *Statistically Downscaled Global Climate Projections* dataset.
 */
const SDGCP = 'STATISTICALLY DOWNSCALED GLOBAL CLIMATE PROJECTIONS' as const;

/**
 * Symbols for the datasets that code can branch on.
 *
 * Each value has two uses. It is the symbol that code compares, as in
 * `symbol === DatasetKeywords.S2D`. It is also the list of words that the predicate
 * for that dataset looks for in the English title from WordPress.
 *
 * A title matches when it contains every word, in any order and in any letter
 * case. WordPress owns the title and a content editor can reword it, so the
 * match needs only these words and not the full title.
 *
 * A word also matches inside a longer word: `DECAD` accepts "Decadal" and
 * "Decade". A short word keeps the match through more rewordings, and each
 * added word makes the match more strict.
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
 * Pairs each dataset-title predicate with the code-side `DatasetName`
 * symbol it matches. Code that needs to know which dataset is currently
 * selected reads this list through the `selectDatasetKeyword` selector on
 * the map slice, which iterates and returns the first matching symbol.
 */
export const DATASET_SYMBOL_RESOLVERS: ReadonlyArray<
	readonly [(input: string) => boolean, DatasetKeyword]
> = [
	checkForDatasetIsClimateNormals,
	checkForDatasetIsMarineClimateProjection,
	checkForDatasetIsS2D,
	checkForDatasetIsStatisticallyDownscaledClimateProjection,
] as const;

