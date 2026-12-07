# CLIM-1508 Path A: the picture

This is a live document, beside STATUS.md (in 1-start) and PATH-A.md (in 2-design). Update it at the
end of every session that moves a field to Path A, so that it shows that field.

Each live document has its own job. PATH-A.md holds the design, the contracts, the decisions and the
open questions. STATUS.md holds where each field stands and the questions for Renoir. This file is the
readable picture of the whole design, for a reader who is new to it. It explains, and for each fact it
points to the document that holds it.

## 0. Where the work stands

- Repo: this repository, branch `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`.
- Commit: the code of the version field ends with "CLIM-1508: SPIKE Path-A (1) Clear the version pick
  when the new variable does not keep it". Later commits on the branch change documents only. Read
  `git log` for HEAD. An earlier commit is the '`CLIM-1508: SPIKE Path-A`' self-contained commit. It holds the
  version field and this workspace folder. Refer to a commit by its subject, not by its hash (STATUS.md).
- Fields: `ver` (version) is done. It is the worked field. The order of the next fields comes from
  step 1 of STATUS.md "Next step". `th` (threshold) has its own investigation first, in step 2.
- Checks: ~~tsc~~ `./dev.sh typecheck-apps -- ./apps/src/components/sidebar-menu-items/emission-scenarios-control.tsx`
  shows only the 2 errors that were already there. Both are in
  `emission-scenarios-control.tsx`, Renoir's illustration of the component contract, which the spike
  did not touch. vitest: 10 of 10 resolver tests passed. The 7 slice tests added by the "(1)" commit
  have no recorded run in this file. eslint: no problems on the touched files. These checks ran
  directly on the host, not through `./dev.sh`. Nothing ran in a browser (PATH-A section 9).
- The word "spike" is mis-used, do not infer about its meaning and confirm with Renoir what it means to you so we can fix it.
- Why version: it is the absent example of EDGE-1 (version does not apply to S2D). Its visibility rule
  today is simple: `getVersions().length > 0`. So the value and the visibility move together, and no
  other edge rule comes in.
- The worked field is an illustration of the end-state shape for one field. It is not the complete
  solution.
- PATH-A AD-7 changes that end-state shape. The view will keep the selection apart from the field
  state: hidden, visible and disabled, or visible and enabled. The three-state view in sections 3 and 5
  below is the code at HEAD.

## 1. The path of one pick

```
person picks "cmip5"          URL ?ver=cmip5 at load
        |                              |
        v                              v
userPickedField({field:'ver'})   lazy initialState reads ?ver
        \                              /
         v                            v
   whatIsCurrentlySelectedByUser.global.ver      <- layer 1: what the person picked
                      |
                      v
   resolveVersionField(climateVariable, picked)  <- layer 2: resolved value + visibility
                      |
                      v
   useVersionField() -> { view, value, options }
                      |
          +-----------+------------+
          v                        v
 SidebarInnerProjection     VersionsDropdown
 (show or hide, and the     value={field.value}
  separator)
```

## 2. The slice entry, layer 1 (`features/what-is-currently-selected-by-user.ts`)

`reducers: {}` stays as it is. The slice only reacts to actions:

| Event | Action | Effect on `global.ver` |
|---|---|---|
| The person picks a version, including a re-pick of the version shown | `userPickedField({ field: 'ver', value })`, a `createAction` defined outside the slice | set to the value |
| The page loads with `?ver=` | none: a lazy `initialState` reads the URL once | set to the URL value |
| The Download step reset clears `version` | `updateClimateVariable({ version: null })` | cleared |
| The person switches variable | `setClimateVariable` case in the slice | cleared when `payload.version` differs from the pick (commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick when the new variable does not keep it", J-2, PATH-A AQ-1). |

## 3. The resolution, layer 2 (`lib/clim1508/resolve-version-field.ts`, a pure function with 10 tests)

```ts
type VersionFieldView =
  | { view: 'not-applicable' }                                  // hidden (EDGE-1: absent)
  | { view: 'defaulted'; value: string; options: string[] }     // shows the default
  | { view: 'selected';  value: string; options: string[] };    // shows the person's pick
```

- `not-applicable`: there is no variable, or `getVersions()` is empty.
- `selected`: the pick equals the version in effect (`getVersion()`).
- `defaulted`: every other case. The value is the version in effect.

## 4. The hook (`hooks/use-version-field.ts`)

```ts
export function useVersionField(): VersionFieldView {
  const picked = useAppSelector((s) => s.whatIsCurrentlySelectedByUser.global.ver); // a primitive, compared by value
  const { climateVariable } = useClimateVariable();
  return useMemo(() => resolveVersionField(climateVariable, picked), [climateVariable, picked]);
}
```

This is the per-field form of `useFigureOutWhatUserHasSelected()`, the hook sketched, commented out, in
`emission-scenarios-control.tsx`. Its selector is inline, which is a known gap (section 8).

## 5. The components, before and after

`sidebar-inner-projection.tsx` (visibility):

```diff
- const showVersionDropdown = (climateVariable?.getVersions()?.length ?? 0) > 0;
+ const showVersionDropdown = useVersionField().view !== 'not-applicable';
```

`versions-dropdown.tsx` (the value):

```diff
+ const field = useVersionField();
+ const dispatch = useAppDispatch();
+ if (field.view === 'not-applicable') return null;   // after all hooks
- climateVariable?.getVersions()?.includes(version.value)
+ field.options.includes(version.value)
  handleChange:
+   dispatch(userPickedField({ field: 'ver', value }));
-   const isShownVersion = value === climateVariable?.getVersion();
+   const isShownVersion = value === field.value;
    setVersion(value);            // still called: the class still holds the version (J-3)
-   value={climateVariable?.getVersion() ?? undefined}
+   value={field.value}
```

The component no longer computes a fallback. It keeps a defensive `return null` when the view is
`not-applicable`. The parent decides visibility.

## 6. Judgment calls in the spike (J-)

Each call names its home in PATH-A, where its state is kept.

- **J-1 `selected` means "picked and in effect".** The class still holds the version in `_config.version`, and
  the map reads it from there. If the resolver trusted the pick alone, the dropdown and the map could show
  different versions after a switch to a Station variable and back (the first build had exactly this bug). So
  for now the shown value is always `getVersion()`. When the class stops holding the selection, the check
  becomes `getVersions().includes(picked)`. Home: PATH-A AD-3, which Renoir is to confirm.
- **J-2 EDGE-2 is not in layer 1.** EDGE-2 says a pick that is no longer valid falls back to the default.
  Here, the resolver applies it to what is shown (J-1), but layer 1 kept the old pick. That was a bug:
  the pick must be cleared when the field becomes absent or its value invalid, and it is not restored later
  (Renoir, 2026-12-05). For `ver` it is fixed by the commit "CLIM-1508: SPIKE Path-A (1) Clear the version pick
  when the new variable does not keep it". The other fields are not done. A first version
  deleted the pick when the person switched variable, by reading `payload.versions` in a reducer. A later
  check found it wrong: 44 of the 58 configs have no `versions` list, because their class supplies the
  list. So that version was removed. A correct deletion needs the class's `getVersions()`. A reducer can
  only get it by importing the class factory. Otherwise the deletion must run where the instance already
  exists: a listener middleware, or the provider. Where the general deletion runs is open (PATH-A AQ-1).
  EDGE-2 is the rule (STATUS.md, "The pruning rule").
- **J-8 An invalid `?ver=` already shows a value that is not among the options.** This existed before the
  change. `use-url-sync.ts` near line 170 copies `ver` without checking it, while it does check
  frequency. Example: `?var=snow_days&ver=cmip5` makes the map and the dropdown both use `cmip5`, which is
  not one of the options. A resolver test now records this behaviour. Fixing it means checking `ver` in the
  URL reader. Renoir's answer to Q-307 (2026-12-02) is no new validity check on URL values, and OUT-5
  holds. So the fix stays out of CLIM-1508 unless he reopens it (PATH-A AQ-7).
- **J-3 Two writes per pick.** `handleChange` dispatches `userPickedField` and still calls `setVersion`. Both
  layer 1 and the class therefore record the pick. This is the transition state. It ends when the class stops
  holding the selection (PATH-A AQ-3).
- **J-4 The URL is read once, at store start-up.** Back and forward (`popstate`) do not update layer 1. This
  is trace 6 in `traces.ts`, and the app does not handle it today either. It is parked as STRETCH-2, a
  follow-up pull request outside CLIM-1508 (PATH-A AQ-6).
- **J-5 Names.** The action type is `'whatIsCurrentlySelectedByUser/userPickedField'`, while the slice name is
  `'what-is-currently-selected-by-user'`. The hook is per field (`useVersionField`), not
  `useFigureOutWhatUserHasSelected` (PATH-A AQ-8, AQ-14).
- **J-6 Labels only.** A version picked in Download (`version-download-fields.tsx` calls `setVersion` without
  `userPickedField`) resolves as `defaulted`. The value is right. Download is out of scope (OUT-3, PATH-A AQ-14).
- **J-7 Left as is under ADR-0002.** `const VersionsDropdown: React.FC` was not changed. Removing it is
  Renoir's decision under ADR-0001, which is Proposed (PATH-A AQ-14).

## 7. What this shows for the next fields

The order of the fields comes from step 1 of STATUS.md "Next step". `th` has its own investigation
first, in step 2.
The four-component first cut (`FrequencySelect`, `VersionsDropdown`, `InteractiveRegionSelect`,
`ColourSchemeDropdown`) was relayed, and Renoir has not confirmed it yet (PATH-A AD-5).

Each field gets the same pieces: a resolver with its tests, a hook, and a component that reads its `value`
and its visibility from the view.

The action does not transfer as it is. `userPickedField` is typed over `keyof UserInterfaceVisibleGlobal`
and `value: string`, which leaves three gaps (PATH-A AQ-2):

- It cannot address `region`, which sits in the `map` group.
- It cannot address colour scheme, which has no slot yet.
- It cannot express an un-pick, which `cmp` needs.

It also accepts `dataset`, which the `setDataset` listener already maintains. The next field decides the
action's shape: one action per group, or a discriminated payload.

The second dispatch has to be repeated in every control. Today, a control of the same field calls the
setter without `userPickedField`, for example the Download version step. Recording the pick inside the
setter (`setVersion` in the provider, before its early return) would cover every control in one place.
That is an option, and the spike does not do it (PATH-A AQ-3).

Field-specific issues still to come:

- `freq` brings a default that depends on the app section (PATH-A section 7, field-specific questions).
- `region` brings the question of whether it is a map field or a data field (STATUS.md SQ-2).

Comments in the slice file (`features/what-is-currently-selected-by-user.ts`) that no longer match the
code. They are left as written, and PATH-A AQ-13 tracks them:

- "the caller never needs to know this slice exists": `versions-dropdown.tsx` now imports from it.
- "absent, never `null`" against the `null` values used everywhere (STATUS.md SQ-3, PATH-A AQ-5).
- The `FieldView` sketch has `defaulted` without a value.

## 8. What is still open

The open state of the design, in short. Each item points to its home.

- **The URL rule does not survive a reload yet.** The URL writer writes any version stored in the config,
  including one carried over from the previous variable. After a reload, such a value reads as a pick, so
  AC-3 does not hold across a reload (PATH-A AQ-9). The fix may change the URL write rules. Whether OUT-5
  allows that is open (STATUS.md SQ-6).
- **The named selector is missing.** The convention is a named `select*` function in the slice file. The
  hook for `ver` still uses an inline selector. The fix is `selectPickedVersion` (PATH-A AQ-15).
- **The slice is only partly tested.** `features/what-is-currently-selected-by-user.test.ts` has 7 tests,
  all for the `setClimateVariable` case. The `setDataset`, `userPickedField` and `updateClimateVariable`
  cases and the initial state from the URL have no test of their own (PATH-A AQ-11).
- **The recipe for the next field.** The steps are in PATH-A section 8. What a session needs before it
  starts `th` is in STATUS.md, "Before `th`". The done checks are in BRIEF.md.
- **The manual checks on the Map.** Nothing has run in a browser yet. The checks still to do, and how to
  see the `defaulted` or `selected` view in the Redux devtools, are in PATH-A section 9.
