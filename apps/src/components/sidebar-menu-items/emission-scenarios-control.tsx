/**
 * Emission scenarios component.
 *
 * A dropdown component that allows the user to select an emission scenario and compare it
 * with another from a secondary dropdown.
 */
import React from 'react';
import { __ } from '@/context/locale-provider';

import { useClimateVariable } from "@/hooks/use-climate-variable";

// components
import { SidebarMenuItem } from '@/components/ui/sidebar';
import { Checkbox } from '@/components/ui/checkbox';
import Dropdown from '@/components/ui/dropdown';
import { useAppDispatch } from '@/app/hooks';
import { clearTransformedLegendEntry } from '@/features/map/map-slice';

import { ClimateDataDataSelectorUrlSearchParams } from '@/lib/clim1508';

// other
import appConfig from "@/config/app.config";

const EmissionScenariosTooltip = () => (
	<div>
		{__('Climate projections are available for multiple emissions scenarios, ranging from lower to higher emissions. ' +
			  'Select from the options available in the dropdown menu to view the climate projection for that emissions scenario.')}
	</div>
);

const EmissionScenariosControl: React.FC = () => {
	const { climateVariable, setScenario, setScenarioCompare, setScenarioCompareTo } = useClimateVariable();
	const dispatch = useAppDispatch();

	const paramsExample = ClimateDataDataSelectorUrlSearchParams.fromUrl(new URL(window.location.href));
	const currentlyInUrl = paramsExample?.toObject();
	const scen = 'ssp370';
	// const { scen, var, th, dataset, ver, } = useFigureOutWhatUserHasSelected()

	console.log('RBx 4\tEmissionScenariosControl climateVariable → URL params', currentlyInUrl);
	/*
RBx 4 `paramsExample.toObject()` looks like:

**`?var=allowance&th=allowance`**:

```json
{
  "id": "wet_days",
  "threshold": "r1mm",
  "scenario": "ssp245",
  "dateRange": [
    "2040",
    "2070"
  ],
  "forecastType": "expected",
  "forecastDisplay": "forecast",
  "interactiveRegion": "gridded_data",
  "version": "cmip6"
}
```
	*/

	const scenarioOptions = appConfig.scenarios.filter((scenario) =>
		climateVariable?.getScenarios()?.includes(scenario.value)
	);

	const handleCompareChange = (value: boolean) => {
		setScenarioCompare(value);

		// Also reset the compareTo scenario if the user unchecks the compare checkbox
		if (!value) {
			setScenarioCompareTo(null);
		}

		// Clear the transformed legend entry
		dispatch(clearTransformedLegendEntry());
	}

	return (
		<SidebarMenuItem>
			<div className="flex flex-col gap-4">
				<Dropdown
					key={climateVariable?.getId()}
					label={__('Emissions Scenarios')}
					tooltip={<EmissionScenariosTooltip />}
					placeholder={__('Select an option')}
					options={scenarioOptions.filter(
						(option) => option.value !== climateVariable?.getScenarioCompareTo()
					) ?? []}
					defaultValue={climateVariable?.getScenario() ?? undefined}
					value={paramsExample?.toObject()?.scenario}
					onChange={setScenario}
				/>

				<div className="flex items-center space-x-2">
					<Checkbox
						id="compare-scenarios"
						className="text-brand-red"
						checked={climateVariable?.getScenarioCompare() ?? false}
						onCheckedChange={handleCompareChange}
					/>
					<label
						htmlFor="compare-scenarios"
						className="text-sm font-medium leading-none cursor-pointer"
					>
						{__('Compare scenarios')}
					</label>
				</div>

				{climateVariable?.getScenarioCompare() && (
					<Dropdown
						key={climateVariable?.getId() + '_compare'}
						options={scenarioOptions.filter(
							(option) => option.value !== climateVariable?.getScenario()
						) ?? []}
						value={climateVariable?.getScenarioCompareTo() ?? undefined}
						onChange={setScenarioCompareTo}
					/>
				)}
			</div>
		</SidebarMenuItem>
	);
};
EmissionScenariosControl.displayName = 'EmissionScenariosControl';

export { EmissionScenariosControl, EmissionScenariosTooltip };
