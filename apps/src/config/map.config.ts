import L from 'leaflet';
import type {
	LatLngTuple,
	LatLngBounds,
	MapOptions,
} from 'leaflet';

interface OwnMapConfigType {
	baseTileUrl: string;
	labelsTileUrl: string;
	landmassFilter: string;
	defaultOpacity: number;
	worldBounds: LatLngBounds;
	bounds: LatLngBounds;
}

export type MapStateOptions =
	Required<
		Pick<
			MapOptions,
			  'center'
			| 'maxZoom'
			| 'minZoom'
			| 'zoom'
		>
	>;

export type MapConfigType =
	& MapStateOptions
	& OwnMapConfigType;

const addCartoApiKeyIfAvailable = (url: string): string => {
	// The API key is obtained from https://carto.com/basemaps/apikey/, and was added as a requirement by CARTO
	// for tile requests in August 2026.
	// They have a free usage limit of 5 million monthly tile requests.
	// To be determined if we would need to find an alternative solution eventually.
	const cartoKey = (window as Window & { CARTO_BASEMAPS_API_KEY?: string }).CARTO_BASEMAPS_API_KEY?.trim();

	return cartoKey ? `${url}?key=${encodeURIComponent(cartoKey)}` : url;
};

const getBaseTileUrl = (): string => {
	const baseUrl = '//cartodb-basemaps-{s}.global.ssl.fastly.net/light_nolabels/{z}/{x}/{y}{r}.png';

	return addCartoApiKeyIfAvailable(baseUrl);
};

const getLabelsTileUrl = (): string => {
	const labelsUrl = '//{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}.png';

	return addCartoApiKeyIfAvailable(labelsUrl);
};

export const DEFAULT_ZOOM = 4;

export const DEFAULT_MIN_ZOOM = 3;

export const DEFAULT_MAX_ZOOM = 11;

export const CANADA_CENTER: LatLngTuple = [
	62.51231793838694,
	-98.48144531250001,
];

export const CANADA_BOUNDS = L.latLngBounds(
	L.latLng(41, -141.1),
	L.latLng(83.6, -49.9),
);

/**
 * World bounds (wider than Canada bounds)
 */
export const WORLD_BOUNDS = L.latLngBounds(
	L.latLng(-60, -180),
	L.latLng(85, 180),
);

export const MAP_CONFIG: MapConfigType = {
	center: CANADA_CENTER,
	bounds: CANADA_BOUNDS,

	// Zoom settings
	zoom: DEFAULT_ZOOM,
	minZoom: DEFAULT_MIN_ZOOM,
	maxZoom: DEFAULT_MAX_ZOOM,

	// Base tiles
	baseTileUrl: getBaseTileUrl(),

	// Labels tiles
	labelsTileUrl: getLabelsTileUrl(),

	// Landmass filter for marine data (transforms green to white)
	landmassFilter: 'saturate(100%) invert(100%) sepia(100%) saturate(0%) hue-rotate(298deg) brightness(100%) contrast(98%)',

	// Opacity settings for overlays
	defaultOpacity: 1.0,

	// World bounds (wider than Canada bounds)
	worldBounds: WORLD_BOUNDS,
};

// SLD definitions to style WMS landmass layer for sea level
// @see: https://docs.geoserver.org/main/en/user/styling/sld/cookbook/lines.html#example-lines-layer
export const SLD_STYLES = {
	LIGHT_GRAY_FILL: `<?xml version="1.0" encoding="UTF-8"?>
<sld:StyledLayerDescriptor version="1.0.0"
	xmlns="http://www.opengis.net/sld"
	xmlns:sld="http://www.opengis.net/sld"
	xmlns:ogc="http://www.opengis.net/ogc"
	xmlns:xlink="http://www.w3.org/1999/xlink"
	xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
	<sld:NamedLayer>
		<sld:Name>CDC:landmass</sld:Name>
		<sld:UserStyle>
			<sld:Title>Light Gray Landmass</sld:Title>
			<sld:FeatureTypeStyle>
				<sld:Rule>
					<sld:PolygonSymbolizer>
						<sld:Fill>
							<sld:CssParameter name="fill">#FAFAF8</sld:CssParameter>
						</sld:Fill>
						<sld:Stroke>
							<sld:CssParameter name="stroke">#EEE0DF</sld:CssParameter>
							<sld:CssParameter name="stroke-width">0.75</sld:CssParameter>
							<sld:CssParameter name="stroke-dasharray">2 2</sld:CssParameter>
						</sld:Stroke>
					</sld:PolygonSymbolizer>
				</sld:Rule>
			</sld:FeatureTypeStyle>
		</sld:UserStyle>
	</sld:NamedLayer>
</sld:StyledLayerDescriptor>`
};

export const LayerNames = {
	LANDMASS: 'landmass',
	HYDROGRAPHY: 'hydrography',
	BOUNDARIES: 'boundaries',
} as const;

export type LayerName = typeof LayerNames[keyof typeof LayerNames];

/**
 * Config for one `L.TileLayer.WMS` the app builds through react-leaflet's
 * `WMSTileLayer`.
 *
 * Each `LayerConfig` needs stable object identity. react-leaflet's
 * `WMSTileLayer` calls `layer.setParams(props.params)` whenever
 * `props.params !== prevProps.params`, and `L.TileLayer.WMS.setParams` calls
 * `redraw()` internally, so a fresh object literal per render reloads the
 * tiles every time. Passing the module constant `LAYER_CONFIGS[key]` straight
 * to `<WMSTileLayer params={LAYER_CONFIGS[key]} />` keeps the same reference
 * across renders and skips that reload.
 *
 * `L.WMSParams` defines `layers` as mandatory. It leaves `SLD_BODY`
 * undeclared, but `L.TileLayer.WMS` forwards unknown keys as WMS query
 * parameters with their case unchanged, which is how `SLD_BODY` reaches
 * GeoServer. `LayerConfig` therefore intersects
 * `L.WMSParams & { SLD_BODY?: string }`.
 *
 * We leave `SLD_BODY` optional because the three layers behave differently
 * on dev. We send the SLD body on `CDC:landmass`: it paints the layer as a
 * light-gray fill, which is what our map wants. Without it, landmass falls
 * back to GeoServer's default `polygon` style, which looks wrong on our
 * map (we verified on dev, 2026-12-15). We omit the SLD body on hydrography
 * and boundaries: each of those two layers has its own registered default
 * style on GeoServer, and we verified on 2026-12-15 that the dev server
 * returns byte-identical tiles for them with or without the landmass-
 * targeting SLD body.
 */
export type LayerConfig = L.WMSParams & { SLD_BODY?: string };

export const LAYER_CONFIGS: Record<LayerName, LayerConfig> = {
	[LayerNames.LANDMASS]: {
		layers: 'CDC:landmass',
		SLD_BODY: SLD_STYLES.LIGHT_GRAY_FILL,
	},
	[LayerNames.HYDROGRAPHY]: {
		layers: 'CDC:lakes-10m-naturalearth-canada-usa-extended',
	},
	[LayerNames.BOUNDARIES]: {
		layers: 'CDC:canada-boundaries',
	},
};
