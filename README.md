# Better Quezon City

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Budget data: BetterGov.ph API](https://img.shields.io/badge/Budget%20data-BetterGov.ph%20API-0b4fd9)](https://budget.bettergov.ph/docs)
[![Stack: React 19 + Vite](https://img.shields.io/badge/Stack-React%2019%20%2B%20Vite-61dafb)](https://vite.dev/)

An independent community LGU transparency portal for **Quezon City, Metro Manila** — modeled on the
pattern of [BetterSolano.org](https://bettersolano.org), [BetterCalauan.org](https://bettercalauan.org),
[BetterOrmoc](https://betterormoc.org), and [BetterLasPiñas](https://betterlaspinas.org): emergency
hotline bar, service finder, popular services, city at a glance, weather and map, history,
leadership, latest updates, and contact — with services and news **inside the portal**, not
redirected out.

> Better Quezon City is an independent civic project, not an official Quezon City Government
> website. For official transactions use [quezoncity.gov.ph](https://quezoncity.gov.ph) or
> [QC E-Services](https://qceservices.quezoncity.gov.ph/).

Cost to the People of Quezon City = ₱0. Volunteer-run.

> **Maintainers:** read [`DOCUMENTATION.md`](DOCUMENTATION.md) first — project map, data sources,
> known gotchas, and the **mandatory append-only changelog** (every change gets your own row:
> added / changed / removed + bug or PR link). See also [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Pages

| Route | What is on it |
| --- | --- |
| `/` | Hotlines, service finder, popular services, at-a-glance stats, live FY2027 budget snapshot, history timeline, weather + map, leadership, latest news, contact strip |
| `/services` | Searchable directory of all official QCitizen guides (synced), filterable by category |
| `/services/:slug` | Full guide text, rendered inside the portal with source + updated date |
| `/government` | Mayor & Vice Mayor, district representatives (Budget API mapping), official directory links |
| `/budget` | FY2027 budget in scope — live from the BetterGov.ph Budget API: per-version totals (compared, never added), status bridge, DPWH offices, API disclaimers verbatim. Full ledger: [quezon-city-budget.lovable.app](https://quezon-city-budget.lovable.app) |
| `/statistics` | PSA population/barangays/area facts, population chart, per-version budget bars |
| `/news`, `/news/:slug` | Latest city posts synced from quezoncity.gov.ph, readable here |
| `/contact` | City Hall trunkline, QC Helpline 122, official emails and hotlines |
| `/faq`, `/terms`, `/privacy`, `/accessibility`, `/sitemap` | Portal information pages |

## Data sources (no backend of our own)

Everything is fetched from public APIs or synced snapshots — there is no server or database to run:

- **Budget figures — live:** [BetterGov.ph Budget API](https://budget.bettergov.ph/docs). Scope follows the
  official transparency-portal template: DPWH lines under Quezon City 1st & 2nd District Engineering
  Offices, plus lines in the four programs whose titles name Quezon City in NCR (whole-word rule,
  region filter client-side). Amounts are as published (NEP vs House Bill 10858 compared, never
  added; dash ≠ zero; one-version-only = candidates). API disclaimers are printed verbatim.
- **Service guides + news — synced snapshot:** the QC site's WP REST content endpoints are restricted
  by its security plugin (Kadence, HTTP 401), so `scripts/sync-qc-content.mjs` enumerates guides via
  the public sitemap, news via the RSS feed, fetches each article page, cleans it (scripts/widgets
  removed, guide links rewritten to internal routes), downloads featured + body images resized locally
  under `public/qc-media/images/`, mirrors linked city pages (programs, departments, notices) into
  `qc-pages.json` served internally under `/inside/…`, and writes committed snapshots to
  `public/qc-data/qc-guides.json` / `qc-news.json` / `qc-pages.json` (fetched lazily at runtime, so
  they never bloat the JS bundle). Re-run to refresh:
  ```bash
  bun run sync:qc            # guides + news
  node scripts/sync-qc-content.mjs --news-only
  ```
- **Weather:** [Open-Meteo](https://open-meteo.com) for Quezon City (no key). **USD/PHP:**
  [open.er-api.com](https://open.er-api.com) (no key). **Clock:** Asia/Manila. **Map:** OpenStreetMap embed.
- **Facts** (hotlines, officials, stats, history): sourced from official portals — see
  `src/data/qc.ts` comments. Nothing is invented; verify against the linked sources.

- **City Council — synced snapshot:** `scripts/sync-qc-council.mjs` fetches the council directory from
  [qccouncil.quezoncity.gov.ph](https://qccouncil.quezoncity.gov.ph/councilors) (councilors by district,
  committees, contacts, background, listed ordinances/resolutions, photos resized locally) into
  `public/qc-data/qc-council.json`. **Automation:** `.github/workflows/sync-qc-content.yml` runs both
  syncs daily on GitHub Actions and commits changes back — no server needed. (The workflow activates once
  this repo is pushed to GitHub.)

## Run it locally

```bash
bun install     # or: npm install
bun run dev     # http://localhost:5173
bun run build
bun run sync:qc # refresh QC guides/news snapshot
bun run sync:council # refresh QC council directory snapshot
```

Design system: `ui-ux-pro-max` "Accessible & Ethical" (persisted in `design-system/`): navy
`#0F172A` + blue `#0369A1`, Atkinson Hyperlegible, 44px targets, visible focus rings, reduced-motion
support. SPA routing — any static host must send unknown paths to `/index.html`.

## License

MIT — see [`LICENSE`](LICENSE). Budget data carries the BetterGov.ph API notices printed on the
Budget page; city guides/news are property of the Quezon City Government, shown with source
attribution. Budget documents are works of the Philippine government.

Maintained by [@torralbaronnel-source](https://github.com/torralbaronnel-source).
