Source: new, written 2026-12-04 from the documents of this folder.
Snapshot date: 2026-12-04. Edited 2026-12-05 (the pruning rule) and 2026-12-07 (the read order, "Where the work stands").
Trimmed: nothing (new document).

# Brief for a session that takes the next ticket

The work is split into small tickets, by analysis and by the DEPENDS ON facts in FIELD-STATES.md.
A session takes one ticket. A ticket that moves a field to Path A does it the way the version field
(`ver`) was done, then reports how far the design held.

## Where the work stands

- **Check the working tree first.** The edits of 2026-12-07 to `README.md`, this brief, STATUS.md,
  PATH-A.md and PICTURE-CLIM-1508.md, and the new `3-fields/FIELD-STATES.md`, may still be uncommitted.
  Run `git status` before you rely on HEAD alone. Renoir commits them himself.
- **The first step is the split, not a field.** It is step 1 of STATUS.md "Next step": split the work
  into one ticket per field, ordered by the DEPENDS ON facts in FIELD-STATES.md, with `var` and `dataset`
  last. Renoir chose to do this split with a ticket process kept outside this repository. He has not used
  it before, so guide him one step at a time. The tickets point to this folder and never copy its facts.
- **Ask Renoir early** where the ordered list of fields lives before it becomes tickets. The proposed
  default is a plain ordered list in `workspace/`, for his review.
- **Four questions per field.** Is it visible? Is it disabled? What is its fallback when nothing is set?
  What did the person pick? FIELD-STATES.md answers them for every field, and adds DEPENDS ON under each field.

## Renoir's direction (2026-12-04)

> "Let's not take what I will be giving as all instructions to do everything."

> "I need to find the shortest route with minimal changes."

Keep the diff small: change only what ties the field's value and visibility to its component.

## Read, in this order

1. `README.md` of this folder (`lib/clim1508/README.md`): the entry point and the folder map.
2. `1-start/STATUS.md`: where each field stands, its key trap, the open questions, the next step.
3. `2-design/PATH-A.md`: the design, the worked example, and section 8 (the steps for the next field).
4. `1-start/PICTURE-CLIM-1508.md`: the readable picture of the whole design.
5. `3-fields/FIELD-STATES.md`: the field state of every field, read from the code.

These four, after the README, are the only live documents. Every other document is a snapshot. Its
first three lines say where it came from and what was cut.

6. `3-fields/FIELD-INVENTORY.md`: the entry of your field, all ten items.
7. `4-boundaries/CONFIRMED-CODES.md`: the boundaries that bind.
8. As needed: `2-design/GLOSSARY.md`, the other files of `3-fields/`, `4-boundaries/COMMENT-RULES.md`
   and the two ADRs.
9. In the code: `lib/clim1508/traces.ts`, the trace that touches your field.

## Rules

- **Boundaries.** The codes that Path A cites as boundaries bind: OUT-1, OUT-3, OUT-5, OUT-6, CON-2,
  EDGE-1, EDGE-2, SCOPE-3, CMP-1. The rest of the confirmed codes is background that Renoir confirmed on 2026-12-01; Path A
  does not re-open it. This binding list was proposed on 2026-12-04 by the session that built the folder, not by Renoir. The source draft opens with a warning that its codes are a record from a period of drift, not instructions. Renoir to confirm (SQ-8).
- The `climateVariable` class keeps the choices, defaults and validation. Do not rework the class
  hierarchy (OUT-1, CON-2). Do not change the URL parameters or their order (OUT-5). Work only in
  `frontend/repo/apps/` (OUT-6). Download is out of scope (OUT-3).
- A URL value counts as a pick. `var` and `dataset` are mandatory.
- A component gets one resolved value: `value={field.value}`. The parent reads visibility from the view.
- While the class still holds the value in effect, `selected` means "picked and in effect".
- **Pruning.** EDGE-2 is the rule: the pick is cleared when its field becomes absent or its value invalid,
  and it is not restored later. See STATUS.md, "The pruning rule". Do not claim pruning works if
  your field does not do it.
- Comments and READMEs follow `4-boundaries/COMMENT-RULES.md`: say what the file cannot show, in simple
  English, for a reader with no ticket.
- No AI tool or vendor name in code, comments or commit messages. Do not push. Renoir commits and pushes.

## Done checks for one field

1. A pure resolver `resolveXxxField` in `lib/clim1508/`, with a test file beside it. Cover at least: no
   variable, not applicable, no pick, a valid pick, an invalid pick, a pick equal to the default, and the
   value in effect differing from the pick.
2. A hook `useXxxField()` that selects a primitive from layer 1 and memoizes the resolver.
3. The parent's inline `showXxx` expression replaced by `view !== 'not-applicable'`.
4. The component renders `value={field.value}` and `field.options`, and reports the pick.
5. The value shown equals what the map and the URL writer use for that field.
6. `./dev.sh test-apps apps/src/lib/clim1508` passes; typecheck shows only the 2 known errors with host
   `tsc --noEmit -p tsconfig.app.json` (BRANCH-HYGIENE.md); the `./dev.sh typecheck-apps` count is not recorded
   yet. Say which commands you actually ran.
7. `traces.ts`, STATUS.md and PATH-A.md updated.
8. `1-start/PICTURE-CLIM-1508.md` shows the field: it is updated to match the field the session finished.

## Facts you must know (not in the rules above)

1. **The URL rule does not survive a reload yet** (PATH-A AQ-9). The writer leaves out values equal to the
   static config value, and writes any carried-over or derived value stored in the config. So a carried
   value reads as a pick after a reload. Fixing this means writing layer 1 into the URL writer. Whether
   OUT-5 (no new parameter, no change of order) also covers the write rules is for Renoir; see STATUS.md SQ-6.
2. **No new validity check on URL values** (Q-307 in `5-follow-ups/OPEN-ITEMS-KEPT.md`, Renoir, 2026-12-02: "We do what we can with what we
   have"). `scen`, `ver`, `region`, `dataVal`, `clr`, `clrType` and `avg` keep what the URL gives.
   `hooks/use-url-sync.ts:170-171` copies `ver` unchecked.
3. **The exact write rules** (`lib/url-params/build-map-url-params.ts:39-106`): `var` always; `th` when
   set and the config has `thresholds` or `threshold`; `scen` whenever set; `cmp=1` only when true, and
   `cmpTo` only with it; `dateRange` when it differs from the static `dateRange`, and for S2D only once
   `dateRangePicked`; `fcastType`, `fcastDisp`, `region`, `dataVal`, `clr`, `clrType`, `avg`, `ver` and
   `freq` only when they differ from the static config value (in practice none has one, so whenever
   stored); `maskLowSkill` only as `0`; the opacities only when `opacityPicked`.
4. **Visibility rules today** (in `components/sidebar-inner-projection.tsx`): `ver` when
   `getVersions().length > 0`; `th` when `getThresholds().length > 1`; `scen` when the scenarios config has
   a key; `region` when `getInteractiveMode() === 'region'`; `freq` by four frequency types, while
   `FrequencySelect` checks six; `dateRange` when `getDateRangeConfig() !== null`. The S2D sidebar renders
   all its fields and hides or disables inside each component. See `3-fields/DATA-SELECTION-FIELDS.md`.
5. **Fallbacks that differ** go to Renoir as findings (CMP-1): `fcastType` EXPECTED against UNUSUAL; S2D
   `freq` SEASONAL against MONTHLY; `dateRange` `["2040","2070"]`, `["2040","2050"]`, `["2041","2070"]`
   and `'2040'` (Q-305 in `5-follow-ups/OPEN-ITEMS-KEPT.md`; details in `3-fields/COMPONENT-FALLBACKS.md`).
6. **`freq` needs the app section** (`'map'` or `'download'`, from `SectionContext`) to resolve its
   default: `getDefaultFrequency(config, section)`.
7. **`maskLowSkill`** (`isLowSkillVisible`) is global map state with the opposite sense. It is written with
   no S2D check, and it is disabled but shown checked on Climatology (Q-309, EDGE-1b).
8. **`dataset` has no getter.** It is `map.dataset`, a WordPress term id that differs per deployment; `var`
   is the portable key. The slice's `dataset` is filled by an `extraReducers` case on `setDataset`, which
   also records system resolutions at bootstrap.
9. **Another "did the person choose" answer exists**: `isUserSelectedDatasetRef` in
   `components/sidebar-menu-items/datasets.tsx` (found at `46e540e0`; not checked again on this branch).
10. **`initializeWithDefaults`** in `hooks/use-url-sync.ts` builds its own first-load URL and calls
    `replaceState`, apart from `buildMapUrlParams` (trace 1).
11. **Checks run through `./dev.sh`** in `frontend/repo` (`test-apps`, `typecheck-apps`, `lint-apps`),
    inside the project's container. They are defined in `frontend/repo/dev.sh`.
12. **Selector convention** (Renoir, 2026-12-02): a named pure function with a `select` prefix, in its
    slice file, with `createSelector` when it derives a value. Source: the vault note on the Redux named
    selector pattern (not copied). The version field does not follow this yet: its hook uses an inline
    selector (PATH-A AQ-15).
13. **Renoir's rule for moved code** (2026-12-02): "When the work moves code, it also improves it. Logic
    that changes values becomes pure functions. Each function has a name, and functions with one goal are
    grouped into a module with clear limits and a README. Redux then imports these functions. The code
    becomes easier to read, and the logic keeps the behavior it has today. Comments and READMEs state what
    is true and what the code cannot say by itself. They do not repeat what the code already says." Every
    comment and README passes the `simple-english` check.
14. **A direction for later** (Renoir, 2026-12-03): one object that mirrors the URL search query,
    round-trips with internal state, converts between URL versions, and covers edge cases such as
    `cmpTo=0` and `th`. Parked for later on 2026-12-04. Today's edge-case behaviour is in
    `3-fields/URL-READERS-WRITERS-REVIEW.md`. Its 43 edge cases (most executed, some read only) ran against the other branch's
    pure functions; the review says this branch has the same logic inline, and that claim is not verified.
15. **Branch debts** to clear before any pull request: `5-follow-ups/BRANCH-HYGIENE.md`.

## Traps

- `defaultValue` on `Dropdown` does nothing: `components/ui/dropdown.tsx` never passes it on.
- `userPickedField` addresses only `global` fields with a string value. It cannot reach `map` fields
  (`region`), colour scheme (no slot yet), or an un-pick (`cmp`). PATH-A AQ-2.
- A pick writes twice today: `userPickedField` and the provider setter. Another control of the same field
  that calls only the setter (such as a Download step) records no pick. PATH-A AQ-3.
- `captureSelectionIntent` listens to `onPointerUp` only: a keyboard re-pick of the shown value records
  nothing (PATH-A AQ-10). SCOPE-3: keyboard use must not get worse.
- Several places call `setClimateVariable` or `updateClimateVariable` directly, outside the provider, so a
  listener keyed on a setter would not see them (FIELD-INVENTORY.md, shared facts).
- React DevTools may not attach to the minified container build; read state another way, and say which.
