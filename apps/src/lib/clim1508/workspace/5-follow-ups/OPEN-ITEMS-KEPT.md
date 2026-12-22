Source: the open-items register of the CLIM-1508 workspace a working folder outside this repo, items Q-305 to Q-320.
Snapshot date: 2026-12-04
Trimmed: kept Q-305, Q-306, Q-307 (closed), Q-309, Q-313, Q-314 and Q-320; cut the items about the commits of another branch and about the working process.

# Open items kept for Path A

`Q-` means a question for Renoir. Ask one per message. The numbers come from the source register and are
not renumbered. STATUS.md (in 1-start) lists which of these block the next field.

## Q-305 Two fallbacks differ in the code

State: open
Opened: 2026-12-02
Blocks: the resolvers for `fcastType` and for the S2D `freq`.

Two fallbacks differ in the code: `fcastType` EXPECTED (the getter) against UNUSUAL (some components),
and the S2D frequency SEASONAL (the getter) against MONTHLY (some components). These are findings for
Renoir, per CMP-1. Details: COMPONENT-FALLBACKS.md and FIELD-INVENTORY.md (in 3-fields).

Question: which value is the intended fallback for each?

## Q-306 REQ-5 names `&layerOpacity`, the code has `dataOpacity` and `labelOpacity`

State: open
Opened: 2026-12-02
Blocks: nothing.

REQ-5 of CONFIRMED-CODES.md names the URL parameter `&layerOpacity`. The code has `dataOpacity` and
`labelOpacity`, not `layerOpacity`.

Question: should REQ-5 name the two parameters the code has?

## Q-307 URL values stored unchecked: OUT-5 or EDGE-2? (closed)

State: closed, 2026-12-02
Opened: 2026-12-02

At `46e540e0` the code stores these URL values without a validity check: `scen`, `ver`, `region`,
`dataVal`, `clr`, `clrType`, `avg`. EDGE-2 asks to replace a value that is no longer valid. OUT-5 keeps
the URL behaviour as it is.

Options were: O-1, keep as today (OUT-5); O-2, replace each value at load when it is not valid (EDGE-2);
O-3, replace at load only `scen`, `region` and `cmpTo`. Example URL: `var=hottest_day&ver=no-such-version`.

Answer, Renoir, 2026-12-02: O-1. "We do what we can with what we have." Fields move into the store with
the behaviour they have at `46e540e0`. No new validity check is added. The unchecked URL values keep what
the URL gives. OUT-5 holds.

## Q-309 On Climatology, "Mask Low Skill" is disabled but reads as checked

State: open
Opened: 2026-12-02
Blocks: nothing.

On Climatology, the "Mask Low Skill" checkbox is disabled but still shows as checked, while the map shows
no hatching. This is today's behaviour, seen in Renoir's screenshots. It is a candidate for STRETCH-1.

Question: should this go into STRETCH-1?

## Q-313 Is `region` a data field or a map field?

State: open
Opened: 2026-12-02
Blocks: nothing in the code today. The slice places `region` under `map`.

REQ-6 gives `region` as its example of a concept. On 2026-12-02 Renoir said `region` is map state, like
the map position (`lat`, `lng`, `zoom`), not data. This was his current view; the categorization was
still uncertain for him. URL-VOCABULARY.md section 2.1 and trace 12 call it open. STATUS.md SQ-2.

Question: is `region` settled as a map field?

## Q-314 Download: a return to the variable step stores a null threshold

State: parked
Opened: 2026-12-02
Blocks: nothing.

Found on another branch, by code reading and a store-level example, not in a browser. In the Download app,
a return to the variable step stores a null threshold over the configured one. `hottest_day` loses
`tx_max` until the variable is selected again. Download is outside CLIM-1508 (OUT-3), so this is a
candidate follow-up.

## Q-320 A link that holds only `dataOpacity` and `labelOpacity` loses both

State: parked
Opened: 2026-12-02
Blocks: nothing.

A link that holds only `dataOpacity` and `labelOpacity` loses both: such a URL runs the no-parameter
bootstrap. The behaviour is the same at `46e540e0`. This is a candidate follow-up.
