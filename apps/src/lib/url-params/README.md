# `lib/url-params/`

The query of the Map and Download pages, in both directions. Every function here takes its values as arguments and returns a result: none reads the store or the address bar, and none dispatches.

- **Write.** `buildMapUrlParams` and `buildDownloadUrlParams` make the query from store values. The url-sync hooks write it to the address bar, and the selectors `selectMapUrlSearch` and `selectDownloadUrlSearch` give it to the language switcher. Both call the same function, so the two cannot differ.
- **Read.** `findDatasetFromMapUrlParams`, `parseMapOnlyFromMapUrlParams` and `parseClimateVariableFromMapUrlParams` say what a Map query means. [`hooks/use-url-sync.ts`](../../hooks/use-url-sync.ts) stores what they return. The Download page has no reader here: its hook reads the query itself.

What is public is what [`index.ts`](./index.ts) exports, with one exception: import `parseClimateVariableFromMapUrlParams` from `./parse-map-url-params`. That file loads the climate variable classes and their React components, and a store slice that imports the index only to write a query must not load them through it.

The tests pin each query as an exact string, so they also pin the order of its parameters.
