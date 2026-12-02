import { describe, expect, test } from 'vitest';

import type { TaxonomyData } from '@/types/types';
import {
	findDatasetFromMapUrlParams,
	parseMapOnlyFromMapUrlParams,
} from './index';

const read = (search: string) =>
	parseMapOnlyFromMapUrlParams(new URLSearchParams(search));

describe('parseMapOnlyFromMapUrlParams', () => {
	test.each([
		{
			label: 'both opacities',
			search: 'dataOpacity=50&labelOpacity=80',
			expected: [
				{ key: 'mapData', value: 50 },
				{ key: 'labels', value: 80 },
			],
		},
		{
			// The url-sync hook stores them in this order, whatever the link.
			label: 'the data opacity comes first, whatever the order in the query',
			search: 'labelOpacity=80&dataOpacity=50',
			expected: [
				{ key: 'mapData', value: 50 },
				{ key: 'labels', value: 80 },
			],
		},
		{
			label: 'one opacity',
			search: 'labelOpacity=80',
			expected: [{ key: 'labels', value: 80 }],
		},
		{
			// 0 hides the labels: a value the store accepts.
			label: 'a zero is a value',
			search: 'labelOpacity=0',
			expected: [{ key: 'labels', value: 0 }],
		},
		{
			label: 'an empty value and a word are left out',
			search: 'dataOpacity=&labelOpacity=opaque',
			expected: [],
		},
		{
			label: 'the leading digits of a value count, and no range is applied',
			search: 'dataOpacity=50percent&labelOpacity=150',
			expected: [
				{ key: 'mapData', value: 50 },
				{ key: 'labels', value: 150 },
			],
		},
	])('opacities: $label', ({ search, expected }) => {
		expect(read(search).opacities).toEqual(expected);
	});

	test.each([
		{
			label: 'lat, lng and zoom',
			search: 'lat=45.5&lng=-73.6&zoom=7',
			expected: { lat: 45.5, lng: -73.6, zoom: 7 },
		},
		{
			label: 'the zoom keeps its whole part',
			search: 'lat=45.5&lng=-73.6&zoom=7.9',
			expected: { lat: 45.5, lng: -73.6, zoom: 7 },
		},
		{
			label: 'no zoom',
			search: 'lat=45.5&lng=-73.6',
			expected: null,
		},
		{
			label: 'an empty lat',
			search: 'lat=&lng=-73.6&zoom=7',
			expected: null,
		},
		{
			label: 'a lng that is not a number',
			search: 'lat=45.5&lng=west&zoom=7',
			expected: null,
		},
		{
			label: 'none of the three',
			search: 'var=hottest_day',
			expected: null,
		},
	])('coordinates: $label', ({ search, expected }) => {
		expect(read(search).mapCoordinates).toEqual(expected);
	});

	test.each([
		{ search: 'maskLowSkill=0', expected: false },
		{ search: 'maskLowSkill=1', expected: true },
		{ search: 'maskLowSkill=', expected: true },
		{ search: 'var=s2d_precip_accum', expected: undefined },
	])('low-skill mask visible for "$search": $expected', ({ search, expected }) => {
		expect(read(search).isLowSkillVisible).toBe(expected);
	});
});

describe('findDatasetFromMapUrlParams', () => {
	const first: TaxonomyData = { term_id: 30, title: { en: 'First' } };
	const second: TaxonomyData = { term_id: 31, title: { en: 'Second' } };

	test.each([
		{ label: 'the dataset the query names', search: 'dataset=31', expected: second },
		{ label: 'the leading digits of the id count', search: 'dataset=31st', expected: second },
		{ label: 'the first dataset with no id', search: 'var=hottest_day', expected: first },
		{ label: 'the first dataset with an empty id', search: 'dataset=', expected: first },
		{ label: 'the first dataset with an id that is not a number', search: 'dataset=cmip6', expected: first },
		{ label: 'the first dataset with an id that is not in the list', search: 'dataset=99', expected: first },
	])('$label', ({ search, expected }) => {
		expect(
			findDatasetFromMapUrlParams(new URLSearchParams(search), [first, second]),
		).toBe(expected);
	});

	test('nothing when the list is empty', () => {
		expect(
			findDatasetFromMapUrlParams(new URLSearchParams('dataset=31'), []),
		).toBeNull();
	});
});
