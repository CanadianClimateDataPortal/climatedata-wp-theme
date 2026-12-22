Source: a findings note of 2026-11-30 on the selector set, kept as evidence in the CLIM-1508 workspace of a working folder outside this repo.
Snapshot date: 2026-12-04
Trimmed: the factory sketch (superseded by Path A), the CLIM-1507 triage and the first-load issue decision cut; renamed, because "three layers" here is not the set-aside draft of that name.

# Component fallbacks and the "chosen" signal per field

Renoir sees `var`, `dataset`, `ver`, `th`, `scen`, `cmp`, `cmpTo`, `freq`, `dateRange`, `fcastType`,
`fcastDisp` and `avg` as one set: the URL parameters that select what data to show. Three things act
on it: getters with fallbacks, "did the person choose it", and "is it written to the URL".

Code read on 2026-11-30 at commit `207b9075` (a CLIM-1507 review commit, not in this branch's
history), so line numbers can differ here. Paths are relative to `apps/src/`. `iface` =
`types/climate-variable-interface.ts`, `base` = `lib/climate-variable-base.ts`, `W` =
`lib/url-params/build-map-url-params.ts`. Every key except `dataset` lives in `climateVariable.data`.
FL-n codes refer to an earlier field inventory (not copied).

## Renoir's starting case for CLIM-1508

Renoir's example, 2026-11-28, verbatim. "Examples picked at random to make a point":

```ts
export const ExampleComponent = (
    props: ExampleComponentProps,
): React.ReactNode => {
    const {
        className = '',
        // ...
    } = props;
    // ...
    const { climateVariable } = useClimateVariable();
    const { locale } = useLocale();
    const forecastType =
        climateVariable?.getForecastType() ?? ForecastTypes.UNUSUAL;
    const forecastDisplay = climateVariable?.getForecastDisplay();
    const isForecast = forecastDisplay === ForecastDisplays.FORECAST;

    const decimals = climateVariable?.getUnitDecimalPlaces() ?? 0;
    const dateRange = useMemo(() => {
        return climateVariable?.getDateRange() ?? ["2040", "2050"];
    }, [climateVariable]);
    const unit = climateVariable?.getUnit() ?? '';
    const climateVariableTitle = climateVariable?.getTitle() || variableList?.[0]?.title || '';
    const thresholds = climateVariable?.getThresholds() ?? [];
    const threshold: string = climateVariable?.getThreshold() ?? '';
    const variableId = climateVariable?.getId() ?? '';
    // ...
};
```

His words: "A mix of Functional Programming (lens) and High-order functions; like factories and
ways to have type-safe function (accepting a closure giving the logic as its argument, and the
fallback, etc.) that returns a function." And: "When I say 'repeated' I also mean how many times
it's initialized, sometimes the same with different names, different safety checks and
fallback ... that are .. written differently."

## 1. One row per field

| Field | Stored | Getter and fallback | How "chosen" is known today | Written to the URL when |
|---|---|---|---|---|
| var | `id` (iface:280) | `getId` base:124, none | not known; always set by a pick or a link | `id` is truthy (W:46) |
| dataset | `map.dataset` (`types/types.ts:228`) | no getter; the reader falls back to the first dataset (`hooks/use-url-sync.ts:416`) | not known | set (W:131) |
| ver | `version` (iface:301) | base:154, else `versions[0]`, else null | undefined until a pick or a link; `Dropdown` intent on the Map | not equal to config (`simpleConfigurations`) |
| th | `threshold` (iface:307) | base:162, else `thresholds[0].value` | undefined until a pick; `Dropdown` intent | set and the config has thresholds (W:50-53); no default check |
| scen | `scenario` (iface:313) | base:177, valid for the version, else `getDefaultScenario` | undefined until a pick or a link; `Dropdown` intent | set (W:55); no default or version check |
| cmp | `scenarioCompare` (iface:316) | base:217, else `false` | the value is the choice (checkbox or link) | `=== true` (W:60) |
| cmpTo | `scenarioCompareTo` (iface:319) | base:222, valid, else null | undefined until a pick; `Dropdown` intent | `cmp` true and set (W:63); no version check |
| freq | `frequency` (iface:355) | base:293, else null; S2D `lib/s2d-climate-variable.ts:85`, else `SEASONAL` | undefined until a pick; `FrequencySelect` intent | `simpleConfigurations` |
| dateRange | `dateRange` (iface:393) and `dateRangePicked` (iface:401) | base:350, else `getDefaultDateRange`, else `["2040","2070"]` | S2D: the flag. Non-S2D: not known (UNVERIFIED whether its controls store on mount) | S2D: flag. Non-S2D: not equal to config `dateRange` (W:68-83) |
| fcastType | `forecastType` (iface:482) | base:593, else `EXPECTED` | undefined until a pick; `Dropdown` intent | `simpleConfigurations` |
| fcastDisp | `forecastDisplay` (iface:487) | base:597, else `FORECAST` | undefined until a pick; `Dropdown` intent | `simpleConfigurations` |
| avg | `averagingType` (iface:416) | base:369, else `averagingOptions[0]` | Map: link only. Download: a RadioGroup, where intent is off (`isMap` gate, from the prop name, UNVERIFIED) | `simpleConfigurations` |

## Fallbacks in components that contradict the getter

- **dateRange (verified).** `components/map-layers/median-only-variable-values.tsx:35` uses
  `["2040","2050"]`; `components/map-layers/raster-precalculated-climate-variable-values.tsx:43`
  uses `["2041","2070"]`; the getter's own fallback is `["2040","2070"]` (base:354). They only
  run when `climateVariable` is null. The field also has two "defaults": the writer compares
  against config `dateRange`, the getter falls back to `defaultDateRange`.
- **fcastType (verified).** `?? ForecastTypes.UNUSUAL` in `components/map-layers/location-modal-s2d.tsx:246`
  and `location-modal-s2d-forecast-summary.tsx:126,320`; the getter returns `EXPECTED` and is
  non-null, so these fallbacks never run. Renoir's own 1508 example carries this contradiction.
- `?? ''` on ver, th, scen, var only coerces to string; not a different default.

## Where the notes disagree with the code (code wins)

- FL-10 has no `dateRangePicked` gate. FL-12 and FL-13 type the getters `| null`; in code they
  are non-null.
