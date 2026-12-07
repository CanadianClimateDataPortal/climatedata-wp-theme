Source: new, written 2026-12-07 from FIELD-STATES.md (in 3-fields), STATUS.md (in 1-start), and PATH-A.md AD-8 and AD-10 (in 2-design).
Snapshot date: none. This is a draft for Renoir's review, written 2026-12-07.
Trimmed: nothing.

# CLIM-1508 Path A: the order of the field tickets

This is step 1 of "Next step" in STATUS.md: one ticket per field, ordered by the DEPENDS ON facts in
FIELD-STATES.md. It is a draft. Renoir reviews it before it becomes tickets.

## Why the tickets can point into this folder

Renoir decided this on 2026-12-07. Work continues from this path. Before the pull request, the `*.ts`
files move out of `lib/clim1508/` into their real modules. The `workspace/` folder stays at this path
until just before the pull request. So a ticket can point into `workspace/`. A ticket points to this
folder and never copies its facts.

## How this draft orders the tickets

- A field comes after every field it depends on. The DEPENDS ON line of each field in FIELD-STATES.md
  gives the facts.
- The sort leaves out `var` and `dataset`, which go last. Every field depends on `var`, and a `var`
  switch runs every carry-over (the key trap in STATUS.md).
- Where the facts give no order, the draft keeps the order of the STATUS.md table (see FO-1).
- One line groups the fields that FIELD-STATES.md gives one section, or that the STATUS.md table gives
  one row.
- `period` is not a field. It is a legacy URL input that sets `dateRange`, so it has no ticket.

## The order

Done: `ver` (FIELD-STATES.md, "`ver`"). It is not a ticket.

1. `th`: depends on `var` only, and STATUS.md step 2 (find out what `th` does) comes first (FO-2).
   FIELD-STATES.md, "`th`".
2. `fcastType`: depends on `var` only. FIELD-STATES.md, "`fcastType`".
3. `fcastDisp`: depends on `var` only, and it drives `maskLowSkill` and the S2D time period, so it
   comes before both. FIELD-STATES.md, "`fcastDisp`".
4. `dataVal` (Map group): depends on `var` only. FIELD-STATES.md, "`dataVal`".
5. `scen`: depends on `ver` (already done) and on `cmpTo`, which its options leave out (FO-3).
   FIELD-STATES.md, "`scen`".
6. `cmp`, `cmpTo`: `cmpTo` depends on `cmp` and `scen`, and `ver` resets both. FIELD-STATES.md, "`cmp`"
   and "`cmpTo`".
7. `region` (Map group): depends on `var` and the dataset type only. FIELD-STATES.md, "`region`".
8. `freq`, one ticket for the projection and the S2D controls: both store `data.frequency` with one
   setter and one URL key, so there is one pick to keep or clear. FIELD-STATES.md, "`freq`,
   projection control" and "`freq`, S2D control".
9. `clr`, `clrType` (Map group): the `clr` options wait for the legend of the layer that
   `getLayerValue` builds from `ver`, `th`, `freq`, `scen` and `dataVal` (read in the code:
   `lib/climate-variable-base.ts`, `getLayerValue`, called by `hooks/use-color-map.ts`), and
   `clrType` depends on `clr`. FIELD-STATES.md, "`clr`" and "`clrType`".
10. `dateRange`, one ticket for the projection and the S2D controls: both store `data.dateRange`
    through `setDateRange`, with one URL key, so there is one pick to keep or clear. It comes after `scen`
    (projection), `freq` and `fcastDisp` (S2D). FIELD-STATES.md, "`dateRange`, projection controls"
    and "`dateRange`, S2D control". Read TIME-PERIOD-PRESERVATION.md (in 3-fields) first.
11. `lat`, `lng`, `zoom` (Map group): depend on nothing in the sidebar. FIELD-STATES.md, "`lat`,
    `lng` and `zoom`".
12. `dataOpacity`, `labelOpacity` (Map group): depend on `var` only, through the interactive mode.
    FIELD-STATES.md, "`dataOpacity` and `labelOpacity`".
13. `maskLowSkill` (Map group): depends on `fcastDisp`, which can make it disabled. FIELD-STATES.md,
    "`maskLowSkill`".
14. `avg` (Map group): depends on `var` only, and has no Map control. FIELD-STATES.md, "`avg`".
15. `dataset`, `var`: last, because a `var` switch runs every carry-over, and a `dataset` pick always
    selects the first variable. FIELD-STATES.md, "`dataset`", "`var`" and "The `var` and `dataset` bootstrap
    chain".

## Open points for Renoir

FO- means "field order open point". The numbers belong to this file.

- **FO-1 Most fields tie.** `th`, `fcastType`, `fcastDisp`, `dataVal`, `region`, `freq`, `lat`, `lng`,
  `zoom`, `dataOpacity`, `labelOpacity` and `avg` depend on no other field of this list, except `var`
  and `dataset`. The facts do not order them. They keep the order of the STATUS.md table, only
  moved where a fact needs it. Does another order suit you better, for example the Global group
  first and then the Map group?
- **FO-2 `th` goes first, but it waits for an investigation.** Its facts allow it first. STATUS.md
  puts step 2 (find out what `th` does) before `th` starts. Keep `th` first with step 2 as its first
  part, or move it later?
- **FO-3 `scen` and `cmp`, `cmpTo`: one ticket or two?** `scen` and `cmpTo` depend on each other. The
  `scen` options leave out `cmpTo`, and the `cmpTo` options leave out `scen`
  (`components/sidebar-menu-items/emission-scenarios-control.tsx`, the two `Dropdown` elements). The
  STATUS.md row says "Do them as one trio" but lists only `cmp` and `cmpTo`. This draft keeps two
  tickets, next to each other.
- **FO-4 The first Map group ticket meets PATH-A AQ-2.** `userPickedField` reaches only the `global`
  group. In this order, ticket 4 (`dataVal`) is the first field in the Map group, so it would have to
  settle how a pick reaches `map`. Ticket 6 (`cmp`) is the first that needs an un-pick.
