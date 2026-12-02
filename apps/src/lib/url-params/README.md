# `lib/url-params/`

The query of the Map and Download pages, in both directions. The functions that the app uses (the ones that are not in a test or an examples file) read their arguments and the static configuration of the climate variables. They do not read the store or the address bar, and they dispatch nothing.

- **Write.** `buildMapUrlParams` makes the query from store values. `buildDownloadUrlParams` sets them in a list of parameters that the caller passes. The url-sync hooks write the query to the address bar, and the selectors `selectMapUrlSearch` and `selectDownloadUrlSearch` give it to the language switcher. Both call the same function, so the same store values give the same query. The address bar can be behind the selector: the Map hook waits 300 ms before a write, and skips a write when only `lat` or `lng` moved by 0.0001 or less.
- **Read.** `findDatasetFromMapUrlParams`, `parseMapOnlyFromMapUrlParams` and `parseClimateVariableFromMapUrlParams` say what a Map query means. [`hooks/use-url-sync.ts`](../../hooks/use-url-sync.ts) stores what they return. The Download page has no reader here: its hook reads the query itself.

[`index.ts`](./index.ts) exports the public names, with one exception: import `parseClimateVariableFromMapUrlParams` from `./parse-map-url-params`. That file loads the climate variable classes and their React components, and nothing that the index exports loads a React component. The split has no effect yet, because the store slices that import the index load the classes by another import, `store/climate-variable-slice.ts`.

The tests pin each query as an exact string, so they also pin the order of its parameters.
