import React from "react";
import { __ } from '@/context/locale-provider';
import { useClimateVariable } from "@/hooks/use-climate-variable";
import { useVersionField } from "@/hooks/use-version-field";
import { useAppDispatch } from "@/app/hooks";
import { userPickedField } from "@/features/what-is-currently-selected-by-user";

import { SidebarMenuItem } from "@/components/ui/sidebar";
import Dropdown from "@/components/ui/dropdown";
import appConfig from "@/config/app.config"

const VersionsTooltip = () => (
	<div>
		{__('Climate datasets are updated regularly meaning that more than one version may be available. ' +
				'The most recent version is selected by default, but you can switch between versions by clicking on the options in the dropdown menu.')}
	</div>
);

/**
 * Versions dropdown component.
 */
const VersionsDropdown: React.FC = () => {
	const { climateVariable, setVersion, setScenarioCompare, setScenarioCompareTo } = useClimateVariable();
	const field = useVersionField();
	const dispatch = useAppDispatch();

	// The parent shows this control only when versions apply; this guard
	// keeps it hidden if it is rendered anywhere else.
	if (field.view === 'not-applicable') {
		return null;
	}

	const options = appConfig.versions.filter((version) =>
		field.options.includes(version.value)
	);

	const handleChange = (value: string) => {
		dispatch(userPickedField({
			field: 'ver',
			value,
		}));

		const isShownVersion = value === field.value;

		setVersion(value);

		// Selecting the version already shown as selected is a selection intent
		// (see `captureSelectionIntent`), not a change, so the scenario
		// comparison stays.
		if (isShownVersion) return;

		// Also reset compare scenarios checkbox
		setScenarioCompare(false);
		setScenarioCompareTo(null);
	};

	return (
		<SidebarMenuItem>
			<Dropdown
				key={climateVariable?.getId()}
				label={__('Versions')}
				options={options}
				value={field.value}
				onChange={handleChange}
				tooltip={<VersionsTooltip />}
			/>
		</SidebarMenuItem>
	);
}

export {
	VersionsDropdown, VersionsTooltip
};
