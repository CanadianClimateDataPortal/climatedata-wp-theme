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
const CLIMATE_NORMALS = 'CLIMATE NORMAL' as const;

/**
 * Words that must be present in english translation title of the *Marine Climate Projections* dataset.
 */
const MARINE_CLIMATE_PROJECTIONS = 'MARINE CLIMATE PROJECTION' as const;

/**
 * Words that must be present in english translation title of the *Seasonal to Decadal Forecasts* dataset.
 */
const S2D = 'SEASON DECAD' as const;

/**
 * Words that must be present in english translation title of the  *Statistically Downscaled Global Climate Projections* dataset.
 */
const SDGCP = 'STATISTICAL DOWNSCALED CLIMATE PROJECTION' as const;

/**
 * Symbols for the datasets that code can branch on.
 *
 * Each value has two uses. It is the symbol that code compares, as in
 * `symbol === DatasetSymbols.S2D`. It is also the list of words that the predicate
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
export const DatasetSymbols = {
	CLIMATE_NORMALS,
	MARINE_CLIMATE_PROJECTIONS,
	S2D,
	SDGCP,
} as const satisfies Record<string, string>;

export type DatasetSymbol = typeof DatasetSymbols[keyof typeof DatasetSymbols];

/**
 * Return an *is*-er function that confirms to contain words mentioned in `datasetSymbolStr`.
 *
 * @param datasetSymbolStr - One of {@link DatasetSymbols}, the words to look for.
 * @returns Predicate that narrows its argument to `T` when it returns `true`.
 */
function buildCorrectTypeIsser<T extends DatasetSymbol>(
	datasetSymbolStr: T,
): (value: string) => value is T {
	const patterns = datasetSymbolStr
		.split(' ')
		.map((word) => new RegExp(word, 'i'));

	return (value: string): value is T => {
		return patterns.every((pattern) => pattern.test(value));
	};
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
 * selected reads this list through the `selectDatasetSymbol` selector on
 * the map slice, which iterates and returns the first matching symbol.
 */
export const DATASET_SYMBOL_RESOLVERS: ReadonlyArray<
	readonly [(input: string) => boolean, DatasetSymbol]
> = [
	[checkForDatasetIsClimateNormals, DatasetSymbols.CLIMATE_NORMALS],
	[checkForDatasetIsMarineClimateProjection, DatasetSymbols.MARINE_CLIMATE_PROJECTIONS],
	[checkForDatasetIsS2D, DatasetSymbols.S2D],
	[checkForDatasetIsStatisticallyDownscaledClimateProjection, DatasetSymbols.SDGCP],
] as const;

