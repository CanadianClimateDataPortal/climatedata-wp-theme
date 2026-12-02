# `lib/climate-variable-change/`

What to store when the person selects another climate variable, or picks a version of the current one. Each function reads only its arguments, and the caller stores what it returns. Outside the tests, [`context/climate-variable-provider.tsx`](../../context/climate-variable-provider.tsx) is the only caller, for the Map and the Download pages.

- `buildConfigForSelectedClimateVariable`: a value of the old variable stays only when the new variable offers it too. A field with no kept value has what the static configuration of the new variable sets, or nothing.
- `buildPayloadForVersionPick`: a stored scenario stays only when the picked version lists it.

The frequency of a Map link has its own rule, in [`lib/url-params/parse-map-url-params.ts`](../url-params/parse-map-url-params.ts). The two rules give different answers, so they are not one function:

- For a variable that is not S2D, a variable change keeps `months` and `seasons` when the new variable offers them. The Download page stores them as values for analyzed data. The link reader always drops them, because the Map shows them only as group labels.
- A variable change keeps no frequency between an S2D variable and a variable of another kind. The link reader has no old variable to compare with.

[`index.ts`](./index.ts) loads the climate variable classes and their React components. A file that the store loads must not import it.
