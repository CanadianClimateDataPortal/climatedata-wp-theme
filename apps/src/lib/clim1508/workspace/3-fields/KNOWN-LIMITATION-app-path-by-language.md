Source: the known limitation "app path differs by language" (Home Repo, frontend docs).
Snapshot date: 2026-12-04
Trimmed: vault links turned into plain names; the conversation id cut.

# Known Limitation: The App Path Differs By Language

The maps app and the download app run the same code in English and in French. Only the path in the URL changes with the language.

| App      | English path  | French path        |
| -------- | ------------- | ------------------ |
| Maps     | `/maps/`      | `/cartes/`         |
| Download | `/download/`  | `/telechargement/` |

The host selects the language:

- English: `climatedata.ca` in production, `dev-en.climatedata.ca` on dev.
- French: `donneesclimatiques.ca` in production, `dev-fr.climatedata.ca` on dev.

The query string fields have the same names in both languages, for example `var` and `dataset`.

**Rule for testing.**

- A test does not need to run in both languages, because the code is the same.
- Use the path that matches the host. Do not use an English path on a French host, or a French path on an English host.

**Related.** ClimateData-MapSPA (vault note, not copied) and ClimateData-DownloadSPA (vault note, not copied) describe the two apps. They are vault notes, and the link is the note name. Resolve it by name, not by path.

**Source:** Renoir, 2026-11-27.
