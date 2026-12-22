Source: the follow-up entry `03-history-entries-with-push-state.md` (Home Repo, frontend tracker, CLIM-1508 follow-up pull requests).
Snapshot date: 2026-12-04
Trimmed: the code-facts line re-headed: read on another branch, with the files that differ here named.

# One browser history entry per change, so the back button undoes it

Status: needs-triage
Type: task
Follow-up of: CLIM-1508 (a follow-up pull request, not part of CLIM-1508)
Code facts read at: branch `CLIM-1508_Map-Selection-Store` (another branch, not in this branch's
history), commit `6366396e`. The line numbers in `lib/url-params/build-map-url-params.ts` still match
this branch. `lib/url-params/parse-map-url-params.ts` and its examples file exist only on that other
branch; here the same reading code is inline in `hooks/use-url-sync.ts`, where line numbers differ (for
example, the `replaceState` calls are at lines 127 and 462).
Paths below are relative to `apps/src/` in that repository.

## What it is

Today the Map never adds a browser history entry. The back button leaves
the page instead of undoing the last change.

## Confirmed text

> Each change the person makes adds a browser history entry with `pushState`, so the back button undoes it. A follow-up PR, not in CLIM-1508. During implementation the work keeps an eye on it, and a follow-up entry is written for it.

## Code facts

### The address bar is only replaced

- The Map writer, `updateUrlWithDebounce` in `hooks/use-url-sync.ts`, waits
  300 ms (`window.setTimeout(..., 300)`, lines 101 and 124), builds the query
  with `buildMapUrlParams`, and calls
  `window.history.replaceState({}, '', newUrl)` at line 119.
- It passes `{}` as the history state, so any state already in
  `window.history` is discarded. The Download app does the opposite on
  purpose: `hooks/use-download-url-sync.ts:75-80` keeps `window.history.state`.
- A second, not debounced, `replaceState` is in the hand-built first-load
  block of `initializeWithDefaults` (`hooks/use-url-sync.ts:331-348`, the call at 348). A CLIM-1507 follow-up entry in the Home Repo (not copied) covers it.
- Other `replaceState` calls under `apps/src`:
  `hooks/use-download-url-sync.ts:80` and
  `lib/feature-toggling/apply-cookie-feature-toggle-from-url.ts:56`.

### Nothing handles history navigation

- A search of `apps/src` (and of the rest of `apps/`, outside
  `node_modules`) for `pushState` and `popstate` finds no match. Same for
  `onpopstate`.
- No router is in use there: no match for `react-router`, `useSearchParams`
  or `useNavigate`.
- The URL is read into the store once, at load, in the init effect of
  `hooks/use-url-sync.ts` (`updateMapStoreFromUrlParams`, line 237, called
  around line 420). Nothing reads the store again from the URL afterwards.
  This was read from the code, not observed in a browser.

## Not known yet

- Which changes count as "each change" (a map pan, a zoom, a control, all
  of them), and whether a burst of changes is one entry or several.
- What the back button must do in the Map after a `pushState`: the store
  does not follow the URL after load, so that is open.
- How this interacts with the 300 ms debounce.
- Whether the Download app and the language switcher are in scope.

## Comments
