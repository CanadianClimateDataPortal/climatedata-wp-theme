/**
 * ~~This is an illustration~~ We are taking this design as a way to contents from WordPress
 * for a dataset and map to a symbol in the code based on the data from the API.
 */

/**
 * @description
 * Every variable is assigned only to one "dataset" and the codebase about what gets stored on the Content Management System content repository (CMS) side and on the codebase side of things.
 * The CMS is WordPress and we're using ACF Pro plugin to store all contents, and a contract has been set that the ID for a "climate variable" we see in the URL as `&var=<some string>`
 * is represented in the codebase as {@link ClimateVariableConfigInterface['id']}  and {@link ClimateVariableInterface['getId']} methods.
 * In order to display correctly a climate variable data on the `/maps/` and `/download/` Single-Page Apps (SPAs), we need both the `&dataset=<numeric value>&var=<some string>` values,
 * due to an implicit (in the codebase) architectural decision not to deduplicate what could be changed on the CMS side, we cannot hard-code the relationship between a {@link ClimateVariableConfigInterface['id']}
 * and a dataset.
 * But we can use the fact that we have available in the CMS the titles for both French and English for every datasets, and we also know we're not going to change their strings often.
 * This file allows to use this fact and keep some flexibility about it but to allowing us to be more precise about the dataset by taking benefit of knowing words that are likely not going
 * to change as a way to identify and map on the code side about a dataset for a variable without any hard-coding other than predictable words in the dataset name for its english translation.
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

