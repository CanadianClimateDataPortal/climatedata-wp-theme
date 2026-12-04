Source: a CLIM-1507 decisions file, lines 181 to 238 (a working folder outside this repo, CLIM-1508 workspace evidence).
Snapshot date: 2026-12-04
Trimmed: rules 3 to 6 and 17 (working process and the CLIM-1507 commit format) cut; rule 1 reworded without the tool setup.

# Comment rules

Rules Renoir set during CLIM-1507 (2026-11-30). They still apply to CLIM-1508. Numbers are kept from
the source, so gaps are rules that were about the working process.

1. **Simple, direct English.** Each comment and README is checked with the `simple-english` CLI
   before it is committed.
2. **"activate" and "activation" describe what the person does.** A DOM event name (`click`,
   `pointerup`) appears only where the code listens for that exact event.
7. **The archive is leads, not facts.** The archived workspaces of CLIM-1500, 1506 and 1507 were
   written in noisy, contradictory sessions. One example: an old review
   note was wrong. Where the archive and today's code disagree, **the code wins.**
8. **Core concept to keep:**
   - `climateVariable` is an instance of a class from `CLIMATE_VARIABLE_CLASS_MAP`
     (`ClimateVariableBase` and its subclasses), typed `ClimateVariableInterface`
     (provider `:51`).
   - It is rebuilt from the stored data, which has the shape `ClimateVariableConfigInterface`
     (`types/climate-variable-interface.ts:278`).
   - It can change when the `var` field changes.
   - Any change, `var` included, can change the values of other fields, such as `fcastType`,
     `dataset` and `ver`, and the rest listed in DATA-DESCRIPTOR-FIELDS.md (in 3-fields).
   - Renoir's message named `ClimateVariableConfigInterface`. Both names exist: the instance is
     `ClimateVariableInterface`, and the stored data is `ClimateVariableConfigInterface`.

### Comment rules Renoir set while reviewing a proposed comment (2026-11-30): ease of reading in the whole code base

The reader to serve is a developer who meets this code cold, as part of the whole code base,
with no ticket and no conversation. They bind every later proposal.

9. **Say what the file cannot show.** Renoir: "what I want to make obvious in comments is what
   we can't see just at looking at that file without comments." Do not restate a guard or a
   branch that the code a few lines down already shows (in that proposal: the `itemValue === shownValue`
   check is not restated).
10. **Name what lives elsewhere, exactly.** Library behaviour (Radix) and settings in another
    file get their exact names, so a reader can find them and knows what breaks if they change.
    In that proposal: "`Select.Item` selects on `pointerup` for a mouse, and on `click` for any other pointer
    type"; "`SelectContent` … sets `position` 'popper'", against the Radix default
    'item-aligned'. "Prevents this" without the prop name was not enough.
11. **Purpose first, then the case.** Open with the global purpose of the symbol, then go into
    the detail of when it applies. Renoir: "Let's give the global purpose before going into
    detail about when it is about itemValue === shownValue."
12. **Keep the mechanism that answers a likely misreading.** Renoir kept the React-prop framing,
    the `Select.Trigger` / `pointerdown` paragraph, the HTML `button` rule and the "why" paragraph,
    because a senior reader seeing `{...rest}` on a Radix `div` thinks "an `onclick` on a
    `div`". A cut for length must not remove the sentence that answers that.
13. **Short, but not at the cost of 9 to 12.** Revisions 9 and 10 grew "out of control"; a
    later merge then cut too much. Grow only by sentences that pass rule 9.
14. **Never put a private mental model in the code.** No "like an event emitter in Vue": it was
    Renoir's own picture, and nothing in the code dispatches an event.
15. **One point, one place.** The known gap (keyboard, assistive technology) is said once, in
    `@remarks`.
16. **Link, don't explain, what another symbol owns.** `@see` points to the place, with exact
    names, a few lines, not one per property. `{@link}` only with no import cycle and no import
    from a `.tsx` file; otherwise plain text with exact names.
