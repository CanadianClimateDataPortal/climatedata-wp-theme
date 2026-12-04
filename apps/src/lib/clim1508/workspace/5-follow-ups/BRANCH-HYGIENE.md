Source: a review of this branch at `52650c61` (before the '`CLIM-1508: SPIKE Path-A`' self-contained commit), written 2026-12-04, plus the checks of 2026-12-04 at the '`CLIM-1508: SPIKE Path-A`' self-contained commit.
Snapshot date: 2026-12-04
Trimmed: the review's "What holds" list cut (PATH-A.md holds the design); one bullet that read a commented sketch as code cut; F-1 to F-6 kept.

# Branch hygiene: what must go before any pull request

The branch is a sketch. Before any of it reaches a pull request, these items go or get fixed. The checks
were run on 2026-12-04 at the '`CLIM-1508: SPIKE Path-A`' self-contained commit, with `vitest` and `tsc` run on the host (not through `./dev.sh`).

## Commit grammar on this branch

This branch carries one self-contained commit, '`CLIM-1508: SPIKE Path-A`' (full subject in STATUS.md), on top of Renoir's earlier steering commits. A follow-up fix to it is committed as `fixup! <that subject>`, so Renoir can fold it in.

## The list

1. Remove the `RBx` introspection `console.log` calls and the pasted JSON payloads in comments, in
   `store/climate-variable-slice.ts` and `context/climate-variable-provider.tsx` (F-3).
2. Clear the two type errors in `components/sidebar-menu-items/emission-scenarios-control.tsx` (F-2).
   That file is Renoir's illustration and reads the URL during render, so it cannot ship as it is (F-1).
3. Remove the unused types `ClimateVariableConfigInterface$` and `ClimateVariableInterface$` from
   `lib/clim1508/climate-variable-map.ts` (F-5).
4. Rewrite the four commit subjects that name an AI tool (`40251e4c`, `7cb5d09e`, `1473c241`,
   `9cec6b48`). Commit subjects stay public on a pull request, even after the squash.
5. Undo or justify the two unrelated one-line changes (F-6).
6. This `workspace/` folder never goes to a pull request: it lives on the branch pushed to `binscratch` only.

## Findings of the review (at `52650c61`)

### F-1 The scenario dropdown reads the URL during render, so it shows stale values

`components/sidebar-menu-items/emission-scenarios-control.tsx` sets the Select `value` from
`window.location.href`, which it reads during render.

- `hooks/use-url-sync.ts` writes the URL with `history.replaceState` (lines 127 and 462). `replaceState`
  does not notify anything, so nothing re-renders the control after the URL changes. After a pick, the
  dropdown keeps the scenario of the previous URL until some other change re-renders it.
- When the URL has no `scen` (`?var=wet_days&dataset=216`), `value` is `undefined`. The Select then shows
  the placeholder, not the resolved default.
- `defaultValue` does nothing here. The notes in `features/what-is-currently-selected-by-user.ts` already
  say so.

This is acceptable in an illustration commit. It cannot ship.

### F-2 The type check fails, with two errors, both in the same file

`tsc --noEmit -p tsconfig.app.json`:

- `emission-scenarios-control.tsx(37,8)` TS6133: `scen` is declared but its value is never read.
- `emission-scenarios-control.tsx(91,6)` TS2322: `string | null | undefined` is not assignable to
  `string | undefined`. `toObject().scenario` can be `null`.

The rest of the branch passes the type check. Still true at the '`CLIM-1508: SPIKE Path-A`' self-contained commit.

### F-3 Debug code is left in shared code paths

- `store/climate-variable-slice.ts` has a `console.log` plus `structuredClone` in `setClimateVariable`,
  and a `console.log` in `setSearchQuery`. A reducer must stay pure, and logging is a side effect.
- `context/climate-variable-provider.tsx` builds `paramsExample` and logs it on every render. `useMemo`
  does not wrap it.
- About 350 lines of pasted JSON payloads sit in comments in the slice and the provider.

### F-4 The illustration comments carry the wrong labels

In the provider (RBx 2b), the control (RBx 4) and the RBx 3 block, the heading says
`?var=allowance&th=allowance`. The payloads shown under it are `wet_days` (`r1mm`) or the humidex
variable. A reader who has none of this context will believe the heading.

### F-5 The vocabulary file has dead types and one cast that hides a type gap

`lib/clim1508/climate-variable-map.ts`:

- `ClimateVariableConfigInterface$` and `ClimateVariableInterface$` are exported, and nothing uses them.
  They repeat interfaces that already exist, which is the drift that the vocabulary sets out to stop.
- `toObject()` ends with `as ClimateVariableConfigInterfaceWeTrack` over a `Record<string, unknown>`. The
  cast hides that `deserializeUrlValue` returns `unknown`.

### F-6 Unrelated one-line changes (a reminder under ADR-0002, which is Proposed)

- `lib/climate-variable-base.ts`: adds the comment `// GridTypes`.
- `lib/url-params/param-names.ts`: adds two blank lines at the end.

### Open from the review

- `region` placement: the descriptor table treats it as the config's `interactiveRegion`, but the slice
  puts it in the `map` group. This is an open question (STATUS.md).
