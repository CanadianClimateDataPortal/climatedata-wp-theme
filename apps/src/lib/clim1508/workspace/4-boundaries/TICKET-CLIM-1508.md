Source: the CLIM-1508 ticket note (vault), modified 2026-11-14.
Snapshot date: 2026-12-04
Trimmed: stale branch name, vault fields, the English paragraph and intent lines on "one store namespace" and "tests written once" (replaced by DONE-1 to DONE-4) and the removed start-point module cut.

# CLIM-1508 ticket

**Issue:** CLIM-1508. **Branch:** `CLIM-1508_Map-Selection-Store.KEEP_SPIKE_PATH-A` (Path A). **Parent branch:** `CLIM-1508_Map-Selection-Store.KEEP_RENOIRS_BASE`, which starts from `main`.

### Original Ticket Description

**Refactoring pour simplifier la gestion des paramètres**

En ce moment, il y a du code avec pleins de conditions, utilisé pour déterminer quels éléments afficher sur le UI selon le dataset et la variable sélectionnés.

L’implémentation de la Recommandation 2 demande aussi de faire toutes ces vérifications de conditions, pour savoir quels paramètres sont valides pour un dataset et une variable sélectionnés. Ces paramètres sont reliés aux éléments du UI sur le sidebar de la Map également.

Un refactoring pour mettre ces vérifications de condition en commun serait pertinent afin de simplifier la gestion des paramètres.

Cela simplifierait également l’ajout de dataset/variables dans le futur, en centralisant la gestion de ces paramètres.


#### English Ticket Description

> This English text is not a translation of the French original above. The French original stays the official Jira text.

**\[Map\] Refactoring to simplify parameter handling (step 3 of 3)**

Done when:

DONE-1 to DONE-4, copied as written from CONFIRMED-CODES.md (in this folder), where Renoir confirmed them on 2026-12-01.

- [ ] DONE-1 (2026-12-01 21:30) · One store holds the properties the person selected. `data`, `map` and `download` are clearly separated, because each covers a different data domain, not because of which app the person is in.
- [ ] DONE-2 (2026-12-01 21:23) · Each check is written once, with a name: one combination of fields, one symbol to watch for.
- [ ] DONE-3 (2026-12-01 21:06) · No copy of a check, worded differently, remains elsewhere. Basis: his choice at 21:06 ("tests" means condition checks); this wording is recorded in that same entry, with no separate "reads right". The Log at 21:45 records all four boxes settled.
- [ ] DONE-4 (2026-12-01 21:45) · A new climate variable or dataset (for example `dry_days` in another dataset) reuses the existing class hierarchy. It needs changes in one place only, where it is defined. The store, the checks and the views need no edit for it. This is the core intent of the ticket (21:33).

### Intent

**Source:** Renoir, 2026-11-12. This section re-encodes what was said.

**The ladder.** ClimateData-Ticket-CLIM-1506 (vault note, not copied), ClimateData-Ticket-CLIM-1507 (vault note, not copied) and CLIM-1508 are three steps of one ladder. They break down the recommended approach that the team agreed on. Step 1 merges what works now. Steps 2 and 3 improve it in increments. This ticket is step 3.

**What waits until here.** Code structure improvements wait for steps 2 and 3. The working rule is to improve what the work touches or passes through, and nothing wider.
