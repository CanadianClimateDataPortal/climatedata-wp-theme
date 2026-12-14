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
const SDGCP = 'STATISTICALLY DOWNSCALED CLIMATE PROJECTION' as const;

const DATASET_NAMES_LIST = {
  CLIMATE_NORMALS,
  MARINE_CLIMATE_PROJECTIONS,
  S2D,
  SDGCP,
} as const satisfies Record<string, string>;

type DatasetNamesType = (typeof DATASET_NAMES_LIST);

export type DatasetName = DatasetNamesType[keyof typeof DATASET_NAMES_LIST];

export const DatasetNames: Record<keyof typeof DATASET_NAMES_LIST, DatasetName> = {
  ...DATASET_NAMES_LIST,
};

export const checkForDatasetIsS2D = (
  input: string,
): input is DatasetNamesType['S2D'] =>
  [
		/** @see {@link S2D} */
    /seasonal/i,
    /decadal/i,
  ].every((r) => r.test(input));

export const checkForDatasetIsClimateNormals = (
  input: string,
): input is DatasetNamesType['CLIMATE_NORMALS'] =>
  [
		/** @see {@link CLIMATE_NORMALS} */
    /climate/i,
    /normal/i,
  ].every((r) => r.test(input));

export const checkForDatasetIsMarineClimateProjection = (
  input: string,
): input is DatasetNamesType['MARINE_CLIMATE_PROJECTIONS'] =>
  [
		/** @see {@link MARINE_CLIMATE_PROJECTIONS} */
    /marine/i,
    /climate/i,
    /projection/i,
  ].every((r) => r.test(input));

export const checkForDatasetStatisticallyDownscaledClimateProjection = (
  input: string
): input is DatasetNamesType['SDGCP'] =>
  [
		/** @see {@link SDGCP} */
    /statistical/i,
    /downscaled/i,
    /climate/i,
    /projection/i,
  ].every((r) =>
    r.test(input)
  );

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
  [checkForDatasetStatisticallyDownscaledClimateProjection, DatasetNames.SDGCP],
] as const;

