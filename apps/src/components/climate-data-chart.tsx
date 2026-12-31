import React, { useEffect, useMemo, useRef, useState } from 'react';
import Highcharts, {
	numberFormat,
	Options,
	Point,
	Series,
	SeriesArearangeOptions,
	SeriesColumnOptions,
	SeriesLineOptions,
	SeriesOptionsType,
} from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import HighchartsStock from 'highcharts/modules/stock';
import 'highcharts/highcharts-more';
import 'highcharts/modules/exporting';
import 'highcharts/modules/export-data';
import 'highcharts/modules/offline-exporting';
import { sprintf } from "@wordpress/i18n";

import { cn } from '@/lib/utils';
import { ClimateDataProps } from '@/types/types.ts';
import { useLocale } from '@/hooks/use-locale';
import { __ } from '@/context/locale-provider';
import { useAppSelector } from '@/app/hooks';
import { useClimateVariable } from "@/hooks/use-climate-variable";
import appConfig from '@/config/app.config';
import { doyFormatter, formatValue } from '@/lib/format';
import {
	getChartDataOptions,
	getSeriesObject,
	type SeriesOptions,
} from '@/config/chart-config';
import { AveragingType, ClimateVariableInterface } from '@/types/climate-variable-interface';
import { trackGraphExport } from '@/lib/google-analytics';

/*
 * Possible types of value aggregation on the chart. The value aggregation
 * impacts only the value (i.e. popup) shown when hovering the graph, it doesn't
 * impact the graph itself.
 *
 * - INDIVIDUAL_VALUES: The value of each individual point is shown.
 * - PERIOD_AVERAGES: The average of the values of the period is shown (ex:
 *     average over a 30-year period).
 * - PERIOD_CHANGES: The _difference_ between the period average (like
 *     PERIOD_AVERAGES) and a reference period.
 */
const TAB_VALUES = {
	INDIVIDUAL_VALUES: 'individual-values',
	PERIOD_AVERAGES:   'period-averages',
	PERIOD_CHANGES:    'period-changes',
} as const;

type TabValue = typeof TAB_VALUES[keyof typeof TAB_VALUES];

interface Tab {
	value: TabValue;
	label: string;
	enabled: boolean;
}

// necessary for highcharts to show the navigator area at the bottom of the chart
if (typeof HighchartsStock === 'function') {
	HighchartsStock(Highcharts);
}

interface TooltipPoint extends Point {
	series: Series;
	low?: number;
	high?: number;
}

/**
 * Update a Highcharts options object to show "Climate Zone" coloured bands.
 *
 * @param options The Highcharts options object to update.
 */
function addClimateZonePlotBands(options: Options) {
	if (!options.yAxis) {
		return;
	}

	const zones = [
		['4',  0, 2999,  'rgba(201, 0, 0, 0.2)'],
		['5',  3000, 3999,  'rgba(250, 238, 2, 0.2)'],
		['6',  4000, 4999,  'rgba(0, 201, 54, 0.2)'],
		['7A', 5000, 5999,  'rgba(0, 131, 201, 0.2)'],
		['7B', 6000, 6999,  'rgba(20, 0, 201, 0.2)'],
		['8',  7000, 99999, 'rgba(127, 0, 201, 0.2)'],
	];

	const yAxis = options.yAxis as Highcharts.YAxisOptions;
	yAxis.plotBands = zones.map(([zone, from, to, color]) => (
		{
			from,
			to,
			color,
			label: { text: sprintf(__('Climate Zone %s'), zone) }
		}
	)) as Highcharts.YAxisPlotBandsOptions[];

	yAxis.gridLineWidth = 0;
}

/**
 * Return the aggregation tabs to be displayed.
 *
 * @param climateVariable - The displayed climate variable.
 */
function getGraphTabs(climateVariable: ClimateVariableInterface): Tab[] {
	const averagingOptions = climateVariable.getAveragingOptions();
	const isAllYearsAveragingEnabled = averagingOptions.includes(AveragingType.ALL_YEARS);
	const isThirtyYearAveragingEnabled = averagingOptions.includes(AveragingType.THIRTY_YEARS);
	const isReturnPeriod = climateVariable.getClass() === 'ReturnPeriodClimateVariable';

	const allTabs: Tab[] = [
		{
			value: TAB_VALUES.INDIVIDUAL_VALUES,
			label: (isAllYearsAveragingEnabled ? '☒' : '☐') + __('Annual values'),
			enabled: isAllYearsAveragingEnabled,
		},
		{
			value: TAB_VALUES.PERIOD_AVERAGES,
			label: __(isReturnPeriod ? '30-year values' : '30-year averages'),
			enabled: isThirtyYearAveragingEnabled,
		},
		{
			value: TAB_VALUES.PERIOD_CHANGES,
			label: __('30-year changes'),
			enabled: isThirtyYearAveragingEnabled,
		},
	];

	if (climateVariable.getId() === 'msc_climate_normals') {
		// We use `filter` because we want to return an array of tabs.
		return allTabs.filter((tab) => tab.value === TAB_VALUES.INDIVIDUAL_VALUES);
	}

	if (isReturnPeriod) {
		// We filter out the 'individual-values' tab for Return Period.
		return allTabs.filter((tab) => tab.value !== TAB_VALUES.INDIVIDUAL_VALUES);
	}

	return allTabs;
}

/**
 * Return which of the aggregation tab must be selected by default.
 *
 * @param tabs - The tabs available.
 */
function getDefaultActiveTab(tabs: Tab[]): TabValue {
	// By default, we prioritize PERIOD_AVERAGES, if enabled.
	const preferredDefaultTab = tabs.find((tab) => tab.value === TAB_VALUES.PERIOD_AVERAGES);

	if (preferredDefaultTab && preferredDefaultTab.enabled) {
		return preferredDefaultTab.value;
	}

	// Else, we return the first enabled tab, or INDIVIDUAL_VALUES as fallback.
	return tabs.find((tab) => tab.enabled)?.value ?? TAB_VALUES.INDIVIDUAL_VALUES;
}

/**
 * Return all the unique x values of a list of series.
 *
 * Only visible series are considered.
 *
 * @param allSeries - The list of series to consider.
 * @returns The list of unique x values.
 */
function getSeriesXValues(allSeries: Series[]): number[] {
	let xValues: number[] = [];

	allSeries.forEach((series) => {
		// For type checking: we expect the `options` to contain `data`, even
		// if some specific types of series (which we don't use) don't contain
		// `data` in their `options`.
		const options = series.options as (Highcharts.SeriesOptionsType & { data?: number | number[] });
		const rawData = options.data ?? [];

		if (series.visible && Array.isArray(rawData)) {
			rawData.forEach((point) => {
				let xVal: number | null = null;

				if (Array.isArray(point)) {
					xVal = point[0];
				}
				else if (typeof point === 'number') {
					xVal = point;
				}

				if (typeof xVal === 'number' && !isNaN(xVal)) {
					xValues.push(xVal);
				}
			});
		}
	});

	xValues = xValues.filter((value, index, self) => {
		return self.indexOf(value) === index;
	});

	xValues.sort((a, b) => a - b);

	return xValues;
}

const RETURN_PERIOD_PLOTBAND_YEAR_LENGTH = 9;

/**
 * Component to render a chart using Highcharts with climate data.
 */
const ClimateDataChart: React.FC<{
	title: string;
	latlng: L.LatLng;
	featureId: number;
	data: ClimateDataProps;
	scenario: string;
}> = ({
	title,
	latlng,
	featureId,
	data,
	scenario,
}) => {
	const { locale, getLocalized } = useLocale();
	const { climateVariable } = useClimateVariable();
	const decimals = climateVariable?.getUnitDecimalPlaces() ?? 0;
	const { dataset } = useAppSelector((state) => state.map);
	const variableList = useAppSelector((state) => state.map.variableList);
	const chartRef = useRef<HighchartsReact.RefObject>(null);
	const climateVariableId = climateVariable?.getId();
	const climateVariableClass = climateVariable?.getClass();
	const version = climateVariable?.getVersion();
	const unit = climateVariable?.getUnit();
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const isReturnPeriod = climateVariableClass === 'ReturnPeriodClimateVariable';
	// If the navigator shown below the graph is displayed
	const enableChartNavigator = !isReturnPeriod && climateVariableId !== 'msc_climate_normals';
	// If true, the X axis ticks will be shown only where we have data points
	const limitXTicksToData = isReturnPeriod;

	// Aggregation tabs to display
	const tabs: Tab[] = useMemo(() => {
		if (climateVariable == null) {
			return [];
		}

		return getGraphTabs(climateVariable);
	}, [climateVariable]);

	// If we show the aggregation tabs
	const enableTabs = tabs.length > 1;

	// The currently selected tab.
	const [activeTab, setActiveTab] = useState<TabValue>(() => getDefaultActiveTab(tabs));
	const [activeSeries, setActiveSeries] = useState<string[]>([]);
	const [activeChartTooltip, setActiveChartTooltip] = useState<Highcharts.TooltipOptions>({});
	const [activeChartPlotOptions, setActiveChartPlotOptions] = useState<Highcharts.PlotOptions>({});

	// Subtitle displayed info
	const datasetLabel = getLocalized(dataset) ?? '';
	const climateVariableTitle = climateVariable?.getTitle() || variableList?.[0]?.title || '';
	const versionLabel = appConfig.versions.filter((version) => version.value === climateVariable?.getVersion())[0]?.label;

	// Tooltip format value helper
	const valueFormatter = (
		value: number | undefined,
		{ unitOverride, isDelta, isRangeStart }: {
			unitOverride?: string | undefined;
			isDelta?: boolean | undefined;
			isRangeStart?: boolean | undefined;
		} = {}
	) => {
		if (value === undefined) return '';

		isDelta = isDelta === true;
		isRangeStart = isRangeStart === true;
		let actualUnit = typeof unitOverride == 'string' ? unitOverride : unit;

		if (actualUnit?.startsWith('DoY') && !isDelta) {
			const firstDayIsJuly = actualUnit === 'DoY-jul';
			return doyFormatter(value, locale, firstDayIsJuly);
		}

		if (isRangeStart) {
			actualUnit = '';
		}

		return formatValue(value, actualUnit, decimals, locale, isDelta);
	};

	const thresholds = climateVariable?.getThresholds() ?? [];
	const threshold: string = climateVariable?.getThreshold() ?? '';

	// Get the label associated with a given value.
	const getLabelByValue = (value: string): string =>
		(thresholds.length > 0 && value)
			? thresholds.find(t => t.value === value)?.label || ''
			: '';
	// Get the label for the current threshold, or null if not found.
	const thresholdLabel = getLabelByValue(threshold);

	// Tooltip: find closest timestamp for period options
	const findClosetTimestamp = (timestamp: number, data: Record<string, number[]> | undefined) => {
		if (!data) return null;
		const sortedKeys = Object.keys(data)
			.map(Number)
			.sort((a, b) => a - b);
		const validKeys = sortedKeys.filter(key => key <= timestamp);
		return validKeys.length > 0 ? validKeys[validKeys.length - 1] : null;
	};

	// Get chart data options
	const chartDataOptions = useMemo(() => getChartDataOptions(__), [__]);

	// Get series object
	const seriesObject = useMemo<SeriesOptions[]>(() =>
		getSeriesObject(data, version, climateVariableId, climateVariableClass, chartDataOptions),
		[data, version, climateVariableId, climateVariableClass, chartDataOptions]
	);

	// Tooltip formatter for period averages and changes
	const tooltipPeriodFormatter = (x: number, prefix: string, isDelta: boolean, currentActiveSeries: string[]) => {
		// Chart reference
		const chart = chartRef.current?.chart;
		if (!chart) {
			return false;
		}
		// Remove previous plot band
		chart.xAxis[0].removePlotBand('period-plot-band');

		// Get current range
		const currentTimestamp = x;
		const dataKey = prefix + scenario + '_median';
		const dataRecord = data[dataKey];
		if (!dataRecord) {
			return false;
		}

		const timestampKey = findClosetTimestamp(currentTimestamp, dataRecord as Record<string, number[]>);
		if(timestampKey === null) {
			return false;
		}

		// Displayed period
		const tooltipStartYear = new Date(timestampKey).getUTCFullYear();
		let plotBandStartYear = tooltipStartYear;
		const tooltipYearLength = 29;
		let plotBandYearLength = 29;

		if (isReturnPeriod) {
			// Return period uses a different plotband centered on the data point, adapted to its specific chart type
			plotBandYearLength = RETURN_PERIOD_PLOTBAND_YEAR_LENGTH;
			plotBandStartYear -= Math.ceil(plotBandYearLength / 2);
		}

		const tooltipEndYear = tooltipStartYear + tooltipYearLength;
		const plotBandEndYear = plotBandStartYear + plotBandYearLength;

		// Add plot band on period range
		chart.xAxis[0].addPlotBand({
			from: Date.UTC(plotBandStartYear, 0, 1),
			to: Date.UTC(plotBandEndYear, 11, 31),
			id: 'period-plot-band',
			color: 'rgba(51,63,80,0.1)',
		});

		// Tooltip content
		let tooltip = `<b>${tooltipStartYear} - ${tooltipEndYear}`;
		if(prefix === "delta7100_") tooltip += ` (${__('Change from ')} 1971-2000)`;
		tooltip += `</b><br/>`;

		// Iterate on period data
		Object.keys(data)
			.filter((key) => key.startsWith(prefix))
			.forEach((key) => {
				const dataKey = key.replace(prefix, '');

				if(currentActiveSeries.includes(dataKey) === false) return;

				const currentData = data[key];
				if (!currentData || !chartDataOptions[dataKey]) return;

				const recordData = currentData as Record<string, number[]>;
				const timestampData = recordData[timestampKey];
				if (!timestampData) return;

				if (chartDataOptions[dataKey].type === 'arearange') {
					tooltip += `<span style="color:${chartDataOptions[dataKey].color}">&bull;</span> ${chartDataOptions[dataKey].name}: <b>${valueFormatter(timestampData[0], { isDelta, isRangeStart: true })}</b> - <b>${valueFormatter(timestampData[1], { isDelta })}</b><br/>`;
				} else {
					tooltip += `<span style="color:${chartDataOptions[dataKey].color}">&bull;</span> ${chartDataOptions[dataKey].name}: <b>${valueFormatter(timestampData[0], { isDelta })}</b><br/>`;
				}
			});

		return tooltip;
	};

	// Chart tooltips
	const chartTooltips = useMemo(() =>
		() => ({
			[TAB_VALUES.INDIVIDUAL_VALUES]: {
				crosshairs: true,
				shared: true,
				split: false,
				padding: 4,
				formatter: function(this: Point) {
					const points = (this as unknown as { points?: TooltipPoint[] }).points;

					// For MSC Climate Normals variable
					if (climateVariableId === 'msc_climate_normals') {
						return `<b>${months[this.x]}</b><br/>` +
							points?.map((point: TooltipPoint) => {
								const unit = point.series.type === 'column' ? 'mm' : '°C';
								return `<span style="color:${point.series.color}">&bull;</span> ${point.series.name}: <b>${valueFormatter(point.y, { unitOverride: unit })}</b><br/>`;
							}).join('') || '';
					}

					const year = new Date(this.x).getUTCFullYear();
					return `<b>${year}</b><br/>` +
						points?.map((point: TooltipPoint) => {
							if (point.series.type === 'arearange') {
								return `<span style="color:${point.series.color}">&bull;</span> ${point.series.name}: <b>${valueFormatter(point.low, { isRangeStart: true })}</b> - <b>${valueFormatter(point.high)}</b><br/>`;
							} else {
								return `<span style="color:${point.series.color}">&bull;</span> ${point.series.name}: <b>${valueFormatter(point.y)}</b><br/>`;
							}
						}).join('') || '';
				}
			},
			[TAB_VALUES.PERIOD_AVERAGES]: {
				followPointer: true,
				formatter: function (this: Point) {
					return tooltipPeriodFormatter(this.x, '30y_', false, activeSeries);
				},
			},
			[TAB_VALUES.PERIOD_CHANGES]: {
				followPointer: true,
				formatter: function (this: Point) {
					return tooltipPeriodFormatter(this.x, 'delta7100_', true, activeSeries);
				},
			},
		}),
		[climateVariable, locale, decimals, activeSeries]
	);

	// Chart plot options
	const chartPlotOptions = useMemo<() => Record<TabValue, Highcharts.PlotOptions>>(() =>
		() => ({
			[TAB_VALUES.INDIVIDUAL_VALUES]: {
				series: {
					states: {
						hover: {
							enabled: true,
						},
						inactive: {
							enabled: true,
						},
					},
				},
			},
			[TAB_VALUES.PERIOD_AVERAGES]: {
				series: {
					states: {
						hover: {
							enabled: false,
						},
						inactive: {
							enabled: false,
						},
					},
				},
			},
			[TAB_VALUES.PERIOD_CHANGES]: {
				series: {
					states: {
						hover: {
							enabled: false,
						},
						inactive: {
							enabled: false,
						},
					},
				},
			},
		}),
		[]
	);

	// When the list of tabs changes, validate that the active tab is still
	// enabled, else change it to the default tab.
	useEffect(() => {
		setActiveTab((currentActiveTab) => {
			const currentTab = tabs.find((tab) => tab.value === currentActiveTab);

			if (currentTab?.enabled) {
				return currentActiveTab;
			}

			return getDefaultActiveTab(tabs);
		});
	}, [tabs]);

	// Update plot bands when the active tab changes
	useEffect(() => {
		// Chart reference
		const chart = chartRef.current?.chart;
		if (!chart) return;
		// Remove previous plot bands when we change tab
		chart.xAxis[0].removePlotBand('period-plot-band',);
		chart.xAxis[0].removePlotBand('delta-plot-band');

		if(activeTab === TAB_VALUES.PERIOD_CHANGES) {
			// Add plot band for reference period changes
			let plotbandStartYear = 1971;
			let plotbandEndYear = 2000;

			if (isReturnPeriod) {
				// Return period uses a different plotband centered on the data point, adapted to its specific chart type
				plotbandStartYear -= Math.ceil(RETURN_PERIOD_PLOTBAND_YEAR_LENGTH / 2);
				plotbandEndYear = plotbandStartYear + RETURN_PERIOD_PLOTBAND_YEAR_LENGTH;
			}

			chart.xAxis[0].addPlotBand({
				from: Date.UTC(plotbandStartYear, 0, 1),
				to: Date.UTC(plotbandEndYear, 11, 31),
				color: 'rgba(51,63,80,0.05)',
				id: 'delta-plot-band',
			});
		}
	}, [activeTab, isReturnPeriod]);

	// adds visible property to each series
	const filteredSeries = useMemo<SeriesOptionsType[]>(() => {
		const series = (
			seriesObject.map((s) => {
				const baseSeries = {
					...s,
					visible: activeSeries.includes(s.custom?.key) && s.visible,
				};

				switch (s.type) {
					case 'line':
						return baseSeries as SeriesLineOptions;
					case 'arearange':
						return baseSeries as SeriesArearangeOptions;
					case 'column':
						return baseSeries as SeriesColumnOptions;
					default:
						return baseSeries;
				}
			}) || []
		);

		// Remove series without any data (else they would be shown in the
		// legend but not in the chart).
		return series.filter((s) => (s.data?.length ?? 0) > 0);
	}, [activeTab, activeSeries, seriesObject]);

	/**
	 * Callback that can be used in Highcharts options to specify the positions
	 * of the x axis ticks.
	 *
	 * If `limitXTicksToData` is true, the returned positions are only the
	 * x values where we have data points.
	 *
	 * Else, we return undefined to let Highcharts choose the default positions.
	 */
	const tickPositioner = useMemo<Highcharts.AxisTickPositionerCallbackFunction|undefined>(() => {
		if (!limitXTicksToData) {
			return undefined;
		}

		return function() {
			const self = this as Highcharts.Axis;
			const positions = getSeriesXValues(self.chart.series);
			return positions.length > 0 ? positions : [];
		}
	}, [limitXTicksToData]);

	/**
	 * Callback that can be used in Highcharts options to specify the text
	 * of the x axis labels.
	 *
	 * If `isReturnPeriod` is true, the returned text is the return period
	 * of the data point.
	 *
	 * Else, we return undefined to let Highcharts choose the default text.
	 */
	const xLabelFormatter = useMemo<Highcharts.AxisLabelsFormatterCallbackFunction|undefined>(() => {
		if (!isReturnPeriod) {
			return undefined;
		}

		return function() {
			const valueDate = new Date(this.value);
			const startYear = valueDate.getUTCFullYear();
			const endYear = startYear + 29;

			return `${startYear}&nbsp;-<br>${endYear}`;
		}
	}, [isReturnPeriod]);

	// initialize activeSeries state with all leys  from the first tab
	useEffect(() => {
		setActiveSeries(seriesObject.map((s) => s.custom?.key) || []);
	}, [seriesObject]);

	// Initialize activeChartTooltip and activeChartPlotOptions
	useEffect(() => {
		setActiveChartTooltip(chartTooltips()[activeTab]);
		setActiveChartPlotOptions(chartPlotOptions()[activeTab]);
	}, [activeSeries, activeTab, chartTooltips, chartPlotOptions]);

	// Export filename
	const getExportFilename = () => {
		const formatForFilename = (str: string | undefined | null) => {
			return (str !== undefined && str !== null) ? str.toLowerCase().replace(/\s+/g, '-') : '';
		};

		return formatForFilename([
			__(title),
			__(datasetLabel),
			__(climateVariableTitle),
			__(versionLabel),
		].filter(Boolean).join('-'));
	};

	// Chart options
	const chartOptions = useMemo<Options>(() => {
		const options: Options = {
			chart: {
				backgroundColor: 'transparent',
				numberFormatter: function (num) {
					return numberFormat(num, decimals);
				},
				style: {
					fontFamily: 'CDCSans',
				},
				marginTop: 30,
				zooming: {
					type: 'x'
				},
				panning: {
					enabled: true,
					type: 'x'
				},
				panKey: 'shift',
				events: {
					// Draw a visual checkbox on each legend item: the tick
					// shows the series is visible on the chart; the empty box
					// shows it is hidden. Click bubbles through the box and
					// tick to the legend item group's own click handler, so
					// toggling still happens exactly once.
					// @see CLIM-1456
					render: function () {
						const legend = this.legend as Highcharts.Legend & { symbolHeight?: number };
						const allItems = legend?.allItems;
						if (!allItems) return;
						const renderer = this.renderer;
						const symbolHeight = legend.symbolHeight ?? 12;
						const boxX = 17;
						const boxY = Math.max(0, Math.floor(symbolHeight / 2) - 5);
						allItems.forEach((item) => {
							const li = (item as unknown as {
								legendItem?: {
									group?: Highcharts.SVGElement;
									checkboxIcon?: {
										box: Highcharts.SVGElement;
										tick: Highcharts.SVGElement;
									};
								};
							}).legendItem;
							const group = li?.group;
							if (!li || !group) return;
							let cache = li.checkboxIcon;
							// A legend.update() destroys and recreates the
							// item group; the cached nodes then live in a
							// detached parent. Recreate when that happens.
							if (cache && cache.box.element.parentNode !== group.element) {
								cache = undefined;
								li.checkboxIcon = undefined;
							}
							if (!cache) {
								const box = renderer
									.rect(boxX, boxY, 10, 10, 2)
									.attr({
										'stroke-width': 1,
										stroke: '#666',
										fill: '#fff',
									})
									.add(group);
								const tick = renderer
									.path([
										['M', boxX + 2, boxY + 5],
										['L', boxX + 4, boxY + 7],
										['L', boxX + 9, boxY + 2],
									])
									.attr({
										'stroke-width': 1.5,
										stroke: '#111',
										fill: 'none',
									})
									.add(group);
								cache = { box, tick };
								li.checkboxIcon = cache;
							}
							cache.tick.attr({
								visibility: (item as { visible?: boolean }).visible ? 'visible' : 'hidden',
							});
						});
					},
				},
			},
			exporting: {
				filename: getExportFilename(),
				chartOptions: {
					legend: {
						enabled: true,
						align: 'center',
						verticalAlign: 'bottom',
						layout: 'horizontal',
						itemStyle: {
							fontWeight: 'normal',
							color: '#333',
						},
						itemHoverStyle: {
							color: '#000',
						},
					},
					title: {
						text: [
							__(title),
							__(climateVariableTitle),
							__(thresholdLabel),
						].filter(Boolean).join(' - '),
					},
					yAxis: {
						title: {
							text: [
								__(climateVariableTitle),
								__(thresholdLabel),
							].filter(Boolean).join(' - '),
						},
					},
				},
				csv: {
					dateFormat: '%Y-%m-%d',
				},
			},
			navigator: {
				enabled: enableChartNavigator,
				adaptToUpdatedData: true,
				height: 40,
				margin: 30,
			},
			navigation: {
				buttonOptions: {
					enabled: false, // disable highcharts hamburger context menu since we're using our own buttons
				},
			},
			rangeSelector: {
				enabled: false, // disable highcharts range selector, which shows zoom controls and range buttons
			},
			subtitle: {
				text: '',
			},
			title: {
				text: '',
			},
			legend: {
				// Reserve space between the series symbol and the label for the
				// SVG checkbox drawn in chart.events.render below.
				// @see CLIM-1456
				symbolPadding: 24,
				itemHiddenStyle: {
					color: '#cccccc',
					textDecoration: 'none',
				},
			},
			tooltip: activeChartTooltip,
			plotOptions: activeChartPlotOptions,
			xAxis: climateVariableId === 'msc_climate_normals' ? {
				categories: months,
				crosshair: false,
			} : {
				crosshair: false,
				type: 'datetime',
				minPadding: 0,
				maxPadding: 0,
				tickPositioner: tickPositioner,
				labels: {
					formatter: xLabelFormatter,
				}
			},
			yAxis: climateVariableId === 'msc_climate_normals' ? [
				{
					title: {
						text: __('Temperature (°C)'),
						rotation: 270,
						align: 'middle',
						margin: 20,
						style: {
							fontSize: '12px'
						}
					},
					opposite: false,
					labels: {
						align: 'right',
						formatter: function () {
							return Number(this.value).toFixed(0);
						}
					},
				},
				{
					title: {
						text: __('Precipitation (mm)'),
						rotation: -270,
						align: 'middle',
						margin: 20,
						style: {
							fontSize: '12px'
						}
					},
					opposite: true,
					labels: {
						align: 'left',
						formatter: function () {
							return Number(this.value).toFixed(0);
						}
					},
				}
			] : {
				title: {
					text: '',
				},
				opposite: true,
				labels: {
					align: 'left',
					formatter: function () {
						const unit = climateVariable?.getUnit();
						return valueFormatter(Number(this.value), { unitOverride: unit });
					}
				},
			},
			series: filteredSeries.map(series => {
				const baseSeries = {...series};

				// Unless the series already has a `marker`, we define it a
				// default one. This marker is shown only on hover when in the
				// "individual values" tab.
				if ((baseSeries as SeriesLineOptions).marker == null) {
					(baseSeries as SeriesLineOptions).marker = {
						enabled: false,
						symbol: 'circle',
						radius: 6,
						lineWidth: 0,
						opacity: 0.6,
						states: {
							hover: {
								enabled: activeTab === TAB_VALUES.INDIVIDUAL_VALUES,
								lineWidth: 0,
								opacity: 0,
							},
						},
					} as Highcharts.PointMarkerOptionsObject & { opacity?: number };
				}

				if (climateVariableId === 'msc_climate_normals') {
					// Assign yAxis based on series type
					if (series.custom?.key === 'precipitation') {
						return {
							...baseSeries,
							yAxis: 1,
							pointWidth: 20,
							borderWidth: 0,
							zIndex: 0,
						} as SeriesOptionsType;
					} else {
						return {
							...baseSeries,
							yAxis: 0,
							zIndex: 1,
						} as SeriesOptionsType;
					}
				}

				if (series.custom?.key === 'rcp85_enhanced') {
					return {
						...baseSeries,
						marker: {
							enabled: true,
							symbol: 'diamond',
							radius: 12,
							lineWidth: 0,
							opacity: 0.6,
						},
					} as SeriesOptionsType;
				}

				return baseSeries as SeriesOptionsType;
			}),
		};

		if (climateVariableId === 'building_climate_zones') {
			addClimateZonePlotBands(options);
		}

		return options;
	}, [climateVariable, climateVariableId, locale, title, filteredSeries, activeChartTooltip, activeChartPlotOptions]);

	// Export CSV from data
	const exportCsvFromData = (data: Record<string, Record<string, number[]>>): string => {
		// Get all ranges
		const rangesSet = new Set<string>();
		for (const scenario of Object.values(data)) {
			Object.keys(scenario).forEach(period => rangesSet.add(period));
		}
		const sortedRanges = Array.from(rangesSet).sort();

		// Headers
		const headers: string[] = ['DateTime'];
		const scenarioKeys: { key: string; columns: string[] }[] = [];

		for (const scenarioName of Object.keys(data)) {
			const anyValue = Object.values(data[scenarioName])[0];
			if (anyValue.length === 2) {
				headers.push(`${scenarioName}_p10`);
				headers.push(`${scenarioName}_p90`);
				scenarioKeys.push({ key: scenarioName, columns: ['low', 'high'] });
			} else {
				headers.push(scenarioName);
				scenarioKeys.push({ key: scenarioName, columns: ['value'] });
			}
		}

		// Build rows
		const rows = sortedRanges.map(range => {
			const row: (string | number)[] = [range];
			for (const scenario of scenarioKeys) {
				const values = data[scenario.key]?.[range];

				if (!values) {
					// Empty cell
					row.push(...scenario.columns.map(() => ''));
				} else if (scenario.columns.length === 2) {
					// Range -> two values
					row.push(values[0], values[1]);
				} else {
					// Median value
					row.push(values[0]);
				}
			}
			return row;
		});

		// Convert to CSV string
		const csvString = [headers, ...rows]
			.map(row => row.map(cell => `"${cell}"`).join(','))
			.join('\n');

		return csvString;
	};

	const getExportChartOptions = () => {
		const baseOptions: Highcharts.ChartOptions = {
			backgroundColor: '#ffffff'
		};

		if (isReturnPeriod) {
			return {
				...baseOptions,
				width: 1000, // Increased width for better automatic label spacing
			};
		}

		return baseOptions;
	};

	// Export method
	const handleExport = (format: string) => {
		const chart = chartRef.current?.chart;
		if (!chart) return;

		try {
			const exportChartOptions = getExportChartOptions();

			switch (format) {
				case 'pdf':
					chart.exportChartLocal({
						type: 'application/pdf',
					}, {
						chart: exportChartOptions
					});
					break;
				case 'png':
					chart.exportChartLocal({
						type: 'image/png',
					}, {
						chart: exportChartOptions
					});
					break;
					case 'csv':
						{
							// Get the Unit.
							const unit = climateVariable?.getUnit();

							// Update the data array selecting the right Decimals.
							const dataCopy = JSON.parse(JSON.stringify(data));
							for (const key in dataCopy) {
								if (Array.isArray(dataCopy[key])) {
									const isRange = key.includes('_range');
									(dataCopy[key] as (number | string)[][]).forEach((item) => {
										if (item.length > 1) {
											switch (unit) {
												case "DoY":
													item[1] = doyFormatter(Number(item[1]), locale, false);
													break;
												case "DoY-jul":
													item[1] = doyFormatter(Number(item[1]), locale, true);
													break;
												default:
													item[1] = Number(item[1]).toFixed(decimals);
													break;
											}
										}
										if (isRange && item.length > 2) {
											switch (unit) {
												case "DoY":
													item[2] = doyFormatter(Number(item[2]), locale, false);
													break;
												case "DoY-jul":
													item[2] = doyFormatter(Number(item[2]), locale, true);
													break;
												default:
													item[2] = Number(item[2]).toFixed(decimals);
													break;
											}
										}
									});
								}
							}

							if(activeTab === TAB_VALUES.INDIVIDUAL_VALUES) {
								chart.downloadCSV();
							} else {
								const prefixes: string[] = ['30y_', 'delta7100_'];

								// Get only data we want with the rights keys
								const csvData = Object.keys(dataCopy)
									.filter((key) => {
										return prefixes.some((prefix) => key.startsWith(prefix));
									})
									.reduce((acc: Record<string, Record<string, number[]>>, key) => {
										if(key === '30y_observations') return acc;

										const newKey = key.replace('_median', '_p50')
											.replace('_range', '');

										acc[newKey] = Object.fromEntries(
											Object.entries(dataCopy[key] ?? {}).map(([timestamp, value]) => {
												const year = new Date(Number(timestamp)).getUTCFullYear();
												return [`${year} - ${year + 29}`, value as number[]];
											})
										);
										return acc;
									}, {} as Record<string, Record<string, number[]>>);

								const csvString = exportCsvFromData(csvData);

								// Trigger download
								const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
								const link = document.createElement('a');
								link.href = URL.createObjectURL(blob);
								link.setAttribute('download', getExportFilename());
								document.body.appendChild(link);
								link.click();
								document.body.removeChild(link);
							}
						}
						break;
				case 'print':
					chart.print();
					break;
				default:
					console.warn(`Unsupported export format: ${format}`);
			}

			if (climateVariable) {
				trackGraphExport(format, title, chart.series, climateVariable);
			}
		} catch (error) {
			console.error('Export failed:', error);
			alert(__('Export failed. Please try again.'));
		}
	};

	return (
		<div className="climate-chart z-[500] px-3 py-3 sm:px-5 sm:py-5">
			<div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-3">
				<div className="text-left flex-1 min-w-0 pr-16">
					<h2 className="text-xl sm:text-2xl text-cdc-black font-semibold leading-6 sm:leading-7 m-0 break-words">
						{title}
					</h2>
					<p className="text-xs sm:text-sm text-neutral-grey-medium leading-4 sm:leading-5 m-0 break-words">
						{
							[
								__(datasetLabel),
								__(climateVariableTitle),
								__(thresholdLabel),
								__(versionLabel)
							].filter(Boolean).join(' - ')
						}
					</p>
				</div>

				<div className="flex-shrink-0">
					{ climateVariableId !== 'sea_level' && climateVariable?.getLocationModalContent({
						latlng,
						featureId,
						mode: "panel",
						scenario,
					}) }
				</div>
			</div>
			<div className="flex flex-col xl:flex-row xl:justify-between xl:items-center mb-4 gap-3">
				<div className="flex justify-start overflow-x-auto">
					{enableTabs && tabs.map((tab) => (
						<button
							key={tab.value}
							className={cn(
								'text-xs font-semibold uppercase cursor-pointer border py-1 px-2 sm:px-4 transition-colors duration-300 ease-out whitespace-nowrap flex-shrink-0',
								'sm:w-46',
								activeTab === tab.value
									? 'bg-dark-purple text-white border-dark-purple'
									: 'bg-white text-dark-purple border-white ',
								activeTab !== tab.value && tab.enabled ? 'hover:border-dark-purple' : '',
								!tab.enabled && 'opacity-50 cursor-not-allowed'
							)}
							onClick={() => tab.enabled && setActiveTab(tab.value)}
							disabled={!tab.enabled}
						>
							{tab.label}
						</button>
					))}
				</div>
				<div className="flex flex-wrap justify-start xl:justify-end items-center gap-2">
					<span className="text-dark-purple text-xs font-semibold uppercase leading-4 whitespace-nowrap">
						{__('Export')}
					</span>
					<div className="flex flex-wrap gap-1 sm:gap-2">
						{/* The buttons must be <a> elements to work with Google Tag Manager event tracking */}
						<a
							className={cn(
								'text-xs text-cdc-black font-semibold leading-4 tracking-wide py-1 px-2 sm:px-3 border border-soft-purple uppercase cursor-pointer whitespace-nowrap',
								// The next CSS class for Google Tag Manager event tracking
								'chart-export-img'
							)}
							onClick={() => handleExport('pdf')}
						>
							{__('PDF')}
						</a>
						<a
							className={cn(
								'text-xs text-cdc-black font-semibold leading-4 tracking-wide py-1 px-2 sm:px-3 border border-soft-purple uppercase cursor-pointer whitespace-nowrap',
								// The next CSS class for Google Tag Manager event tracking
								'chart-export-img'
							)}
							onClick={() => handleExport('png')}
						>
							{__('PNG')}
						</a>
						<a
							className={cn(
								'text-xs text-cdc-black font-semibold leading-4 tracking-wide py-1 px-2 sm:px-3 border border-soft-purple uppercase cursor-pointer whitespace-nowrap',
								// The next CSS class for Google Tag Manager event tracking
								'chart-export-data'
							)}
							onClick={() => handleExport('csv')}
						>
							{__('CSV')}
						</a>
						<a
							className={cn(
								'text-xs text-cdc-black font-semibold leading-4 tracking-wide py-1 px-2 sm:px-3 border border-soft-purple uppercase cursor-pointer whitespace-nowrap',
								// The next CSS class for Google Tag Manager event tracking
								'chart-export-img'
							)}
							onClick={() => handleExport('print')}
						>
							{__('Print')}
						</a>
					</div>
				</div>
			</div>

			<HighchartsReact
				ref={chartRef}
				highcharts={Highcharts}
				options={chartOptions}
			/>

			{climateVariableId === 'msc_climate_normals' && (
				<p dangerouslySetInnerHTML={{ __html:
						sprintf(
							__(
								'Additional Climate Normals variables are available from the ' +
								'<a href="https://climate-change.canada.ca/climate-data/#/climate-normals" %s>' +
								'Canadian Centre for Climate Services</a> and the ' +
								'<a href="https://climate.weather.gc.ca/climate_normals/index_e.html" %s>' +
								'Government of Canada Historical Climate Data</a> websites.'
							),
							'target="_blank" rel="noopener noreferrer" class="text-dark-purple"',
							'target="_blank" rel="noopener noreferrer" class="text-dark-purple"',
						)
				}}
				/>)}
		</div>
	);
};
ClimateDataChart.displayName = 'ClimateDataChart';

export default ClimateDataChart;
