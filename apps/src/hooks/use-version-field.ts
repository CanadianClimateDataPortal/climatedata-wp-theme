import { useMemo } from 'react';

import { useAppSelector } from '@/app/hooks';
import { useClimateVariable } from '@/hooks/use-climate-variable';
import {
	resolveVersionField,
	type VersionFieldView,
} from '@/lib/clim1508';

/**
 * The version control's view: the user's pick resolved against the current
 * climate variable.
 */
export function useVersionField(): VersionFieldView {
	// The per-field form of `useFigureOutWhatUserHasSelected()`, the hook
	// sketched, commented out, in `emission-scenarios-control.tsx`.
	const picked = useAppSelector(
		(state) => state.whatIsCurrentlySelectedByUser.global.ver,
	);
	const { climateVariable } = useClimateVariable();

	return useMemo(
		() => resolveVersionField(climateVariable, picked),
		[
			climateVariable,
			picked,
		],
	);
}
