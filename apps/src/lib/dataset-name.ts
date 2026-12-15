/**
 * Maps the current dataset, as it comes from WordPress, to a stable code-side symbol.
 *
 * The SPAs pick which dataset to show from the `&dataset=<id>` URL parameter.
 * WordPress owns the dataset content, and a variable can move from one dataset
 * to another without a frontend release. The `&dataset=<id>` value is a WordPress
 * `term_id`, per-deployment, so it cannot anchor a stable reference in code.
 *
 * This file instruments the code to branch on which dataset is currently loaded
 * instead of guessing from the climate-variable class hierarchy. The selector in
 * `features/map/map-slice.ts` reads `state.map.dataset.title.en` and matches it
 * through the title-regex resolvers in {@link DATASET_NAME_RESOLVERS}, returning
 * the symbol from {@link DatasetNames}. The resolvers tolerate editorial title
 * rewrites that keep the main words; a rename that drops those words would
 * silently break the match.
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
 * `name === DatasetNames.S2D`. It is also the list of words that the predicate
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
export const DatasetNames = {
  CLIMATE_NORMALS,
  MARINE_CLIMATE_PROJECTIONS,
  S2D,
  SDGCP,
} as const satisfies Record<string, string>;

export type DatasetName = typeof DatasetNames[keyof typeof DatasetNames];

export const checkForDatasetIsS2D = (
  input: string,
): input is typeof S2D =>
  S2D
    .split(' ')
    .every((word) => new RegExp(word, 'i').test(input));

export const checkForDatasetIsClimateNormals = (
  input: string,
): input is typeof CLIMATE_NORMALS =>
  CLIMATE_NORMALS
    .split(' ')
    .every((word) => new RegExp(word, 'i').test(input));

export const checkForDatasetIsMarineClimateProjection = (
  input: string,
): input is typeof MARINE_CLIMATE_PROJECTIONS =>
  MARINE_CLIMATE_PROJECTIONS
    .split(' ')
    .every((word) => new RegExp(word, 'i').test(input));

export const checkForDatasetIsStatisticallyDownscaledClimateProjection = (
  input: string
): input is typeof SDGCP =>
  SDGCP
    .split(' ')
    .every((word) => new RegExp(word, 'i').test(input));

/**
 * Pairs each dataset-title predicate with the code-side `DatasetName`
 * symbol it matches. Code that needs to know which dataset is currently
 * selected reads this list through the `selectDatasetName` selector on
 * the map slice, which iterates and returns the first matching symbol.
 */
export const DATASET_NAME_RESOLVERS: ReadonlyArray<
  readonly [(input: string) => boolean, DatasetName]
> = [
  [checkForDatasetIsClimateNormals, DatasetNames.CLIMATE_NORMALS],
  [checkForDatasetIsMarineClimateProjection, DatasetNames.MARINE_CLIMATE_PROJECTIONS],
  [checkForDatasetIsS2D, DatasetNames.S2D],
  [checkForDatasetIsStatisticallyDownscaledClimateProjection, DatasetNames.SDGCP],
] as const;

