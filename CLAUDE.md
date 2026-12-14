# Working rules for this repo

- After every change to this codebase, commit it and push to `main` on GitHub straight away. Vercel deploys from `main`, so an unpushed change never reaches the live site.
- Internal team playbook on a public URL: never add confidential client data (contract terms, signing dates, real revenue figures). Calculator defaults stay labelled as examples. Facts in the `PARTNERS` list need a source link.
- Static pages: `index.html` (playbook), `osmos.html` (Osmos calculator page, also embedded as `osmos.html#calculator`), `assets/`. One Vercel function, `api/demos.js`, stores demo links shared by everyone (Upstash Redis via `KV_REST_API_URL` / `KV_REST_API_TOKEN`). No build step, no npm dependencies.
- Style follows Flam branding: warm near-black background, rose-beige gradient headings, white-to-peach accent pills and buttons as on flamapp.ai (`--accent` #ffd1c2, dark text; no olive, green or saturated orange), Inter medium. Keep every new colour in that warm family. Money-flow diagrams stay static.
- On partner pages the demo section comes before pricing.
- The spelling is "Flicks", never "Flix".

## Daily news check (`news.json`)

A scheduled run updates `news.json` every morning (India time). The page reads it at startup. Rules for that run and for anyone editing the file:

- Change **only** `news.json`. Never touch `index.html`, `osmos.html`, `api/` or any pricing, calculator default or CPM/CPC/CPA number.
- Shape: `{"updated":"YYYY-MM-DD","news":{"<partner id>":[{"d","t","s","u"}]},"facts":{"<partner id>":[{"i","t","u"}]},"log":[{"d","p","from","to","u"}]}`.
  - `news`: newest first, at most 5 per partner. `d` is the article's own date (`YYYY-MM-DD`, or `YYYY-MM` when the day is not certain), `t` one short line in our own words (never copied from the article), `s` the source name, `u` the https link to the article itself.
  - `facts`: leave a partner out unless a sourced item clearly replaces one of its "Today" facts. When it does, write the partner's full fact list (3 to 8 items; `i` is an icon id that exists in `index.html`), and add a `log` entry with the old line (`from`), the new line (`to`) and the source link. Never delete log entries.
- Only add an item when the article's date and claim were actually read in a search result or on the page. No guesses, no items without a link. If nothing new is found for a partner, leave its list as it is.
- Public sources only. No confidential client data, as everywhere in this repo.
- Run `node tools/check-news.js` before committing. If it fails, fix the file or do not commit.
