# `lib/data-models/`

Models of the "what data" of climatedata.ca: the data a user wants to see, in both the Map and Download SPAs.

The "what data" fields are, by their URL names: `dataset`, `var`, `ver`, `th`, `scen`, `cmp`, `cmpTo`, `freq`, `dateRange`, `fcastType` and `fcastDisp`. This folder starts with `dataset` only. The other fields move here one at a time, as work touches them.

The models are defined apart from React components, routes, the WordPress API layer, and Redux slices. Each module holds constants and pure functions, with as few imports as possible. Import from `@/lib/data-models`.

- [`dataset.ts`](./dataset.ts) — the `dataset` URL field. Both SPAs need it in the URL, and its value is a number that WordPress provides. For now, the module gives only a stable way to know which dataset is current, so that code can check, for example, `currentDatasetKeyword === DatasetKeywords.S2D`.
