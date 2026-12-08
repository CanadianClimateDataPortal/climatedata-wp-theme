Source: ADR-0002 of the frontend (Home Repo, frontend docs), status Proposed.
Snapshot date: 2026-12-04
Trimmed: references to the Home Repo's assistant configuration cut. Paths under `docs/team-conventions/` are in the Home Repo (not copied).

# ADR-0002: Keep the Blast Radius Under Control, and Improve in Passing

**Status:** Proposed (draft). Renoir is still adding to it.
**Date:** 2026-11-28.
**Scope:** all code in `frontend/repo/` (climatedata-wp-theme).

## Context

Until now the rule was the minimal blast radius: solve the core issue with the least change, and keep the existing patterns. Its history is in `docs/team-conventions/DRAFT-minimal-blast-radius.md`. This ADR is now where that rule is written for the frontend.

Why the blast radius matters here (the Home Repo, section "Unusual Context"):

- The code changed hands twice before the current team. Before ADR-0001, the project had no ADRs and no written code conventions. The only written rule was the minimal blast radius, about how much a change covers. The code mixes patterns, often in the same file. ADR-0001 counts some of them.
- The project is open source and federally funded. Every commit, pull request and review comment is public.
- The team is small: mostly Renoir, the only frontend developer, and a Python developer who reviews every frontend change. Each extra changed line is review work for that person, and a risk of regression.

A big-bang change is one pull request that converts all the code to a convention. The rule excludes it.

But a change is not a license to change everything it passes, either. It does what is valid, fixes what is wrong, and improves in passing. And keeping the existing patterns, taken alone, keeps an old pattern alive in every file that has it, so a convention could never spread. This ADR says how a change stays under control and still improves the code it works in. It is the "gradual modernization" of `docs/team-conventions/DRAFT-architectural-philosophy.md` (old and new side by side, step by step), without its feature flags: this project has none.

## Decision

1. Each frontend convention is an ADR in `frontend/docs/adr/`. The ADR says what to do, why, and which existing code does not follow it yet. An ADR binds once Renoir marks it Accepted. Until then it is Proposed: a recommendation that a change can follow, and that a review mentions but does not require.
2. New code follows the ADRs: a new file, a new component, a new function.
3. **The blast radius of a change stays under control.** The files the ticket changes are the outer boundary, not a license: being in one of those files is never a reason, by itself, to change code. Inside that boundary, a change does three things:
   - the change the ticket needs;
   - a fix for what is wrong in the code the work goes through;
   - an improvement in passing, in the code region the work is in, for example the component or the function that the change edits. It stays in proportion to the change.

   A file the ticket does not change stays untouched.
4. **An ADR applies in the same region.** Code the change works in can be brought to an ADR in passing. Other code in the same file stays as it is. An ADR can define a unit of lines that go together (ADR-0001 does: a component declaration and its `displayName` line). The ADR then says so.
5. In the region a change works in, an ADR wins over keeping the existing patterns. Everywhere else, keeping them holds.
6. Do not go to code that the work does not need only to follow a convention. A change made only for a convention is a tempting refactor in the sense of `DRAFT-minimal-blast-radius.md`: a separate escalation that Renoir can decline. It never goes into the diff of a ticket.
7. **Formatting.**
   - The lines a change edits follow the formatting rules in
     `docs/team-conventions/DRAFT-feedback-touched-code-one-item-per-line.md`.
     That file separates the stated rules from an interpretation that is
     not confirmed; this ADR adopts only the stated rules.
   - One item per line is not taste: git diffs and merges work line by
     line. A change to one prop, one argument or one import touches one
     short line, not a line of 100 characters or more. The diff shows
     exactly what changed, and two branches that change different items
     are less likely to conflict. Changes on adjacent lines can still
     conflict.
   - A trailing comma means that adding an item does not change the line
     before it.
   - When the change in a file has grown, and formatting the area it
     affects would add more lines than the change itself, that formatting
     goes into its own commit: formatting only, at the end of the branch,
     before the pull request.
   - The commits with the edits then carry no formatting, so a rebase onto
     a newer `main` replays them with only their own changes. If the
     formatting commit conflicts, drop it and format again after the
     rebase. A reviewer also reads the formatting apart from the
     behaviour.
   - Never format a whole existing file.
8. When a ticket shows that an ADR is wrong, contradictory, or silent on its case, fix the ADR in the same pass (`docs/team-conventions/DRAFT-fix-governing-docs-when-passing-by.md`). Fix the part the ticket exercised, nothing wider.
9. Existing code that does not follow an ADR is not a bug. It is not a reason to change code, and it is not a review comment, unless the change works in that code.

## Consequences

- Files stay mixed for a long time. Old and new patterns side by side in one file is expected.
- A branch reads in order: the change for the ticket, its fixes and improvements in passing, and, when needed, one formatting commit last.
- A review comment about a convention is about the code the change works in.
- When a change works in code that an ADR covers and does not follow the ADR, the pull request says why.
- The counts in an ADR are a snapshot. They have a date, and they get old.

**Source:** decided on 2026-11-28 in this Home Repo. `docs/team-conventions/DRAFT-minimal-blast-radius.md` (the earlier rule and its history), `DRAFT-feedback-touched-code-one-item-per-line.md`, `DRAFT-fix-governing-docs-when-passing-by.md` and `DRAFT-architectural-philosophy.md` in the same folder. The Home Repo, section "Unusual Context" of its main readme.
