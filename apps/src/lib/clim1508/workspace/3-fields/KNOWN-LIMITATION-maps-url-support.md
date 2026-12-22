Source: the known limitation "maps URL support starts at /maps/" (Home Repo, frontend docs).
Snapshot date: 2026-12-04
Trimmed: links fixed for this folder; one mention of agents and the conversation id cut.

# Known Limitation: Maps App URL States We Support

The maps app keeps its state in the URL query string. Its path is `/maps/` in English and `/cartes/` in French, with the same code behind both. See KNOWN-LIMITATION-app-path-by-language.md.

We do not support every combination of query fields. We support only the states that a person reaches from a valid start with the controls on the page.

**Why.** Support for every URL state needs more code than this team can maintain, on a codebase that carries a lot of tech debt. The codebase changed hands twice, and the team is small.

**Where support starts.** A valid start is one of these two URLs, shown here with the English path:

- `/maps/` with no query string. The app then sets `var` and `dataset` to the first ones available.
- `/maps/?var=<string>&dataset=<number>`, with values that the page itself put in the URL.

The placeholders show the shape only. The values differ from one environment to another. We make no claim that the app reaches a valid state from a URL that does not have both `var` and `dataset`, other than `/maps/` alone.

From a valid start, a person uses the controls on the page to reach other states.

**Rule for testing.**

- A URL with fields removed or edited by hand is outside the supported states. A failure on such a URL is not a bug.
- To report a bug, write the steps from a valid start with the page controls.

DATA-DESCRIPTOR-FIELDS.md lists the URL fields themselves.

**Source:** Renoir, 2026-11-27.
