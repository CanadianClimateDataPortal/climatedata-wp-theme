Source: new, written 2026-12-04 from FIELD-INVENTORY.md, PATH-A.md and the open items.
Snapshot date: 2026-12-04
Trimmed: nothing (new document).

# CLIM-1508 Path A: status

This is a live document. Update it at the end of every session. PATH-A.md (in 2-design) is the only other
live document; everything else in this folder is a snapshot.

Branch: `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A`, which starts from `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`. Last commit: the '`CLIM-1508: SPIKE Path-A`' self-contained commit (the version field and this folder, full subject
"CLIM-1508: SPIKE Path-A selection store, version field and workspace"). Renoir pushes it to the private `binscratch` remote.
Refer to it by that identifier, not by its hash.

## Fields

States: **done** (on Path A), **next** (proposed next; Renoir decides, see SQ-1), **later**, **not Path A**
(not a Map sidebar control, or already handled another way). The key trap is the one thing to read first;
FIELD-INVENTORY.md has the full entry.

| Field | State | Key trap |
|---|---|---|
| `ver` | done | A version change resets `scen`, `cmp`, `cmpTo`. The pick is cleared when the new variable does not keep it (commit "CLIM-1508: Clear the version pick when the new variable does not keep it"). A URL `ver` on S2D is still stored unchecked (Q-307). See PATH-A AQ-1. |
| `th` | next (proposed) | URL value is not checked against the list (SQ-7). Shown only with two or more thresholds. |
| `fcastType` | later | The base getter answers for every variable: gate applicability on S2D, not on the getter. Fallback dispute Q-305 (OPEN-ITEMS-KEPT.md). |
| `fcastDisp` | later | Drives the mask's disabled state, the decadal time-period hide and the release date. |
| `dataVal` | later | The default `'absolute'` lives in the component, not the getter. |
| `scen` | later | The control at HEAD reads the URL during render (BRANCH-HYGIENE F-1). Default depends on `ver`. |
| `cmp`, `cmpTo` | later | Do them as one trio. `cmp` is a boolean (un-pick question); `cmpTo` has no default. |
| `clr`, `clrType` | later | `'default'` is a sentinel string; `clrType` derives from `clr`; sea level ignores the pick. |
| `region` | later | Map group, which `userPickedField` cannot address; data-or-map is open (SQ-2); `region=user` leaks from Download. |
| `freq` | later | Default depends on the app section; `FrequencySelect` writes a system default through the user setter. |
| `dateRange` | later | Array value, existing `dateRangePicked` flag, four components. Read TIME-PERIOD-PRESERVATION.md first. |
| `dataset`, `var` | later (last) | Required picks with bootstrap resolution; `dataset` is already mirrored; a `var` switch runs every carry-over. |
| `lat`, `lng`, `zoom` | not Path A | Not a sidebar control. |
| `dataOpacity`, `labelOpacity` | not Path A | Already has a picked flag (`opacityPicked`). |
| `maskLowSkill` | not Path A | Map-slice boolean; disabled, not hidden, under Climatology. |
| `avg` | not Path A | No Map control (Download only). |
| `period` | not Path A | Legacy, read only. |

### Before `th`

What a session needs before it starts `th`:

- **(a) Options are objects.** `getThresholds()` returns label-and-value objects (`ThresholdInterface[]`,
  `types/climate-variable-interface.ts` line 509; the interface is `{ value, label }` at line 37), and the
  labels are translated. The view's `options` cannot stay `string[]` as it is for `ver`.
- **(b) Hidden but in effect.** A variable with one threshold, or with only a static `threshold`, hides the
  field (`getThresholds().length > 1`), yet its value is in effect and the URL writer writes it. Decide
  what `not-applicable` means for `th`: hidden but carrying a value?
- **(c) A `th` nobody picked.** The writer writes `th` whenever it is set and the config has thresholds, and
  the bootstrap writes it too (FIELD-INVENTORY.md, `th` item 7). After a reload such a value would read as a
  pick (PATH-A AQ-9 applied to `th`). Inferred from the code, not run.
- **(d) Download reset.** A Download step reset can null the threshold (Q-314 in OPEN-ITEMS-KEPT.md). The
  slice should clear the `th` pick, as it does for `ver`.
- **(e) SQ-7 first.** SQ-7 (does Q-307 cover `th`) must be answered before `th` starts.

## The pruning rule

EDGE-2 is the rule, and Renoir decided it again on 2026-12-05. A chosen value is kept while its field
applies and the value is still valid. When the person's own change makes the field absent or the value no
longer applicable, the pick is cleared from the store, the selection slice included, and from the URL. It
is not kept and not restored later. PATH-A AD-3 is only the display rule for the transition, while the class
still holds the value in effect: `selected` means "picked and in effect". PATH-A AQ-1 is the open question
of where the clearing runs. It is done for `ver` (commit "CLIM-1508: Clear the version pick when the new variable does not keep it"). The other fields are not done. For URL values the reader takes unchecked today, Q-307 (OPEN-ITEMS-KEPT.md) keeps the
current behaviour (OUT-5).

## Open questions

For Renoir, one at a time. SQ- means "status question"; the numbers belong to this file.

- **SQ-1 The order of the next fields.** Three candidates exist: the suggested order in FIELD-INVENTORY.md
  (`th` first), the four components named on 2026-12-04 (`FrequencySelect`, `VersionsDropdown`,
  `InteractiveRegionSelect`, `ColourSchemeDropdown`), and an order from 2026-12-02 (`ver`, `var`,
  `dataset`, `scen`, `freq`, `fcastType`, `fcastDisp`, then `th`, `region`, `zoom`). Which one holds?
- **SQ-2 `region`: data field or map field?** The slice puts it in `map`; Q-313 (OPEN-ITEMS-KEPT.md).
- **SQ-3 An unpicked field: absent, or `null`?** The design text says absent; the types and the code use
  `null` (PATH-A AQ-5).
- **SQ-4 Which fallback is intended** for `fcastType` and for the S2D `freq` (Q-305 in OPEN-ITEMS-KEPT.md).
- **SQ-5 The document he named "CLIM-1507 Analysis-Plan DRAFT1"** was not found under that name. Candidates:
  the CLIM-1508 Analysis-Plan DRAFT1 (copied here as CONFIRMED-CODES.md), or the CLIM-1507 annex drafts
  (gap analysis, options analysis, session guide) in the CLIM-1507 workspace of a working folder outside this repo.
  Which one did he mean?
- **SQ-6 Does OUT-5 cover the write rules?** OUT-5 says no new parameter and no change of order. Fixing
  PATH-A AQ-9 means writing layer 1 into the URL writer, which changes when a value is written. Is that
  allowed?
- **SQ-7 Do `th` and `cmpTo` fall under Q-307's "no new validity check"?** Q-307 names `scen`, `ver`,
  `region`, `dataVal`, `clr`, `clrType` and `avg`. The URL reader also takes `th` and `cmpTo` unchecked.
- **SQ-8 Which confirmed codes bind Path A?** The source draft of CONFIRMED-CODES.md says its codes are
  "a record, not instructions". The binding list in BRIEF.md (OUT-1, OUT-3, OUT-5, OUT-6, CON-2, EDGE-1,
  EDGE-2, SCOPE-3, CMP-1) was proposed on 2026-12-04 by the session that built the folder, not by
  Renoir. Trims in CONFIRMED-CODES.md he may want to undo:
  - REQ-6 originally said "Example of one data concept: `region`".
  - The note under REQ-8 step 4 ("only a pick that is no longer valid is pruned") is an interpretation,
    based on the version resolver test.
  - "Checked cases" lost the locator of its four screenshots (a conversation of 2026-12-01, at 06:55:32Z
    and 07:10:28Z).

Design questions a session can work on (PATH-A section 7): AQ-1 (where the deletion runs), AQ-2 and AQ-3
(the shape of the pick action for the other fields, and whether the setter records it), AQ-11 (tests for
the slice).

Parked: AQ-6 (back and forward) is STRETCH-2, a follow-up PR, not CLIM-1508.

Smaller open items: Q-306 (`layerOpacity` naming), Q-309 (mask reads checked when disabled), and the
parked Q-314 and Q-320, all in OPEN-ITEMS-KEPT.md (in 5-follow-ups).

## Next step

Renoir answers SQ-1 (the order of the next fields) and SQ-7 (does Q-307 cover `th`). Then a session takes the next field with BRIEF.md and the pattern of PATH-A section 8,
and updates this table and PATH-A.md at the end.

## Documents outside this folder

- The architecture document lives as a draft named "...-Ticket-CLIM-1508-Analysis-Plan-Path-A" outside
  this repo. PATH-A.md is its copy.
- Its parent Analysis-Plan and a "-Paths" breadth companion are still to be created.
- The draft does not yet meet nine requirements of the Analysis-Plan pattern: CI- insights, D-n decisions
  with options, T-n tasks in the ticket's register, the H1 form, the headings, chronology links to the
  ticket sessions, the block-id discriminator, the parent decision, and the feature-branch hash rule.
