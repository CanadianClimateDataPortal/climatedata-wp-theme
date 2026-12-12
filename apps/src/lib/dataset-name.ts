/**
 * This is an illustration of how we could take the contents from WordPress
 * for a dataset and map to a symbol in the code based on the data from the API.
 */

const DATASET_NAMES_LIST = {
  CLIMATE_NORMALS: 'CLIMATE NORMAL',
  MARINE_CLIMATE_PROJECTIONS: 'MARINE CLIMATE PROJECTION',
  /** Seasonal to Decadal */
  S2D: 'SEASONAL DECADAL',
  /** Statistically Downscaled Global Climate Projections */
  SDGCP: 'STATISTICALLY DOWNSCALED CLIMATE PROJECTION',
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
    /seasonal/i,
    /decadal/i,
  ].every((r) => r.test(input));

export const checkForDatasetIsClimateNormals = (
  input: string,
): input is DatasetNamesType['CLIMATE_NORMALS'] =>
  [
    /climate/i,
    /normal/i,
  ].every((r) => r.test(input));

export const checkForDatasetIsMarineClimateProjection = (
  input: string,
): input is DatasetNamesType['MARINE_CLIMATE_PROJECTIONS'] =>
  [
    /marine/i,
    /climate/i,
    /projection/i,
  ].every((r) => r.test(input));

export const checkForDatasetStatisticallyDownscaledClimateProjection = (
  input: string
): input is DatasetNamesType['SDGCP'] =>
  [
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

