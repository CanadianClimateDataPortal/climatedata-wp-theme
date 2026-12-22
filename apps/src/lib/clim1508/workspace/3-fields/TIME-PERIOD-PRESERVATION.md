Source: the CLIM-1507 ticket note (vault), section "Decisions / Time Period Preservation".
Snapshot date: 2026-12-04
Trimmed: everything else of the CLIM-1507 note cut; the source line shortened. Read it before the `dateRange` field.

# Time period preservation (a CLIM-1507 decision)

- **Agreed by:** consensus of the Scrum stand-up status meeting. Present: the Scrum Master, the product owner, the team lead and data analysts.
- **When:** 2026-11-17, earlier on the day that Renoir reported it.
- **Source:** Renoir, 2026-11-17, in two messages (his first words, then a clarification). This section re-encodes them.

**What Renoir raised.** With the current code, it is complex to keep the previously selected time period when the user switches the climate variable or some other fields, such as the frequency. The code has to rebuild a value, and further problems can still appear. He gave this as his own summary and his current understanding of what the work found.

**Decision.** The work tries to improve the time period field like the other fields. When this field needs more work than the others and the work cannot keep the previously selected value reliably, the pass criterion for this field is loosened. At the end of the work on this ticket, Renoir, as the developer of this ticket, estimates how much work a reliable preservation would need, and that estimate goes to the sponsor.

**Priority.** The work first makes the state reliable: what the page shows and the URL must agree, and the URL must hold a valid state.

**Scope.** One field: the time period, named `dateRange` in the state and in the URL. Renoir first called it `datePeriod`. The decision covers the preservation of the previously selected value on a switch of the climate variable (`var`) or of some other fields, such as the frequency (`freq`).

**Why this field is harder.** Code reading on 2026-11-17, at the tip of the branch, not run in a browser.

- The time period control differs per variable. Projection variables with no range of their own use a 30-year range from 1950 to 2100, through `RasterPrecalculatedClimateVariable.getDateRangeConfig` in `apps/src/lib/raster-precalculated-climate-variable.tsx`. Sea level and allowance use a single year with a step of 10. Station data uses full dates. Some datasets have no control. The S2D periods depend on the frequency and on a release date that loads after the change, in `TimePeriodsControlS2D` in `apps/src/components/sidebar-menu-items/time-periods-control-s2d.tsx`.
- Past state, as read on 2026-11-17 (before the CLIM-1506 carry-over blocks merged): on `main`, `selectClimateVariable` in `apps/src/context/climate-variable-provider.tsx` keeps no time period on a change of climate variable. The default period always replaces the choice of the user.
- The blocks that ClimateData-Ticket-CLIM-1506 (vault note, not copied) adds to `selectClimateVariable` keep the period between two variables when the new control could produce it, as `dateRangeOfferedBy` in `apps/src/lib/utils.ts` checks, and between two S2D variables. Between two kinds of control, and between S2D and projection, the period falls back to the default of the new variable. That drop is on purpose, because the old value would not fit the new control.
- A change of frequency: `setFrequency` in `apps/src/context/climate-variable-provider.tsx` changes the frequency alone. For a projection variable, the time period stays, because no time period control depends on the frequency. For an S2D variable, the periods depend on the frequency. When the stored period matches no period of the new frequency, an effect in `TimePeriodsControlS2D` replaces it with the first period. `findPeriodIndexForDateRange` in `apps/src/lib/s2d/calculate-periods.ts` compares the start date only, so a period can keep the end date of the old frequency. That last point is an inference, not yet checked in a browser.
- The URL read, the `DATE_RANGE` branch of `setClimateVariableFromUrlParams` in `apps/src/hooks/use-url-sync.ts`, takes the time period with no check.
- The end year also lives a second time, as `timePeriodEnd` in `apps/src/features/map/map-slice.ts`. Effects in the time period controls keep the two copies in step.

**Consequence for the ticket.** The agreement adds one output at the end of the work: Renoir estimates the work that a reliable preservation of the time period would need, and that estimate goes to the sponsor. The done-when lines of the ticket stay as they are. As a further consequence, not part of the consensus: for a known sync problem of the time period, this decision can be the note that says why the problem stays.
