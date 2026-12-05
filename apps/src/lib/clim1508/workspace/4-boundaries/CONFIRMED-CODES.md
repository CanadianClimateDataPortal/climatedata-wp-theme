Source: the CLIM-1508 analysis plan draft DRAFT1 ("`LLM-Context-ClimateData-Ticket-CLIM-1508-Analysis-Plan-DRAFT1.md`" with `document-id: `fae53694-9b41...`, currently a DRAFT1 inside `Context-Fabric/repo/per-machine/work-luqia-vm/sessions/2026112801-ClimateData-CLIM-1508/Editors-Draft-Vetting/` - a working folder outside this repo, CLIM-1508 workspace), which holds the codes Renoir confirmed on 2026-12-01 and 2026-12-02.
Snapshot date: 2026-12-04. Provenance only. Everything inside the path where we can find `Context-Fabric/repo/` is its own source-controlled repository, that naming pattern suffice for Renoir to find back. That folder is where Renoir keeps track of files using it as a namespace, do not read any other files in that path, unless explicitly asked to by Renoir. To continue Path A, do not open the source folder, read the files around it, or load the Context-Fabric tooling (`/CF` skill).

Trimmed: the "record, not instructions" warning replaced by a status line; tool and session references cut; notes added on names, region, EDGE-2 and CON-1.

# CLIM-1508 confirmed codes

## Summary

These are the boundaries of ticket CLIM-1508, as Renoir confirmed them on 2026-12-01 and 2026-12-02. The times are local (America/Toronto). This document does not say how the work is done.

**Status (2026-12-04).** The codes that Path A cites as boundaries bind: OUT-1, OUT-3, OUT-5, OUT-6, CON-2, EDGE-1, EDGE-2, SCOPE-3, CMP-1. Proposed on 2026-12-04 by the session that built this folder; not confirmed by Renoir (STATUS.md SQ-8). The rest is background that Renoir confirmed on 2026-12-01; Path A does not re-open it.

Each code keeps its confirmed text. Lines that start with **Note (2026-12-04)** are annotations added for this folder.

**Goal**

CLIM-1508 replaces the many brittle ways the code tracks what the person chose with one store, built with Redux's own patterns. The store keeps the choices that are still valid, so the fields stay consistent, the URL reproduces the state, and components get shorter.

Confirmed: (2026-12-01 19:54)

### Requirements (REQ)

#### REQ-1

**Utilities make tracking explicit choices simpler**

Utilities make tracking the person's explicit choices simpler in the code base. Example at commit `46e540e0`: `getFrequency()` already falls back to SEASONAL (`s2d-climate-variable.ts:85-86`), and `getLayerValue` adds the same fallback again (lines 121, 125-126, 144).

Confirmed: (2026-12-01 18:08)

#### REQ-2

**One place holds the selection**

One place in the code holds what the person selected. The URL is a copy of it (REQ-4).

Confirmed: (2026-12-01 18:00)

#### REQ-3

**The store keeps the fields consistent**

When one field changes, the store keeps all fields consistent. A value made from other fields (`isForecast`, `isClimatology` from the forecast display) is computed in one place.

Confirmed: (2026-12-01 18:00)

#### REQ-4

**The URL reproduces the state**

The URL in the address bar reproduces the same state in another tab (what CLIM-1506 and CLIM-1507 did, now through the store). See OUT-5.

Confirmed: (2026-12-01 17:48, recorded in the 18:00 entry)

#### REQ-5

**The selection is split by data domain**

The selection is split by data domain, not by app. `data` holds what the person picks to choose the climate data, shared across the site (`var`, `dataset`, `freq`, ...). `map` holds how the map shows it (example: `&layerOpacity`), whichever app uses it. `download` is out of scope: see OUT-3.

Confirmed: (2026-12-01 20:02; `map` fixed 21:30)

**Note (2026-12-04).** The slice names the `data` group `global` (a rename only; SELECTION-STORE-SHAPE.md, in 2-design). The code has no `layerOpacity`: the opacity parameters are `dataOpacity` and `labelOpacity` (Q-306, OPEN-ITEMS-KEPT.md, in 5-follow-ups).

#### REQ-6

**Each domain concept is clear in the code**

The code makes each concept of the domain clear: the names it has (URL parameter, interface member, config field, variable name) and its validators, self-documenting. The form is decided during implementation. `lib/vocabulary/grid-resolution.ts` is an example, not a template. Example of one concept: `region` (`InteractiveRegionOption`, URL `&region=`). `/maps/` offers gridded_data, census, health and watershed; download adds `user` (own SHP file), which `/maps/` does not offer. Data modeling of such concepts comes later.

Confirmed: (2026-12-01 20:00; example added 21:45)

**Note (2026-12-04).** Whether `region` is a data field or a map field is open (STATUS.md, in 1-start). The slice puts it in the `map` group today.

#### REQ-7

**Components get shorter**

Components that spend many lines defining variables (reading fields, adding fallbacks, deriving checks) become shorter. That work moves out of the component.

Confirmed: (2026-12-01 18:55)

#### REQ-8

**One answer to "did the person choose this value?"**

Today three records answer one question, "did the person choose this value?": `captureSelectionIntent`, `dateRangePicked` and `opacityPicked`, by three mechanisms in two slices. CLIM-1508 gives that question one answer, so any condition reads it in one place and none can miss it.

- Strategy (2026-12-01 19:10), not the required form: where it fits, `captureSelectionIntent` can grow beyond re-picking the value already shown, and become part of that one answer.

- Design (2026-12-01 19:46). Other codes refer to its steps.

  - Today: `climateVariable.getX()` knows what is valid and the fallbacks, not what the person chose. Each field works out its value by hand, for example by checking whether the value is in the URL (urlSync). There are many ways of doing it.

  - Step 1: record that the person chose a value, on any activation (not only a click). The record holds only the fact of the choice, not the component's state.

  - Step 2: the store keeps the choices that are still valid.

  - Step 3: when a choice changes on any field, one place recomputes each choice through the `climateVariable` instance: still valid, or the default.

  - Step 4: when the result is the default, the store stops tracking that field, and the field shows its default.

    **Note (2026-12-04).** Only a pick that is no longer valid is pruned; a valid pick equal to the default stays selected (PATH-A).

  - The work replaces the many ways with this one flow.

Confirmed: (2026-12-01 19:10)

#### REQ-9

**Values are set in a better way, and a re-pick is recorded**

The ways a field gets its value vary today; the work improves how values are set. It also records that the person opened a field and picked an item, even when the Radix element already shows that value.

Confirmed: (2026-12-01 20:31)

### Done When (DONE)

#### DONE-1

**One store, with `data`, `map` and `download` separated**

One store holds the properties the person selected. `data`, `map` and `download` are clearly separated, because each covers a different data domain, not because of which app the person is in.

Confirmed: (2026-12-01 21:30)

**Note (2026-12-04).** In the slice, `data` is named `global`.

#### DONE-2

**Each check is written once, with a name**

Each check is written once, with a name: one combination of fields, one symbol to watch for.

Confirmed: (2026-12-01 21:23)

#### DONE-3

**No reworded copy of a check remains**

No copy of a check, worded differently, remains elsewhere. Basis: his choice at 21:06 ("tests" means condition checks); this wording is recorded in that same entry, with no separate "reads right". The Log at 21:45 records all four boxes settled.

Confirmed: (2026-12-01 21:06)

#### DONE-4

**A new variable or dataset changes one place only**

A new climate variable or dataset (for example `dry_days` in another dataset) reuses the existing class hierarchy. It needs changes in one place only, where it is defined. The store, the checks and the views need no edit for it. This is the core intent of the ticket (21:33).

Confirmed: (2026-12-01 21:45)

### Scope (SCOPE)

#### SCOPE-1

**The store holds only what the person can change**

The store holds only what the person can change in the interface (fields such as `var` and `fcastDisp`). Derived values are not store entries: there are too many. The store does not re-implement `ClimateVariableInterface`.

Confirmed: (2026-12-01 19:04)

#### SCOPE-2

**`unit` and `decimals` keep their current behavior**

`unit` and `decimals` are in scope where they change what the person sees. The person does not choose them, so they are not store entries. Their current behavior is kept. Before the work changes code that handles them, it finds out how their state is kept today: if they are in the URL, they stay in the URL; if they are not in the URL but their state changes what is shown, it finds how that state is maintained. If the work finds that it must keep state for them, it stops and reports it, because that needs more investigation. If the behavior cannot be kept with certainty, that code is not touched.

Confirmed: (2026-12-02 01:05)

#### SCOPE-3

**Keyboard navigation does not get worse**

Keyboard navigation does not get worse in what the work touches. Improving it further is not required.

Confirmed: (2026-12-02 01:13)

#### SCOPE-4

**The work improves what it touches**

The work improves what it touches or passes by. STRETCH-1 is one case of it.

Confirmed: (2026-12-02 01:13)

### Out Of Scope (OUT)

#### OUT-1

**Rework of the `climateVariable` class hierarchy**

Reworking the `climateVariable` class hierarchy is out of scope: it is much bigger work.

Confirmed: (2026-12-01 21:45)

#### OUT-2

**How WordPress supplies the first `var`**

How WordPress supplies the first applicable `var` is out of scope.

Confirmed: (2026-12-01 20:30, his own words)

#### OUT-3

**Download**

Download is out of scope. The `download` part of the store holds no code, only a comment that lists the names of download parameters and values the work comes across, for example `region` with the value `user`. Names only. The work touches only what CLIM-1508 needs.

Confirmed: (2026-12-01 23:01)

#### OUT-4

**Tracking parameters**

Tracking parameters such as `fbclid` and `utm_*` are out of scope. The store does not hold them, and the work adds no code for them.

Confirmed: (2026-12-01 22:30)

#### OUT-5

**Changes to the URL**

Changes to the URL are out of scope. The URL keeps the parameters it has at commit `46e540e0`, and they behave as they do there. The work adds no parameter and does not change their order. Follow-ups: FUP-1 and FUP-2.

Confirmed: (2026-12-01 23:02)

#### OUT-6

**Code outside `frontend/repo/apps/`**

Code outside `frontend/repo/apps/` is out of scope. OUT-6 is a reminder of a Home Repo rule: JavaScript and CSS outside `apps/` are not evidence for this work.

Confirmed: (2026-12-01 23:21)

### Edge Cases (EDGE)

#### EDGE-1

**A field can become absent, disabled, or change shape**

When another field changes, a field can become absent, disabled, or change shape. This holds for any field. Examples: "version" does not apply to an S2D dataset; `forecastDisp`, `forecastType` and `&maskLowSkill=1` do not apply to Statistically Downscaled Global Climate Projections. Today each field is hidden, disabled, or given its applicable values by hand, in varied ways, and the steps are unclear.

Confirmed: (2026-12-01 20:30)

#### EDGE-1a

**Absent: the person leaves S2D with `fcastDisp=climatology`**

Absent, his example. On `&var=s2d_precip_accum&fcastDisp=climatology`, the person switches to a dataset other than S2D. `var` becomes empty. Milliseconds later, the first applicable `var` (`wet_days` here; production data comes from WordPress, see OUT-2) is set as a default. During that, `fcastDisp` disappears because it applies to S2D only. Something else hides or shows the field. These steps are unclear today.

Confirmed: (2026-12-01 20:34)

#### EDGE-1b

**Disabled: `maskLowSkill` under climatology**

Disabled, rare, his example. `maskLowSkill` exists only on S2D and is disabled when `fcastDisp=climatology`. With its default, the map shows diagonal lines over low-skill areas. The default `maskLowSkill=1` is not kept in the URL: if the URL has it, the field is set and the parameter is removed soon after (fine as is; why it goes is FUP-1). `maskLowSkill=0` stays in the URL; it hides the lines and unchecks "mask low skill". On other datasets the field is not visible. Cases: with `&fcastDisp=forecast&maskLowSkill=0`, the checkbox is unchecked and there are no diagonal lines; with `&fcastDisp=climatology&maskLowSkill=0`, the checkbox is still unchecked and cannot be changed (disabled).

Confirmed: (2026-12-01 20:37; cases 20:40)

#### EDGE-2

**A value that is no longer valid goes through the same recompute**

A value that is no longer valid for the current selection (from the URL, or an earlier choice) goes through the same recompute as any change (design step 3, under REQ-8). The default replaces it, and the store stops tracking that field (step 4). EDGE-1a is its example.

Confirmed: (2026-12-01 20:34)

**Note (2026-12-04).** EDGE-2 is the target rule; see STATUS.md, "The pruning rule".

**Note (2026-12-05).** Renoir decided that EDGE-2 stands as confirmed, with one reading. When the person's own change makes a field absent or its value no longer applicable, the value is dropped from the store, the selection slice included, and from the URL. It is not kept and not restored later.

#### EDGE: Checked cases

Checked cases (2026-12-01 20:41) · The work is checked against six cases: his four S2D screenshots (not in this folder) and the two EDGE-1b URLs.

### Constraints (CON)

#### CON-1

**Blast radius under control**

Keep the blast radius under control. When a refactor or a new export touches something used widely in its current form, import and re-export to keep its shape; no big-bang change. Example: `config/climate-variables.config.ts` (1977 lines, `ClimateVariables` imported by 9 files).

Confirmed: (2026-12-01 20:00)

**Note (2026-12-04).** A later count found 5 files that import `ClimateVariables`, and 4 more that name the path only in comments. Not checked again on 2026-12-04.

#### CON-2

**The `climateVariable` classes are not planned to change**

The `climateVariable` classes (their getters, validity and fallbacks) are not planned to change in this ticket. Any change there is kept to the minimum: it is a lot of code.

Confirmed: (2026-12-01 20:32)

### Computed Values (CMP)

#### CMP-1

**A value made from several fields is created once, with a name**

A value made from several fields (example: `isForecast`) is created once, with a name, and reused. In Redux terms, if possible, a named selector. A factory builds it from a function that holds the logic and a fallback; each named value states its own fallback where it is created, because places cannot be assumed to share one. The names make it easy to see what uses what. The logic is a plain function, tested without React. Fallbacks that differ today go to Renoir as findings. "The best technique for the job" decides. These strategies describe the work; they do not prescribe how (18:46).

Confirmed: (2026-12-01 18:46)

### Stretch (STRETCH)

#### STRETCH-1

**Accessible label and value on the fields the work touches**

Where the work already touches a field to record the person's choice, it also makes the field's accessible label and its value correct. Only fields the work touches anyway.

Confirmed: (2026-12-01 20:35)

#### STRETCH-2

**A browser history entry per change, as a follow-up PR**

Each change the person makes adds a browser history entry with `pushState`, so the back button undoes it. A follow-up PR, not in CLIM-1508. During implementation the work keeps an eye on it, and a follow-up entry is written for it (STRETCH-2-history-entries-with-push-state.md, in 5-follow-ups).

Confirmed: (2026-12-01 22:26; corrected 22:30)

### Follow-Up (FUP)

#### FUP-1

**Why some parameters disappear from the URL**

Follow-up PR: why some parameters, such as `&maskLowSkill=1`, disappear from the URL when `1` means checked.

Confirmed: (2026-12-01 23:02)

#### FUP-2

**A predictable order of the URL search parameters**

Follow-up PR: a predictable order of the URL search parameters, `var` first and `dataset` right after.

Confirmed: (2026-12-01 23:02)

#### FUP: Both

Both: a follow-up entry is written once the code about it is met during implementation, then adjusted with the facts of the code. Both entries exist (5-follow-ups).

### Not in force

The four "Done when" boxes first drafted in the ticket note (2026-11-12) are replaced by DONE-1 to DONE-4.
