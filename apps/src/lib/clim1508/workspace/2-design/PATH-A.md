Source: the Path A analysis plan, a working draft of 2026-12-04 (a working folder outside the repos).
Snapshot date: 2026-12-04 for the copy. This is a live document, last updated 2026-12-07.
Trimmed: vault frontmatter and draft notes cut; "not yet adopted" cut (Path A is current); AD-3, AD-4 marked current; AQ-1 states EDGE-2 as the target; the earlier working codes cut.

# CLIM-1508 Path A

This is a live document. Update it session after session, when a field moves to Path A or when a
question below closes. The other live documents are STATUS.md and PICTURE-CLIM-1508.md (in 1-start), and
FIELD-STATES.md (in 3-fields).

Codes in this document use the prefix `A`, for Path A: AC- (contract), AD- (decision), AQ- (open
question). Their numbers belong to this document only. Section 11 maps them to the codes of
CONFIRMED-CODES.md (in 4-boundaries).

## Summary

This document describes Path A, the design that CLIM-1508 follows: explicit picks in a selection
slice, resolved per field by a pure function, with version as the worked field.

Ticket: TICKET-CLIM-1508.md (in 4-boundaries). Boundaries: CONFIRMED-CODES.md (in 4-boundaries).

The Map app shows a sidebar of fields: version, scenario, threshold, frequency, region, and others.
(The Download app shares some of them, but Download is out of scope: OUT-3.) For each field, the app has to answer three questions:

1. Did the person choose a value?
2. If not, what is the default?
3. Does the field apply to the current climate variable at all?

Today the answers are mixed together inside one object, the `climateVariable` instance, and every component
works them out again, each in its own way.

CLIM-1508 separates them. The plan has three parts:

- One Redux slice holds only what the person explicitly selected.
- A pure function computes the resolved value: the default, with the explicit pick on top.
- The same function decides whether the field is shown at all.

Each component then receives a ready value and a visibility, and computes nothing itself.

The branch holds the sketch of this design, plus one worked field: **version** (`ver`). The worked field
is an illustration of the target shape, not the complete solution.

## How to read this document

- Check out branch `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A` in `frontend/repo`. It starts from
  `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`.
- Every code path below is relative to `frontend/repo/apps/src/`.
- Committed sketch: the commits of `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`, up to and including "CLIM-1508: Manual run". Section 4 marks which file belongs to which.
- The worked example in section 5 and this workspace folder are the '`CLIM-1508: SPIKE Path-A`' self-contained commit
  (full subject: "CLIM-1508: SPIKE Path-A selection store, version field and workspace"). Refer to it
  by that identifier, not by its hash. Renoir pushes it to the private `binscratch` remote.
- Versions in use: React 18.3.1, Redux Toolkit 2.5.0, react-redux 9.2.0, TypeScript 5.7 in `strict` mode,
  Radix UI `Select` behind our `components/ui/dropdown.tsx`.

## 1. Words used in this document

| Word | Meaning |
|---|---|
| Field | One value the person can select, to choose the data or to change what the map displays, and the URL parameter that carries it: `ver`, `scen`, `th`, `freq`, `region`, `lat`, and so on. Most fields have a sidebar control. `lat`, `lng`, `zoom` and `avg` have none in the Map. The URL names live in `lib/url-params/param-names.ts`. The scope is AD-8. |
| Climate variable | The data the map shows, such as "Wet Days". Its configuration (options, defaults, rules) comes from `config/` and WordPress. In code it is an instance of a class from `lib/climate-variable-base.ts` and its subclasses, reached with `useClimateVariable()`. |
| Pick | A value the person explicitly chose for a field: in the sidebar, or through the URL they opened. |
| Default | The value a field shows when nothing was picked. The climate variable decides it. |
| Resolved value | What the field shows: the pick if it applies, otherwise the default. |
| Applicable | Whether a field exists at all for the current climate variable. Example: version does not apply to S2D. |
| Layer 1 / Layer 2 | Layer 1 is what the person explicitly selected. Layer 2 is what is currently resolved. These terms come from the header comment of `features/what-is-currently-selected-by-user.ts`. |

## 2. The problem in today's code

### 2.1 One object holds three different things

`store/climate-variable-slice.ts` keeps `state.climateVariable.data`, one configuration object per
climate variable. It holds three kinds of value at once:

- **What the variable offers**: `versions`, `thresholds`, `scenarios`, `defaultDateRange`, and so on.
- **What the person picked**: `updateClimateVariable` spreads `{ version }`, `{ scenario }` and similar
  values into that same object.

  ```ts
  // store/climate-variable-slice.ts
  updateClimateVariable: (state, action) => {
  	state.data = { ...state.data, ...action.payload };
  },
  ```
- **Values carried over from the previous variable**: when the person switches variable,
  `selectClimateVariable` in `context/climate-variable-provider.tsx` (about lines 398 to 596) copies
  every previous value that is still valid into the new object, one field at a time.

Once a value is in that object, nothing records where it came from: the person, the URL, or a carry-over.

### 2.2 Getters return "the pick or the default", and the source is lost

The class getters read the stored value and fall back to a default:

```ts
// lib/climate-variable-base.ts
getVersion(): string | null {
	return this._config.version || this.getVersions()?.[0] || null;
}
getThreshold(): string | null {
	return this._config.threshold || this._config.thresholds?.[0]?.value || null;
}
```

A component that calls `getVersion()` cannot tell whether the person chose that version or the app
defaulted to it.

### 2.3 The code works around the missing information

Several pieces exist only to recover "did the person choose this?", each for one field:

- `dateRangePicked` and `opacityPicked`.
- `captureSelectionIntent` (`lib/capture-selection-intent.ts`). Radix `Select` does not fire
  `onValueChange` when the person re-picks the value already shown. This helper records that re-pick.
- The URL writer `addClimateVariableParamsToUrl` (`lib/url-params/build-map-url-params.ts`) compares each
  value with its default to decide whether to write it.

### 2.4 Components compute fallbacks and visibility inline

Examples:

```tsx
// components/sidebar-menu-items/versions-dropdown.tsx (before)
value={climateVariable?.getVersion() ?? undefined}

// components/sidebar-menu-items/frequencies-dropdown.tsx
const defaultValue = climateVariable?.getFrequency() ?? getDefaultFrequency(frequencyConfig, section);

// components/sidebar-inner-projection.tsx (before)
const showVersionDropdown = (climateVariable?.getVersions()?.length ?? 0) > 0;
```

EDGE-1, confirmed by Renoir on 2026-12-01 (CONFIRMED-CODES.md (in 4-boundaries), EDGE), states the
general rule: "When another field changes, a field can become absent, disabled, or change shape. This holds for any
field. [...] Today each field is hidden, disabled, or given its applicable values by hand, in varied ways,
and the steps are unclear."

## 3. Target design

### 3.1 Two layers, plus visibility

```
                 events                                  reads
 person picks ──► userPickedField ─┐
 URL at load  ──► initial state  ──┼─► LAYER 1  whatIsCurrentlySelectedByUser
                                   │     (explicit picks only, no fallback)
                                   │            │
                                   │            ▼
 climate variable (class) ─────────┴─► resolveXxxField(variable, pick)   ◄── pure function, unit tested
   options, defaults, validation        LAYER 2: { view, value, options }
                                                │
                                                ▼
                                        useXxxField()  (React hook)
                                                │
                              ┌─────────────────┴────────────────┐
                              ▼                                  ▼
                   parent: show or hide the field     control: value={field.value}
```

### 3.2 What each part owns

| Part | Owns | Does not own |
|---|---|---|
| Climate variable class | The options, the defaults, the validation rules for each field | The state of what is selected (the target state; see section 6) |
| Layer 1: the slice `whatIsCurrentlySelectedByUser` | The values the person explicitly chose, in groups `global` (data fields) and `map` (map position, region). Under AD-8 and AD-10, `map` also holds `avg` and the display fields `dataVal`, `clr`, `clrType`, `maskLowSkill`, `dataOpacity` and `labelOpacity`. The type at HEAD holds only `lat`, `lng`, `zoom` and `region` | Any fallback or default. Whether a field applies. |
| Layer 2: one resolver per field | The resolved value, the options, and the view: `not-applicable`, `defaulted` or `selected`. That three-state view describes the `ver` code at HEAD. AD-7 changes it: the selection is kept apart from the field state, and disabled is one of the field states | Storage. It is computed (AD-6). |
| Hook per field | Connecting layer 1 and the variable to the resolver, memoized | Logic. It only connects. |
| Component | Rendering `value` and `options`; reporting the pick | Fallbacks, visibility rules |

### 3.3 Contracts

These are the rules the code is built on:

- **AC-1** Layer 1 never stores a fallback.
- **AC-2** The slice's reducers only react to actions. They never read the state of another slice. This
  keeps the slice movable later. It is stated in the extraction-contract comment of the slice file.
- **AC-3** A value in the URL counts as a pick. What is in the URL was chosen.
- **AC-4** `var` and `dataset` are mandatory, and they are always present in the URL. When the URL lacks
  them, the existing bootstrap resolves them and writes them (`traces.ts`, trace 1).
- **AC-5** The resolver is a pure function. Same inputs, same output. Its tests run without React.
- **AC-6** A component receives one resolved value. The `defaultValue` + `value` pair that appears in the
  sketch was an illustration only (Renoir, 2026-12-04). A controlled Radix `Select` ignores
  `defaultValue`, and `ui/dropdown.tsx` does not pass it on.

## 4. Map of the code on the branch

All paths are under `apps/src/`.

| File | Role | State |
|---|---|---|
| `features/what-is-currently-selected-by-user.ts` | Layer 1, the slice. Its header comments state the model, the open questions and the contracts. | Committed sketch; the spike adds the `ver` binding |
| `app/store.ts` | Registers the slice as `whatIsCurrentlySelectedByUser` | Committed |
| `lib/clim1508/climate-variable-map.ts` | The URL vocabulary: the descriptor table and `ClimateDataDataSelectorUrlSearchParams` (`fromUrl`, `fromConfig`, `toParamObject`, ...). It also holds the layer 1 types `UserInterfaceVisibleGlobal`, `UserInterfaceVisibleMap` and `UserSelectedValue`. | Committed |
| `lib/clim1508/README.md` | The entry point of this folder: read order, folder map, field status. The vocabulary charter is now `workspace/2-design/URL-VOCABULARY.md` | Rewritten 2026-12-04 |
| `lib/clim1508/traces.ts` | A checklist of every path the selection takes (open, change, back and forward, share, switch, validate), with where each is handled today | Comments only, updated in the '`CLIM-1508: SPIKE Path-A`' self-contained commit |
| `lib/clim1508/resolve-version-field.ts` | Layer 2 for `ver` | Spike commit (new file) |
| `lib/clim1508/resolve-version-field.test.ts` | 10 unit tests for the resolver | Spike commit (new file) |
| `lib/clim1508/index.ts` | Re-exports | Spike adds one line |
| `hooks/use-version-field.ts` | The hook for `ver` | Spike commit (new file) |
| `components/sidebar-inner-projection.tsx` | Reads the version visibility from the resolver | Spike (one line changed) |
| `components/sidebar-menu-items/versions-dropdown.tsx` | Renders the resolved value and reports the pick | Spike |
| `components/sidebar-menu-items/emission-scenarios-control.tsx` | Renoir's illustration of the component contract. It reads `window.location` during render, so it is known to be broken. | Committed illustration; do not use as a model |
| `context/climate-variable-provider.tsx`, `store/climate-variable-slice.ts` | Existing code, plus introspection comments and `console.log` (prefixed `RBx`) | Committed debug material; to be removed before any pull request |

## 5. Worked example: the version field (`ver`)

Version was chosen because it shows both halves at once:

- **Value:** it has options and a default.
- **Visibility:** it is EDGE-1's own absent example. Version does not apply to S2D, and it applies only
  when the variable has versions.

It has no app-specific default, unlike frequency, and no open classification, unlike region.

### 5.1 Layer 1: the slice entry

```ts
// features/what-is-currently-selected-by-user.ts (simplified)

// The event: "the person picked a value for this field".
export const userPickedField = createAction<{
	field: keyof UserInterfaceVisibleGlobal;
	value: string;
}>('whatIsCurrentlySelectedByUser/userPickedField');

const slice = createSlice({
	name: 'what-is-currently-selected-by-user',
	// Lazy initial state: a `?ver=` in the URL is a pick (AC-3), read once at store start-up.
	initialState: () => ({
		...initialState,
		global: { ...initialState.global, ver: readPickedVersionFromUrl() },
	}),
	reducers: {}, // no reducers of its own (AC-2)
	extraReducers: (builder) => {
		builder.addCase(userPickedField, (state, action) => {
			state.global[action.payload.field] = action.payload.value;
		});
		// A step reset in Download clears the version, so it clears the pick too.
		builder.addCase(updateClimateVariable, (state, action) => {
			if (action.payload && 'version' in action.payload && action.payload.version == null) {
				state.global.ver = null;
			}
		});
	},
});
```

| Event | What happens to `global.ver` |
|---|---|
| The person picks a version, including a re-pick of the version already shown | set to the value |
| The page opens with `?ver=cmip5` | set to `cmip5` at store start-up |
| A Download step reset clears the version | cleared (`null`) |
| The person switches variable | cleared when the new variable does not keep the picked version, by a `setClimateVariable` case in the slice (commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick when the new variable does not keep it"). Other fields do not do this yet (see AQ-1 in section 7) |

Why not a silent listener on `updateClimateVariable`: the URL load goes through `setClimateVariable`, and
`setVersion` returns early (`context/climate-variable-provider.tsx`, about line 746) when the value equals
the stored one, so a re-pick would be missed. For `ver`, the binding question is closed: a lazy initial
state reads the URL once, and the control dispatches `userPickedField`.

### 5.2 Layer 2: the resolver

```ts
// lib/clim1508/resolve-version-field.ts (simplified)
export type VersionFieldView =
	| { view: 'not-applicable' }                               // field is hidden
	| { view: 'defaulted'; value: string; options: string[] }  // shows the default
	| { view: 'selected'; value: string; options: string[] };  // shows the person's pick

export function resolveVersionField(variable, picked): VersionFieldView {
	const options = variable?.getVersions() ?? [];
	if (variable === null || options.length === 0) {
		return { view: 'not-applicable' };
	}
	const inEffect = variable.getVersion() ?? options[0];
	if (picked !== null && picked === inEffect) {
		return { view: 'selected', value: picked, options };
	}
	return { view: 'defaulted', value: inEffect, options };
}
```

Under AD-7 this view must change. It must keep the selection apart from the field state, and disabled
must be one of the field states.

Why `selected` compares with `getVersion()` (AD-3): the class still holds the version in effect, and the
map reads it from there. If the resolver trusted the pick alone, the dropdown and the map could show
different versions. One case: the person picks cmip5, switches to a Station variable (no versions), then
switches back. The first build of the spike had exactly this bug, and this rule fixed it. The class has dropped the version, while layer 1 held cmip5. Under EDGE-2 layer 1 must not hold it: the pick is cleared when the field becomes absent, and it does not come back later. The commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick when the new variable does not keep it" does this for `ver` (AQ-1). So for now, `selected`
means "picked by the person, and currently in effect", and the value shown always equals what the map uses.
When the class stops holding the selection, the check becomes `options.includes(picked)` and the default
becomes `options[0]`.

### 5.3 The hook

```ts
// hooks/use-version-field.ts
export function useVersionField(): VersionFieldView {
	const picked = useAppSelector((state) => state.whatIsCurrentlySelectedByUser.global.ver);
	const { climateVariable } = useClimateVariable();
	return useMemo(() => resolveVersionField(climateVariable, picked), [climateVariable, picked]);
}
```

The selector returns a primitive (a string or `null`), so React-Redux compares it by value, and a
component re-renders only when the pick changes. The sketch above uses an inline selector, as the hook
does today; the convention is a named `select*` function in the slice file (BRIEF.md fact 12, AQ-15). This hook is the per-field form of the hook sketched,
commented out, in `emission-scenarios-control.tsx` (`useFigureOutWhatUserHasSelected()`).

### 5.4 The components, before and after

Visibility, in `components/sidebar-inner-projection.tsx`:

```diff
- const showVersionDropdown = (climateVariable?.getVersions()?.length ?? 0) > 0;
+ const showVersionDropdown = useVersionField().view !== 'not-applicable';
```

The value, in `components/sidebar-menu-items/versions-dropdown.tsx`:

```diff
+ const field = useVersionField();
+ const dispatch = useAppDispatch();
+ if (field.view === 'not-applicable') return null;   // after all hooks

  const options = appConfig.versions.filter((version) =>
-   climateVariable?.getVersions()?.includes(version.value)
+   field.options.includes(version.value)
  );

  const handleChange = (value: string) => {
+   dispatch(userPickedField({ field: 'ver', value }));
-   const isShownVersion = value === climateVariable?.getVersion();
+   const isShownVersion = value === field.value;
    setVersion(value);            // still called: the class still holds the version (see AQ-3)
    ...
  };

- value={climateVariable?.getVersion() ?? undefined}
+ value={field.value}
```

The component no longer computes a fallback. It keeps a defensive `return null` when the view is
`not-applicable`; the parent decides visibility.

## 6. Decisions taken

| Code | Decision | Who, when |
|---|---|---|
| AD-1 | The `climateVariable` class keeps everything that describes the variable: choices, defaults, validation. Only the state of what is selected moves out. Consistent with CON-2 and OUT-1. | Renoir, 2026-12-04 |
| AD-2 | A URL value counts as a pick. `var` and `dataset` are mandatory. (AC-3, AC-4) | Renoir, 2026-12-04 |
| AD-3 | During the transition, `selected` means "picked and in effect", so the control and the map never disagree. This is the display rule while the class still holds the value in effect. The target rule for the store stays EDGE-2 (see AQ-1). | Spike, 2026-12-04. Renoir to confirm |
| AD-4 | `defaultValue` as a component prop was an illustration only. The component gets one resolved value. (AC-6) | Renoir, 2026-12-04. Renoir to confirm |
| AD-5 | The class hierarchy is not reworked (OUT-1), and no URL parameter changes (OUT-5). The four-component first cut (`FrequencySelect`, `VersionsDropdown`, `InteractiveRegionSelect`, `ColourSchemeDropdown`) was relayed from Renoir on 2026-12-04. STATUS.md SQ-1 was withdrawn on 2026-12-07, and the order now comes from step 1 of STATUS.md "Next step". | Renoir, 2026-12-04, relayed |
| AD-6 | Path A computes layer 2 per field with a pure resolver; it is never stored. Closes AQ-4. | Spike, 2026-12-04. Renoir to confirm |
| AD-7 | Each field has two separate parts. The selection holds only what the person picked. The field state holds whether the control is hidden, visible and disabled, or visible and enabled, plus the fallback value. Disabled is a state to support. The `ver` example of section 5 mixes them in one three-state view (`not-applicable`, `defaulted`, `selected`). AD-7 changes that. | Renoir, 2026-12-07 |
| AD-8 | "Path A" names the way to implement, not a subset of fields. Its scope is every field the person can select, to choose the data or to change what the map displays. At the end of the ticket, every such field is described in `UserInterfaceVisibleGlobal` or `UserInterfaceVisibleMap`, with a clear way to read its control state and visibility, its fallback and its pick. `lat`, `lng`, `zoom` and `avg` are in scope, in the Map group. `period` is not a field: it is a legacy URL input that sets `dateRange`, and it is described under `dateRange`. | Renoir, 2026-12-07 |
| AD-9 | Every field that has a control keeps its state and value: whether the person picked it or it is the default, and whether it is visible, like the other fields. This applies to `dataVal`, `clr`, `clrType`, `maskLowSkill`, `dataOpacity` and `labelOpacity`. | Renoir, 2026-12-07 |
| AD-10 | The six fields of AD-9 go in the Map group (`UserInterfaceVisibleMap`), not Global. They are not about which data is displayed, but about how the map displays it. | Renoir, 2026-12-07 |
| AD-11 | `captureSelectionIntent` is in scope, and the ticket brings it back to its original goal: a signal in the code that the person chose a value. Today it is a workaround. Each control gets its shown value from the getter (`value={getX()}`), so a pick of the shown value fires no change event. The intended shape is that each control receives the fallback and the pick separately (in React terms, a default and a value), done right for each kind of control, so the signal comes from the control itself. Once a control shows its fallback as a default and keeps the pick apart, a pick of the shown value that fires no event is acceptable (Renoir, 2026-12-07). Until every control works that way, the code still needs the signal to know when the person selected something. So `captureSelectionIntent` is a bridge: it stays, fixed for keyboard input and extended to checkboxes and sliders, until each control is converted, then it goes away. How the work is split into tickets is decided with the ticket split. Known constraints: React 18.3.1 warns when a native input switches between uncontrolled (`value` undefined) and controlled. Whether the Radix controls behave the same is not verified. Radix Select 2.1.5, like a native `select`, fires no change event when the person picks the value already selected. The capture listens to `onPointerUp` only, so keyboard picks are missed (AQ-10). Checkboxes and sliders have no capture. | Renoir, 2026-12-07 |

Note on AD-10, not a decision: `dataVal` switches the shown values between `absolute` and `delta`, so it
sits closest to the data side. The placement is Renoir's call, recorded as given.

None of AD-7 to AD-10 changes how or where the existing checks are made. They give a simpler, uniform
way to read the answers. FIELD-STATES.md (in 3-fields) lists, per field, where the code decides each
answer today.

## 7. Open questions

| Code | Question | Why it matters |
|---|---|---|
| AQ-1 | How and where does the store delete a pick that the current variable no longer accepts? | Decided (Renoir, 2026-12-05), matching EDGE-2 and REQ-8 step 4: the pick is cleared when the field becomes absent or its value invalid. It is dropped from the store, the selection slice included, and from the URL. It is not kept and not restored later. Keeping the pick is a bug, not a transition rule. Done for `ver`: the commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick when the new variable does not keep it" adds a `setClimateVariable` case in the slice that clears `global.ver` when `payload.version` differs from the pick, with 7 tests. Still open: a URL `?var=<S2D>&ver=cmip5` lands unchecked in `_config.version` at load (Q-307), and the same clearing for the other fields is not done. A general deletion needs the class's `getVersions()`, because 44 of 58 configs carry no `versions` list. A reducer would have to import the class factory (`createClimateVariable` in the provider), or the deletion must run where the instance exists: a listener middleware, or the provider. A first attempt that read the config list was wrong and was removed. |
| AQ-2 | What shape does the pick action take for the other fields? | `userPickedField` only addresses `global` fields with a string value. It cannot reach `region` (in `map`), colour scheme (no slot yet), or an un-pick (needed by `cmp`). It also accepts `dataset`, which the `setDataset` listener already maintains. |
| AQ-3 | Where is the pick recorded: in each control, or once in the setter? | Today a pick writes twice: `userPickedField` and `setVersion`. Another control of the same field (the Download step `components/download/ui/version-download-fields.tsx`) calls `setVersion` only. Recording the pick inside `setVersion`, before its early return, would cover every control. |
| AQ-4 | Is layer 2 stored or computed? | Closed by AD-6. |
| AQ-5 | A field the person did not pick: absent, or `null`? | Open, see STATUS.md SQ-3. |
| AQ-6 | Back and forward navigation. Parked: STRETCH-2, a follow-up PR, not CLIM-1508. | Layer 1 reads the URL once. `popstate` is not handled, today or in the spike (`traces.ts`, trace 6). |
| AQ-7 | An invalid `?ver=` (a version the variable does not offer) | `hooks/use-url-sync.ts` copies `ver` without checking it, while it does check frequency. The map and the dropdown then show a value that is not among the options. This existed before the spike; a test records it. Example: `?var=snow_days&ver=cmip5`. Renoir's answer to Q-307 (2026-12-02): no new validity check on URL values, OUT-5 holds. So a fix stays out of scope unless he reopens it. |
| AQ-8 | The hook's name | `useFigureOutWhatUserHasSelected` names layer 1, but it returns layer 2. The spike uses one hook per field. |
| AQ-9 | Does AC-3 hold across a reload? | Not yet. Today the URL writer (`addClimateVariableParamsToUrl`) writes any `version` stored in the config, and that includes a version carried over from the previous variable or derived from the scenario. After a reload, such a value reads as a pick. AC-3 holds across a reload only once the writer writes layer 1, or once nothing but picks reaches `_config.version`. A future writer that leaves out `defaulted` values would also drop carried-over values. Fixing this means writing layer 1 into the URL writer. Whether OUT-5 (no new parameter, no change of order) also covers the write rules is for Renoir; see STATUS.md SQ-6. |
| AQ-10 | A keyboard re-pick of the shown value | `captureSelectionIntent` listens to `onPointerUp` only. When the person presses Enter on the value already shown, nothing records the pick. SCOPE-3 requires that keyboard use does not get worse. This spike does not make it worse, but it does not record that case either. |
| AQ-11 | Tests for the slice | The resolver has 10 tests. The slice has 7, all for its `setClimateVariable` case (`features/what-is-currently-selected-by-user.test.ts`, added by the "(1)" commit). Its `setDataset`, `userPickedField` and `updateClimateVariable` cases and its URL initial state have no test of their own. |
| AQ-12 | `var` and `dataset` at start-up | The slice's initial state sets `var: ''` and `dataset: ''`, while SELECTION-STORE-SHAPE.md says they are always present. |
| AQ-13 | Sketch comments that no longer match | Three comments in `features/what-is-currently-selected-by-user.ts` no longer match the code: "never needs to know this slice exists" (VersionsDropdown now imports from it), "absent, never `null`" (the code uses `null`), and the `FieldView` sketch's `defaulted` without a value. |
| AQ-14 | Small spike notes | J-5 to J-7 are defined in `workspace/1-start/PICTURE-CLIM-1508.md`. J-5: the action type prefix (`whatIsCurrentlySelectedByUser/`) differs from the slice name (`what-is-currently-selected-by-user`). J-6: a version picked in Download (which calls `setVersion` only) resolves as `defaulted`; the value is right. J-7: `VersionsDropdown` keeps `React.FC`, left as is under ADR-0002. |
| AQ-15 | The version field's selector | Add `selectPickedVersion` to the slice and use it in `useVersionField`, per the named-selector convention. |

Field-specific questions for the next fields:

- `freq`: the default depends on the app (`getDefaultFrequency(config, section)`), so the resolver needs
  the section.
- `region`: is it a map field or a data field? Today it sits in the `map` group.
- Colour scheme: it is written to the URL, but it has no slot in layer 1.

## 8. Applying the pattern to the next field

For a field `xxx`:

1. Find where the field's value and visibility are computed today: the component, its parent, the getter
   in the class. Record each place in `traces.ts`.
2. Decide how the pick enters layer 1 (AQ-2, AQ-3), and how the URL value enters (AC-3).
3. Write `resolveXxxField(variable, picked, ...)` in `lib/clim1508/`, with a test file beside it. Cover at
   least: no variable, not applicable, no pick, a valid pick, an invalid pick, a pick equal to the default,
   and the version in effect differing from the pick.
4. Write `useXxxField()`. It selects a primitive from layer 1 through a named `select*` function in the
   slice file (the convention; see AQ-15), and memoizes the resolver.
5. In the parent, replace the inline `showXxx` expression with `view !== 'not-applicable'`.
6. In the component, render `value={field.value}` and `field.options`, and report the pick.
7. Check that the value shown always equals what the rest of the app (the map, the URL writer) uses for
   that field.

## 9. Checking it on the branch

```shell
# from frontend/repo, per lib/clim1508/README.md
./dev.sh test-apps apps/src/lib/clim1508    # the resolver tests: 10 pass
./dev.sh typecheck-apps                     # 2 known errors with host `tsc --noEmit -p tsconfig.app.json`, both in emission-scenarios-control.tsx; the `./dev.sh typecheck-apps` count is not recorded yet
```

**What was actually run, 2026-12-04:** `vitest` and `tsc` directly on the host
(`npx vitest run src/lib/clim1508` and `tsc --noEmit -p tsconfig.app.json`), not the `./dev.sh`
commands above. eslint ran on the touched files. Nothing ran in a browser. The "2 errors" count was measured with `tsc --noEmit -p tsconfig.app.json` on the host. `./dev.sh typecheck-apps` runs `tsc --build --noEmit` inside the task-runner container, which must be running (`./dev.sh start` starts the Docker Compose stack; see `docs/developing-with-docker-compose.md` in `frontend/repo`); its count is not yet recorded.

Manual checks still to do on the Map:

- `/maps/?var=wet_days&dataset=216`: no `ver` in the URL, so the version dropdown shows the default.
- `/maps/?var=wet_days&dataset=216&ver=cmip5`: if the variable offers cmip5, the dropdown shows cmip5.
- Any S2D variable: the version control is absent.
- Pick cmip5, switch to a Station variable, then switch back. The dropdown and the map show the same
  version.

The `defaulted` or `selected` view is not visible on screen. To see it, read
`state.whatIsCurrentlySelectedByUser` in the Redux devtools.

## 10. Known state of the branch

- The branch is a sketch. It is not a pull request.
- `emission-scenarios-control.tsx` is a broken illustration, on purpose.
- The `RBx` introspection `console.log` calls and the pasted JSON payloads in comments must be removed
  before any pull request.
- The commit subjects would be public on a pull request. A squash merge rewrites them.

## 11. Mapping to the confirmed codes

M-1 to M-13 in URL-READERS-WRITERS-REVIEW.md are that review's own gap codes, unrelated to any other M- codes.

| This document | Confirmed codes (CONFIRMED-CODES.md) |
|---|---|
| Layer 1, one slice of picks (section 3.2) | REQ-2, DONE-1 |
| Visibility in the resolver (section 5) | EDGE-1 |
| AC-3 (URL value is a pick) | REQ-4 |
| AC-6 (one resolved value) | REQ-7 |
| AD-1 | CON-2, OUT-1 |
| AQ-1 (delete a rejected pick) | EDGE-2, REQ-8 steps 2 to 4 |
| AQ-2, AQ-3 (pick action) | REQ-8 step 1, REQ-9 |
| AQ-6 (back and forward) | STRETCH-2 |
| AQ-7 (invalid `?ver=`) | EDGE-2, OUT-5, Q-307 |
| `freq`, `region`, colour scheme | REQ-5, REQ-6 |

## Related documents

- Ticket: TICKET-CLIM-1508.md (in 4-boundaries)
- Boundaries: CONFIRMED-CODES.md (in 4-boundaries)
- The field-by-field facts: FIELD-INVENTORY.md (in 3-fields)
- Status of each field, and the open questions: STATUS.md (in 1-start)
- In the code: `lib/clim1508/README.md` and `lib/clim1508/traces.ts`.
