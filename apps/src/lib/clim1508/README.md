# CLIM-1508: the selection store, Path A

Work under ticket **CLIM-1508** ("[Map] Refactoring to simplify parameter
handling", step 3 of 3). The Map sidebar fields stop working out their own
value, default and visibility. Instead:

- **Layer 1**, the slice `whatIsCurrentlySelectedByUser`, holds only what the
  person explicitly picked. A value in the URL counts as a pick.
- **Layer 2** is one pure resolver per field. It returns the value, the
  options and the view: `not-applicable`, `defaulted` or `selected`. That
  three-state view describes the `ver` code at HEAD. PATH-A AD-7 changes
  it: the selection is kept apart from the field state, and disabled is
  one of the field states.
- A **hook per field** connects the two. The component renders
  `value={field.value}`, and the parent reads visibility from the view.

The `climateVariable` class keeps the choices, defaults and validation.

## This folder is temporary

This folder and its `workspace/` subfolder live only on the branch
`CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`, which starts from
`CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE` and is pushed to the private
`binscratch` remote and never to a pull request. They hold the code of the
work and a copy of every document needed to continue it, trimmed so the
copies agree with one another. Material is extracted from here later, to
its real home.

## Read order

1. `workspace/1-start/STATUS.md`: where each field stands, the open
   questions, the next step.
2. `workspace/1-start/BRIEF.md`: the brief for a session that takes the
   next field.
3. `workspace/2-design/PATH-A.md`: the design and the worked field `ver`.
4. `workspace/1-start/PICTURE-CLIM-1508.md`: the readable picture of the
   whole design, for a reader new to it.
5. The rest as needed, by the folder map below.

## Folder map

Code (in this folder):

- `climate-variable-map.ts`: the URL vocabulary (descriptor table and
  transfer object) and the layer 1 types.
- `resolve-version-field.ts`: layer 2 for `ver`, the worked field.
- `resolve-version-field.test.ts`: its 10 unit tests.
- `index.ts`: re-exports.
- `traces.ts`: comments only. Every path the selection takes, with where
  each is handled today.

Elsewhere in the branch: `features/what-is-currently-selected-by-user.ts`
(layer 1), `hooks/use-version-field.ts` (the hook for `ver`), and
`app/store.ts` (registers the slice).

`workspace/1-start/`:

- `STATUS.md`: field status, open questions, next step. Live.
- `BRIEF.md`: the brief for a field session.
- `FIELD-ORDER.md`: the order of the per-field tickets, from the DEPENDS ON
  facts in FIELD-STATES.md. A draft for Renoir's review.
- `PICTURE-CLIM-1508.md`: the readable picture of the whole design, with
  what is still open. Live.

`workspace/2-design/`:

- `PATH-A.md`: the design, its contracts, decisions and open questions. Live.
- `URL-VOCABULARY.md`: the charter of `climate-variable-map.ts`.
- `SELECTION-STORE-SHAPE.md`: Renoir's illustration of the slice shape.
- `GLOSSARY.md`: the words used here, each with its code name.
- `EDGE-FINDINGS.md`: the investigation of the EDGE situations and the
  direction Renoir decided. A snapshot of 2026-12-04, rule applied
  2026-12-05.

`workspace/3-fields/`:

- `FIELD-STATES.md`: every field in scope, with where the code decides its
  visibility, disabled state, fallback and pick. Live.
- `FIELD-INVENTORY.md`: every field, ten facts each, read at the '`CLIM-1508: SPIKE Path-A`' self-contained commit.
- `DATA-DESCRIPTOR-FIELDS.md`: the eleven "what data" fields, Map and
  Download.
- `FIELD-MAPPINGS.md`: one row per URL parameter (store key, setter,
  component, URL rule).
- `DATA-SELECTION-FIELDS.md`: render conditions, data origin and
  dependencies of the sidebar fields.
- `GETTER-AND-GATE-CENSUS.md`: how many files read each getter, and the
  visibility gates.
- `COMPONENT-FALLBACKS.md`: per field, how "chosen" is known today, and the
  fallbacks that contradict the getter.
- `URL-READERS-WRITERS-REVIEW.md`: every URL reader and writer, and 43
  edge cases.
- `query-strings-corpus.txt`: the real query strings the review used.
- `TIME-PERIOD-PRESERVATION.md`: the CLIM-1507 decision on `dateRange`.
- `KNOWN-LIMITATION-maps-url-support.md`,
  `KNOWN-LIMITATION-app-path-by-language.md`: which URLs are supported.

`workspace/4-boundaries/`:

- `CONFIRMED-CODES.md`: the boundaries Renoir confirmed (REQ, DONE, SCOPE,
  OUT, EDGE, CON, CMP, STRETCH, FUP).
- `TICKET-CLIM-1508.md`: the ticket text and DONE-1 to DONE-4.
- `ADR-0001-component-declarations.md`, `ADR-0002-blast-radius.md`: the
  frontend conventions (both Proposed).
- `COMMENT-RULES.md`: how comments are written.

`workspace/5-follow-ups/`:

- `FUP-1-url-params-dropped-when-default.md`,
  `FUP-2-url-search-params-order.md`,
  `STRETCH-2-history-entries-with-push-state.md`: follow-up pull requests,
  not part of CLIM-1508.
- `OPEN-ITEMS-KEPT.md`: open questions kept from earlier work.
- `BRANCH-HYGIENE.md`: what must go before any pull request.

## Field status

`ver` is done. The order of the other fields comes from STATUS.md, "Next
step": one ticket per field, ordered by the DEPENDS ON facts in
FIELD-STATES.md. Every field the person can select is in scope (PATH-A
AD-8). `lat`, `lng`, `zoom`, `avg`, `dataVal`, `clr`, `clrType`,
`maskLowSkill`, `dataOpacity` and `labelOpacity` go in the Map group
(PATH-A AD-8, AD-10). `period` is not a field. It is a legacy URL input
that sets `dateRange`, and it is described under `dateRange`. STATUS.md
has the table.

## Next step

Follow STATUS.md, "Next step". Step 1 splits the work into one ticket per
field, ordered by the DEPENDS ON facts in FIELD-STATES.md, and Renoir
reviews the split. Then a session takes one field
with `workspace/1-start/BRIEF.md`, and updates the live documents: STATUS.md,
PATH-A.md, PICTURE-CLIM-1508.md and FIELD-STATES.md.

## Rules for this folder

- Only `STATUS.md`, `PATH-A.md`, `PICTURE-CLIM-1508.md` and `FIELD-STATES.md`
  are live. Every
  other document is a snapshot of 2026-12-04; its first three lines say
  where it came from and what was cut.
- No assistant configuration files, and no AI tool or vendor names.
- No machine paths. Paths are relative to `frontend/repo/apps/src/` unless a
  document says otherwise. A document kept in the Context-Fabric working
  folder is named by its file name and its `document-id`; its folder may be
  given relative to `Context-Fabric/repo/`, as in the Source line of
  `CONFIRMED-CODES.md`.
- Vault notes that were not copied are named in plain text, marked
  "(vault note, not copied)".
- Notes about CLIM-1508 kept outside this folder describe earlier
  iterations and other branches. This folder and the code at HEAD win over
  them. Take a fact from them only after checking it against the code.

## Checks

```shell
./dev.sh test-apps apps/src/lib/clim1508   # the resolver tests
./dev.sh typecheck-apps                    # 2 known errors with host `tsc --noEmit -p tsconfig.app.json`; the `./dev.sh typecheck-apps` count is not recorded yet (see BRANCH-HYGIENE.md)
```

The "2 errors" count was measured with `tsc --noEmit -p tsconfig.app.json` on the host. `./dev.sh typecheck-apps` runs `tsc --build --noEmit` inside the task-runner container, which must be running (`./dev.sh start` starts the Docker Compose stack; see `docs/developing-with-docker-compose.md` in `frontend/repo`); its count is not yet recorded.
