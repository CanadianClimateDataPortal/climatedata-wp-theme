import { describe, expect, test } from 'vitest';

import ClimateVariableBase from '@/lib/climate-variable-base';
import S2DClimateVariable from '@/lib/s2d-climate-variable';
import {
	type ClimateVariableInterface,
	ForecastDisplays,
} from '@/types/climate-variable-interface';
import {
	isForecastDisplayClimatology,
	isForecastDisplayForecast,
	isS2DVariableShownAsClimatology,
	isS2DVariableShownAsForecast,
} from './forecast-display';

const s2dWithNoDisplay = new S2DClimateVariable({
	id: 's2d_precip_accum',
	class: 'S2DClimateVariable',
});

const s2dForecast = new S2DClimateVariable({
	id: 's2d_precip_accum',
	class: 'S2DClimateVariable',
	forecastDisplay: ForecastDisplays.FORECAST,
});

const s2dClimatology = new S2DClimateVariable({
	id: 's2d_precip_accum',
	class: 'S2DClimateVariable',
	forecastDisplay: ForecastDisplays.CLIMATOLOGY,
});

const notS2D = new ClimateVariableBase({
	id: 'hottest_day',
	class: 'ClimateVariableBase',
});

// A link can give a forecast display to a variable that is not S2D, and the
// app stores it with no check against the kind of variable.
const notS2DWithClimatology = new ClimateVariableBase({
	id: 'hottest_day',
	class: 'ClimateVariableBase',
	forecastDisplay: ForecastDisplays.CLIMATOLOGY,
});

/**
 * One row per input: the variable, then the expected answer of each check, in
 * the order of the columns named in `test.each`.
 */
const rows: [
	string,
	ClimateVariableInterface | null,
	boolean,
	boolean,
	boolean,
	boolean,
][] = [
	['no variable', null, false, false, false, false],
	['S2D with no display set', s2dWithNoDisplay, true, false, true, false],
	['S2D set to forecast', s2dForecast, true, false, true, false],
	['S2D set to climatology', s2dClimatology, false, true, false, true],
	['not S2D with no display set', notS2D, true, false, false, false],
	['not S2D set to climatology', notS2DWithClimatology, false, true, false, false],
];

describe('forecast display checks', () => {
	test.each(rows)(
		'%s',
		(
			_label,
			climateVariable,
			displayIsForecast,
			displayIsClimatology,
			s2dShownAsForecast,
			s2dShownAsClimatology,
		) => {
			expect(isForecastDisplayForecast(climateVariable)).toBe(displayIsForecast);
			expect(isForecastDisplayClimatology(climateVariable)).toBe(displayIsClimatology);
			expect(isS2DVariableShownAsForecast(climateVariable)).toBe(s2dShownAsForecast);
			expect(isS2DVariableShownAsClimatology(climateVariable)).toBe(s2dShownAsClimatology);
		},
	);
});
