# DOCUMENTATION.md — Better Quezon City (main portal)

This file is the project's **living record**: what exists, where it lives, what
changed, who changed it, and which bugs were found/fixed. It is the first place
a maintainer should look before touching anything — and the place every change
must be written down.

> **Maintainer rule (mandatory):** Every change — add, edit, remove, sync,
> config, docs — must append **your own row** to the
> [Changelog](#changelog--append-only-maintainer-rows) table in the same
> commit/PR, before it is merged. No row = not done.

---

## 1. What this project is

Better Quezon City is an independent, volunteer-run **transparency portal**
for Quezon City, Metro Manila (`https://betterquezoncity.org/`). It is **not**
an official QC Government website. Design principle, in all of its existence:

- **Everything is for public use** — free, no account, no paywall, no ads,
  no trackers. Data tables are downloadable (CSV) for reuse with attribution
  to the source named on each page.
- **Truthful, without prejudice** — LGU-published content is mirrored for
  readability but **labeled "LGU-published" and unverified**. Accountability
  records come from national sources (COA, COMELEC, PSA, DBM, BIR, PhilGEPS,
  Ombudsman/courts). No invented details, ever: if it is not in a cited public
  record, it does not go on the site.
- **Plain language first** — jargon gets a *"Sa simpleng salita"* explanation
  so readers who are not fluent in English still understand.

Stack: React + Vite + TypeScript SPA. **No backend, database, accounts, or
cookies of its own.** Content = committed JSON snapshots (`public/qc-data/`)
synced from official sites + live public APIs. Deployed via Lovable
(GitHub `main` → Publish button in Lovable takes changes live).

Sibling projects (separate repos, separate changelogs):
`torralbaronnel-source/betterquezoncity-budget` (standalone FY2027 budget
portal) and the directory listing PRs in `jmacj/better-lgu-directory`
(#567 main portal, #570 budget portal).

## 2. Project map

| Area | Files | Notes |
| --- | --- | --- |
| Routes | `src/App.tsx` | `/`, `/services`, `/bir`, `/government/*`, `/budget`, `/procurement`, `/statistics`, `/news`, `/inside/*`, `/health-centers`, info pages |
| Layout/nav/footer | `src/components/Layout.tsx` | Dropdown nav, hotline ticker, Manila clock, weather/USD utility bar |
| Live APIs | `src/lib/api.ts` | BetterGov Budget API (scope, districts, hearings, NEP rollups), PhilGEPS Meilisearch search, Open-Meteo, USD/PHP |
| Snapshot loaders | `src/lib/qcContent.ts`, `src/lib/qcCouncil.ts` | Lazy memoized fetchers for `public/qc-data/*.json`; `rewriteQcHtmlLinks` also sanitizes HTML |
| BIR hub logic | `src/lib/birTax.ts` | TRAIN calculators, deadline generator, BetterGov Open Data collections loader (live + snapshot fallback) |
| CSV downloads | `src/lib/csv.ts` | Shared exporter (formula-injection guarded) |
| Static facts | `src/data/qc.ts`, `salaries.ts`, `elections2025.ts`, `saln.ts`, `psa-population.ts` | Hotlines, DBM salary schedules, 2025 COMELEC-via-Rappler tally, SALN curated records (empty until official releases), PSA census series |
| BIR content | `src/data/bir-rdos.ts`, `bir-content.ts`, `bir-collections.ts`, `bir-psgc.ts` | RDO jurisdictions (RAO 4-2019), forms/eServices guides, collections snapshots |
| Public-record data | `src/data/publicRecord.ts`, `formerOfficials.ts`, `sk-officials.ts` | COA audit facts, documented personal issues (citation-required), former-official cases, verified SK rosters |
| Sync scripts | `scripts/sync-qc-content.mjs`, `scripts/sync-qc-council.mjs` | Regenerate snapshots; daily GitHub Actions auto-sync for QC content |
| Snapshots | `public/qc-data/*.json`, `public/qc-media/` | Guides, news, mirrored pages, barangays, health centers, servants, council, zonal values, PSA 2024 |

### Data sources (never invent; always cite on the page)

- Budget/procurement/tax figures: **BetterGov.ph APIs** (Budget API `budget.bettergov.ph`, transparency search `search2.bettergov.ph`, Open Data Portal `data.bettergov.ph` datasets 8/17/20) — sources are DBM/PhilGEPS/BIR documents.
- City content (guides, news, departments, programs, barangays, health centers): **synced from quezoncity.gov.ph** (WP REST content endpoints return Kadence 401, so sync uses sitemap + RSS + article extraction). Always labeled LGU-published/unverified for claims.
- Elections: **COMELEC** media-server tally via Rappler (partial/unofficial — page says so) + COMELEC official dashboard link. Barangay-level: 2023 BSKE winners (incumbents); defeated totals exist only in COMELEC Certificates of Canvass (requestable, not an open dataset).
- Statistics: **PSA** (OpenSTAT PXWeb tables `0211A6DAPG0` city series, `0171A6DTHP6` 2024 POPCEN by barangay). Barangay RBI counts are LGU registry data and are labeled RBI ≠ PSA census.
- Salaries: **DBM** NBC 601 / LBC 172 (EO 64 third tranche, 2026) + LGC grades. SALN: only from curated official releases (`src/data/saln.ts`); otherwise Ombudsman MC No. 3 (2025) request route. No estimated figures, ever.
- BIR: official BIR pages/issuances only (Citizen's Charter directory, RAO No. 4-2019 jurisdictions, RR 8-2018 / RR 11-2018 Annex E tables, Tax Reminder). BIR API Marketplace is authorized-access only and deliberately **not** integrated.

## 3. How to work on this repo

```bash
bun install
bun run dev        # http://localhost:5173
bun run build      # tsc + production build — must pass before requesting review
bun run sync:qc    # refresh QC LGU snapshots (guides/news/pages/barangays/health/servants)
bun run sync:council
```

Workflow (see also `CONTRIBUTING.md`):

1. `git fetch user` first — Lovable may have committed a `lovable-sync` on
   `main`. Integrate fast-forward only; do not force-push real work.
2. Branch: `feat/…`, `fix/…`, `sync/…`, `docs/…`, `chore/…`.
3. Make the change → `bun run build` → browser-verify the affected pages.
4. **Append your changelog row below (mandatory).**
5. Commit (`<type>: <summary>` + body naming data sources; template in
   `.gitmessage`), push, open PR with the PR template filled in
   (Description / Data sources / Testing / Checklist).
6. After merge: **Publish in Lovable** or the change will not be live.

### Known gotchas (learned the hard way — check here first when something looks broken)

- **Stale Vite HMR transforms:** new routes/code intermittently missing in the
  browser (`Page not found` for a route that exists). Kill the `:5173`
  listener and restart `bun run dev`; hard-reload the tab (Ctrl+Shift+R).
  Production `bun run build` passing is the reliable check.
- **Dev servers expire after ~1 hour** in the agent harness (SIGTERM).
  Restart with `bun run dev` (main :5173, budget portal :8080).
- **Lovable divergence:** Lovable may commit on `main` (`lovable-sync`) or the
  maintainer may edit in Lovable directly. Always `git fetch user` and
  reconcile before pushing; resolve conflicts by merging intent, not by
  discarding either side.
- **QC site blocks hotlinks** (`Cross-Origin-Resource-Policy: same-site`) and
  WP REST is Kadence-401 — images must be localized at sync time; never
  hotlink quezoncity.gov.ph media.
- **Council site TLS:** `qccouncil.quezoncity.gov.ph` has an incomplete cert
  chain for Node — the sync script uses undici (pinned v7) with relaxed TLS
  **in the sync script only**. Never ship relaxed TLS to the browser app.
- **PhilGEPS details:** `organization_name` is filterable on `philgeps` but
  not on `philgeps_organizations`; document-fetch by id returns
  `invalid_api_key` — search POST is the working path. Reference ID equals
  Contract No. on ~92% of QC rows (merged display is intentional).

## 4. Changelog — append-only maintainer rows

**Rules:**

- Append **one row per change** (per commit or PR). Newest rows go at the
  **bottom** of the table.
- **Never edit or delete another maintainer's row.** Corrections are a new
  row that references the old one (e.g. `Corrects row 2026-…: …`).
- Fill every column. If something does not apply, write `—`.
- `Added / Changed / Removed` must name files or routes. `Bug/Issue/PR`
  links the GitHub issue/PR/commit that motivated the change.
- Data changes must name the source (agency/API/table) in `Notes`.

Template row (copy, then fill):

```markdown
| YYYY-MM-DD | [@your-handle](https://github.com/your-handle) | `path/or/route` | Added: … | Changed: … | Removed: … | #PR / BUG-ID / — | Source: … |
```

The Maintainer column must be a **linked GitHub profile**
(`[@handle](https://github.com/handle)`) — name + link, so any row can be
traced to its author in one click.

| Date | Maintainer | Area / Files | Added | Changed | Removed | Bug / Issue / PR | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | (seeded history) | Pre-changelog work reconstructed from git log: initial portal + services/news/government/budget/statistics pages; PhilGEPS procurement (`/procurement`); 2025 elections complete record (`/government/elections`); 142-barangay directory + health centers; SALN sections; prescribed salaries (DBM) | — | — | commits ≤ `f18f054` | Seeded when this file was created; dates before today are grouped here rather than invented |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `betterquezoncity` + `betterquezoncity-budget` (GitHub settings/templates) | `.github/PULL_REQUEST_TEMPLATE.md`, issue templates (bug/feature/data-correction), `CODEOWNERS`, `CONTRIBUTING.md`, `.gitmessage` in both repos; repo descriptions/homepages/topics aligned via API | Discussions/Wiki disabled on both repos | — | `c5559e9`, budget `3384239` | Templates adapted per repo (sync scripts vs build/test/lint) |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `index.html`, budget `Chrome.tsx`, directory PR #567 | Custom domain `betterquezoncity.org` in canonical/OG URLs and budget backlink; PR #567 row + body updated to live domain and own repo, Status Active (body edited in maintainer's logged-in browser, first-person) | — | Stale Lovable-subdomain domain field in PR #567 | PR #567, `35d4490`, budget `1ad7e25` | Directory PRs live in `jmacj/better-lgu-directory` (fork branches only; never push upstream) |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/bir` (`src/pages/Bir.tsx`, `src/lib/birTax.ts`, `src/data/bir-*.ts`, `public/qc-data/qc-zonal.json`) | BIR hub: RDO finder (142 barangays → RDO 28/38/39/40), deadline calendar, TRAIN calculators, forms/eServices guides, QC collections chart (live + snapshot), zonal lookup (8,346 rows, DO 007/033/035/037-2024) + estimator | Nav: Services → BIR taxes & RDO finder; Statistics → BIR collections | — | `124d8ae` | Sources: RAO 4-2019, Citizen's Charter 2024, RR 8-2018, RR 11-2018 Annex E, BetterGov Open Data datasets 20/17 (BIR). BIR API Marketplace not integrated (authorized-only) |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `ArticleDetail`/`MirrorPage`/`News`/`Services`/`HealthCenters`/`Budget`/`Elections`/`Info` | "LGU-published" labels with unverified-claims notices; Budget accountability section (COA opinion + ₱31.434B revenue, DILG FDPP, FOI); COMELEC official dashboard link; DOH NHFR cross-check link | FAQ/Terms sourcing policy rewritten | Presentational parity with LGU site | `afa9384` | Principle: mirror ≠ endorse; accountability records are national-source |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `src/components/TermRecord.tsx`, `CouncilorDetail`, `Government` OfficialDetail, `CouncilProfiles` | Term-record sections (term, 2025 votes/rank matched 36/36 elected councilors, role/committee, measure counts, COA context, scoped issues bullet); LGU bios moved behind collapsed "LGU-published" disclosures | Councilor measure headings → "Authored … (council listing)"; directory cards show measure counts | Promotional bio presentation | `47f4769`, `656952f` | No grades/editorials; issues only with citations |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `src/data/publicRecord.ts`, `SalnSection`, `Barangays` detail, `Budget` | Expanded city audit (COA opinions CY2020–2024 + CY2025 announced, revenue/RPT figures), personal-audit bullet (salary vs SALN vs disallowance, plain-language), SALN explainer + Ombudsman request steps; first documented issue: Brgy. Quirino 3-B (Claro) PB Tagle preventive suspension (₱22.28M, Oct 2026) | — | — | `656952f` | Sources: COA AAR/FAQ, Philstar (COA AFR 2024), Inquirer/Tribune (Ombudsman order reports) |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/government/former-officials` (`src/pages/FormerOfficials.tsx`, `src/data/formerOfficials.ts`) | Single former-officials page: Bautista (convicted OOPTS 2025; acquitted solar), Cuña (convicted both), De Guzman (SC-affirmed graft ₱6.41M + ghost-employee conviction), Paulate (ghost contractors ₱1.109M), Macapugay (Manor Hotel fire 2019), 2020 SAP preventive suspensions (labeled not convictions) | — | — | `e0b46e7` | Court/Ombudsman records only; acquittals shown; appeal-status caveats stated |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `src/lib/csv.ts`, `Bir`/`Elections`/`FormerOfficials` downloads, `Info` Terms/FAQ, footer | CSV downloads for BIR collections, zonal rows, 2025 results, former-official cases; "Free public use & reuse" policy in Terms/FAQ/footer | — | — | `acaf964` | Principle: transparency site in all its existence — no account/paywall/tracking; reuse with attribution |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `Sitemap` official resources, footer links | Grouped directory: BetterGov tools (Transparency/Budget/Open Data/SALN Tracker/Guides/Juris/Dynasties/LGU/About), QC LGU, national government (Gov.PH, Gazette, COA, COMELEC, DBM, DILG FDPP, PSA, BIR, PhilGEPS, Ombudsman, E-Library, Sandiganbayan, Open Data PH, FOI, BLGF) | — | — | `c829b34` | All URLs verified live at addition time |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `Barangays.tsx` (detail + index), `scripts/sync-qc-content.mjs`, `src/data/sk-officials.ts` | Structured Barangay Officials section (Sangguniang Barangay kagawads cleaned/numbered; SK chairperson + SK kagawads/secretary/treasurer when published); SK Chairperson line on index cards; sync extractor parses SK lists when LGU publishes them | Merged with maintainer's own Lovable edit (`2dea244`/`c38ecc4`) keeping top-of-page placement | Duplicate bottom officials block | `42b1169` | SK kagawad names are absent from LGU profiles (verified Dec 2026) — Commonwealth seeded from QC Council Resolution SP-9655 S-2024 only; other barangays show honest not-published note → COMELEC canvass |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `Statistics`, `Barangays`, `Bir` (PSA/BetterGov reuse) | PSA OpenSTAT: city census series 2010/2015/2020/2024 + growth rates (table `0211A6DAPG0`) with CSV; barangay 2024 POPCEN counts on profiles (`0171A6DTHP6`, 142/142 matched, sums to 3,084,270) distinct from RBI; directory-wide CSV. BetterGov dataset 8: BIR PSGC annual QC series 2005–2024 long-view + CSV | `src/data/psa-population.ts`, `public/qc-data/qc-psa2024.json`, `src/data/bir-psgc.ts` added | — | `08ca852` | PSGC annual 2020–2024 matches dataset-20 monthly sums to ±0.01M rounding |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Bug hunt (full scan) → `qcContent.ts`, `csv.ts`, `Procurement.tsx`, `App.tsx`, `Government.tsx`, sync scripts | Fixes: BUG-1 HTML sanitizer (script schemes) at render + both sync scripts; BUG-2 CSV formula-injection guard (shared helper reused by Procurement); BUG-4 hash-selector crash guard; BUG-5 empty-districts fallback; BUG-3 category update moved to `useEffect` with per-name max-count merge; BUG-6 aggregate no longer falls back to `hits[0]` | `.gitignore`: `.bug-hunter/` | Local accidental escaper in Procurement (replaced by shared helper) | BUG-1…BUG-6, commits `9e1b917` `ac19df9` `8eb4189` `bf73feb` `7961788` | Pipeline artifacts in `.bug-hunter/` (gitignored, local): triage/recon/findings/skeptic/referee/fix-report/report.md. BUG-3 was referee NOT_A_BUG and BUG-6 MANUAL_REVIEW — hardened anyway per maintainer instruction "fix all" |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `DOCUMENTATION.md` (this file) | This changelog system + project map + gotchas | `CONTRIBUTING.md` workflow step added; `README.md` pointer added | — | this commit | Row template in §4; append-only rule |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `DOCUMENTATION.md` (changelog Maintainer column) | — | All maintainer names are now linked GitHub profiles (`[@handle](https://github.com/handle)`); template updated to require name + link | Plain-text handles | this commit | GitHub name + link dapat, per maintainer instruction |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/public-notices` legislative section (`PublicNotices.tsx` IssuancesSection), `scripts/sync-qc-content.mjs`, `public/qc-data/qc-issuances.json`, `src/lib/qcContent.ts` loader | Integrated EO/MC/Ordinances/Resolutions/Annual/Transparency listings (3,593 items) fetched from the LGU DataTables AJAX endpoint (`getpostsfordatatables` per term) — previously JS-only shells not in snapshot; sync script now generates `qc-issuances.json` (`--issuances-only` + full sync), daily auto-sync covers it | Legislative section is now a checked, filterable table (type/term/search, show-more, CSV) replacing static official-links list | — | this commit | Fact-checks: series-year vs posted-date consistency, duplicate numbers, future dates; SP-number cross-match vs council-sync authored listings (badge only on match). Endpoint/terms verified live Dec 2026 |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/public-notices` copy (`PublicNotices.tsx`, `Layout.tsx` nav, `Info.tsx` sitemap) | — | Page copy rewritten in short third-person civic labels: H1 “Public Notices”, neutral verification-basis and source notes, short CSV button labels; issuances lede/methodology de-first-personed | First-person/Taglish explainer paragraphs (“sinuri namin”, “Paano namin fina-fact-check”, “hindi ito mirror”), “Checked, Not Mirrored” heading, “(checked)” nav suffix, long download-button tails | this commit | Maintainer instruction: remove AI slop; third person like a civic portal. Checks and data unchanged |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Guide pages (`src/pages/ArticleDetail.tsx` GuideBody, `src/data/guideEditorial.ts`) | Editorial layer for guides: hand-written overrides (what/bring/steps/tips/fees/where) for the 6 featured guides (QCitizen ID, medical assistance, payment centers, QC iReport, scholars, Pangkabuhayang QC) paraphrased in plain third-person from LGU guide text; automatic structure extraction (summary/requirements/steps/fees/where/notes) for the remaining guides at render time | Guide pages now lead with “At a glance” structured sections; full LGU text moved into a collapsed “Full LGU guide text (source)” section; guide source-note shortened | Full-page LGU mirror as the primary reading experience | this commit | Maintainer instruction: guides must be our own understanding, not mirrors — process/requirements/tips from public guide text + linked official pages; facts only from source text; sync snapshots unchanged (extraction runs on stored HTML) |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `src/components/Layout.tsx` (Government nav) | — | — | “(synced directory)” suffix on the City Council nav label | this commit | Maintainer instruction: remove slop label; section itself unchanged |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/public-notices` (`src/pages/PublicNotices.tsx`), `App.tsx`, `Layout.tsx` nav, `Info.tsx` sitemap | Fact-checked public-notices board (not a mirror): procurement listings parsed from synced snapshot with computed deadline status, date-consistency/duplicate flags, bid-bulletin cross-refs, live PhilGEPS latest-awards panel, legislative-issuances section linking official listings + council-sync counts, CSV download | News dropdown “Public Notices” now points to `/public-notices` (old `/inside/public-notices/` mirror still works) | — | this commit | Sources: LGU listing snapshot (first page per category) as claims-to-check; PhilGEPS via BetterGov search (live); council sync counts. Generic titles are never auto-matched to awards — methodology stated on page |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/government/former-officials` (`src/data/formerOfficials.ts`, `FormerOfficials.tsx` scope) | Barangay-official entries on the documented page: Tagle & Santillan (Claro, Ombudsman preventive suspension Oct 2026, ₱22.28M — incumbent PB included as documented order, cross-ref barangay profile), Fermin B. Bilaos (Bagong Pag-asa PB, Sandiganbayan-affirmed graft 2019, 6y1m–10y) | 2020 SAP suspensions split from one grouped card into individual entries (Valdez/Mariblo, Rosero/Teacher's Village West, Poblacion/Quirino 2-B) | — | this commit | Sources: Ombudsman press release 30 Oct 2026, Inquirer/GMA, Sandiganbayan SB-18-A/R-0016 decision PDF, DILG/PNA 2020 releases |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Guide process steps (`guideEditorial.ts` GuideStep groups, `ArticleDetail.tsx` GuideBody, `styles.css` `.guide-steps`) | Numbered process rendering for all guides: visible step-number badges in sequence; editorial steps marked `{withPrevious}` render as one numbered “can be done together” group (same-session/any-order items only, per source form structure — e.g. iReport form fields/photos, PBQC preparation, QCitizen form+uploads, scholars form+uploads) | Auto-extracted steps numbered sequentially; explanatory note above Process | Unnumbered process lists (`.measure-list` had `list-style: none`) | this commit | Maintainer instruction: “numberize po yung process para alam pagkasunod-sunod or kung anong sabay-sabay” |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Guide pages (`src/data/guideEditorial.ts`, `src/pages/ArticleDetail.tsx` extraction) | Expanded featured-guide overrides to full detail: QCitizen reminders/contacts, medical online process + MOA hospitals + SSDD contact, payment-center full branch/CTO directory with hours and contacts, scholars eligibility/qualifications-per-subcategory/general+category documents/application & renewal procedures (SP-3283 S-2024), PBQC process/timeline/category requirements/contacts | Auto-extraction now uses up to two summary paragraphs and 60-item section caps so non-featured guides render fuller requirements/steps | Thin/short guide summaries | this commit | Maintainer instruction: “kulang yung informations, sobrang iksi” — all added facts trace to the full LGU guide texts re-read this session; no invented steps |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Guide contact rendering (`src/pages/ArticleDetail.tsx` `ownText`, where-bucket split, Where/schedule lines) | Source `<br>` line breaks are now preserved during guide extraction (`<br>` → newline sentinel, per-line normalization); Where/schedule contact lines render on separate lines and a pure email line becomes a `mailto:` link | Applies to every auto-extracted guide with `<br>`-separated contacts, not only the reported one | Jumbled “Where / schedule” lines fusing office name + email + phone with no separator (e.g. QC Internship Program HRMD contact) | this commit | Maintainer instruction: separate the entries so they do not read jumbled. Root cause: source HTML separates office/email/phone with `<br>`, which carries no text, so `textContent` fused them |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Department Directory (`src/pages/Departments.tsx` new `/departments`, `App.tsx` route, `Layout.tsx` Government+Contact nav, `Contact.tsx`, `Government.tsx` card, `MirrorPage.tsx` redirect, `styles.css` `.dept-tile`) | Own searchable directory replacing the unstyled LGU tab-dump mirror: 67 office cards (title, category, cleaned Description excerpt, Office page link) parsed from the synced departments snapshot; official category tabs parsed from the listing page structure as filter chips with counts; official `department-logo` shown where the LGU listing publishes one (6 offices), initials tile (deterministic tint) otherwise — no logo invented | Nav (Government + Contact menus), Contact page button, and Government card now point to `/departments`; old `/inside/departments/` index redirects there (office detail pages unchanged) | Mirrored departments index page (giant seal hero, Bootstrap tab markup collapsed into a single-column text list, almost no logos visible) | this commit | Maintainer instruction: “paayos ng departments directory sa contact nav… pangit tignan, wala ring brand/logo”. Fact basis verified this session: snapshot has 67 dept items, index publishes `department-logo` for only 6 offices (featured images are activity photos, not logos — not used as brand marks); page states this honestly |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Department logos (`scripts/fetch-dept-logos.mjs`, `src/data/deptLogos.ts`, `public/qc-media/dept-logos/`, `Departments.tsx` logo fallback + note) | Harvested official logos for 8 more offices from their official Facebook page avatars (graph.facebook.com picture endpoint), each linked from the office's own quezoncity.gov.ph page in the snapshot (verification chain); files localized and committed, regenerable via the script; directory logo chain is now LGU listing logo → harvested official-page logo → initials tile (14 of 67 offices show a logo) | Directory note now states both logo sources and computes the count | Offices beyond the 6 listing logos showed only initials tiles | this commit | Maintainer instruction: get office logos from public records where QC LGU listing has none. Audit this session: all snapshot payloads searched (only the 6 listing logos exist); 23 square/small candidate images on LGU dept pages visually checked — all activity photos/awards/posters/QR, none usable as logos (not used); WP media API 401. FB pages not linked from LGU pages were NOT harvested (cannot verify official status); Assessor/Sanitation/QCYDO avatars return HTTP 400 logged-out and stay initials tiles |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | SK data check + North Fairview roster (`src/data/sk-officials.ts`, `src/pages/Barangays.tsx` SK note) | Checked statistics.bettergov.ph (PSA OpenSTAT explorer) via its public API: searches for kabataan/sangguniang/barangay officials/elected officials all return 0; “youth” returns only SDG/employment statistics — no SK officials database. Checked data.bettergov.ph OpenHalalan by downloading the winners file: synchronized NLE cycles only (2001–2025), positions President→Councilor, 0 SK rows, no 2023. Raw Philippine Data (45,424 persons) is national/local politicians, not an SK roster. Added verified North Fairview SK roster (7 members + secretary + treasurer) from QC Council Resolution SP-10272, S-2025, read from the signed PDF page image; chairperson matches the LGU profile. Barangay SK note now records the BetterGov check | Barangay detail SK note documents why kagawad names remain unpublished for other barangays | — (no data removed; SK chairpersons for all 142 barangays were already present from LGU profiles) | this commit | Maintainer instruction: check statistics.bettergov.ph for a QC SK database and populate SK data. Full QC SK winners list remains in COMELEC 2023 BSKE canvass records (FOI/COMELEC-QC request route stays on the page); SP commendation resolutions are harvested incrementally as public records, never invented |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Community submissions (`src/pages/Feedback.tsx` new `/feedback`, `.github/ISSUE_TEMPLATE/dataset_submission.md` + `news_record.md`, `App.tsx` route, `Layout.tsx` Contact menu + footer, `Contact.tsx` Portal Feedback section, `Info.tsx` FAQ + sitemap) | Public way for QC residents to send wrong/outdated info, broken pages, dataset suggestions, fact-checked news/public records, and change requests: five category cards linking to prefilled GitHub issue templates (existing bug/correction/feature templates reused; two new templates added for datasets and records), plus an issues browse card and a “how checking works” section (source-linked, checked before publishing, changelog-credited; no private personal data) | Contact nav, Contact page, footer, FAQ, and sitemap now route portal feedback to `/feedback`; city-service concerns stay on Contact/122 | Portal had no public submission channel (only a maintainer GitHub profile link in the footer/FAQ) | this commit | Maintainer instruction: add a way for QC people to send datasets, fact-checked records, wrong info, broken items, and requests. Static-site constraint: no backend/form service exists and the maintainer GitHub profile publishes no email (checked via GitHub API), so GitHub Issues (free account) is the channel; an email/mailto option can be added only if a public maintainer email is provided — none invented |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Confidential email channel (`src/data/qc.ts` MAINTAINER_EMAIL, `Feedback.tsx` Confidential submissions section + prefilled mailto, `Contact.tsx` email button, `Info.tsx` FAQ) | Maintainer-provided public email added as the confidential alternative to the public GitHub tracker: /feedback gains a “Confidential submissions” section with a prefilled mailto template (category/page/details/source), Contact page gains an “Email the maintainer (confidential)” button, FAQ updated; copy states email submissions are not posted publicly, the same source-checking applies before anything is published, and official complaints still belong to Ombudsman/COMELEC/courts | — | Public-only submission channel (no private route for sensitive tips) | this commit | Maintainer instruction: “or email me directly if its confidential” + address provided in-session at maintainer request. Address is maintainer-supplied, not discovered/invented |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | `/feedback` confidential UI (`src/pages/Feedback.tsx`) | — | Confidential email is now a standard card in the submission grid (small mailto card-link with the address, uniform with the other cards); the standalone heading + long lede + large primary button block between sections removed; official-complaints guidance kept as one stat-note line under the grid | Oversized stranded primary button and duplicated explanation block | this commit | Maintainer instruction: confidential submission UI was ugly, placement off, button too big. Mobile tap target preserved by the card-link’s 44px min-height |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | SEO/robots/llms (`src/lib/seo.ts` + App.tsx wiring, `index.html` meta/OG/Twitter/JSON-LD, `public/robots.txt`, `public/llms.txt`, `public/og-image.png` via `scripts/generate-og-image.py`, `AGENTS.md`) | Search/AI discoverability package so QC residents find the portal: per-route title, description, canonical, OG/Twitter tags applied on every navigation (previously one static homepage canonical/title served for all SPA routes); keyword-true homepage description; JSON-LD WebSite+Organization; proper 1200×630 PNG OG image (replacing SVG, which social scrapers ignore) generated by a committed PIL script; robots.txt explicitly allows major search/AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot/User, Google-Extended, PerplexityBot, Applebot-Extended) and keeps the sitemap line; new llms.txt with site summary, key-page links, sources/methods, hotlines, and submission routes for AI crawlers | — | Single static meta set for all routes, SVG OG image, no llms.txt, no structured data | this commit | Maintainer instruction: fix robots/llms/SEO so Quezon City people can find the portal. Existing Lovable sitemap generator + GSC tag preserved (robots already pointed to the generated sitemap; /feedback and /departments already in its path list). AGENTS.md gained an SEO bullet per its sitemap-note pattern |
| 2026-12-09 | [@torralbaronnel-source](https://github.com/torralbaronnel-source) | Prerendered route shells (`scripts/prerender.mjs` postbuild, `package.json` postbuild hook, `AGENTS.md` sync note) | Build now writes dist/<route>/index.html for every sitemap path with that route’s title, description, canonical, and OG/Twitter tags baked into static HTML, so non-JS scrapers and social shares (Facebook/Messenger link previews) show the correct per-page details instead of the homepage’s. Paths derive from the generated sitemap (359 routes); meta maps mirror src/lib/seo.ts with an explicit keep-in-sync note | — | Shared links / raw fetches of subpages showed homepage title, description, and canonical (verified live on /bir before this change) | this commit | Maintainer asked for confirmation against an SEO review listing: crawler rules missing, metadata reused across routes, missing sitemap, shared links showing homepage details. Live audit: robots.txt + sitemap.xml + llms.txt already deployed and verified; per-route JS meta worked for rendering crawlers but static HTML was still homepage-only — prerender closes that gap. Client-side routing unchanged (same bundle loads; seo.ts still applies tags on navigation) |

## 5. Bug log (recurring / notable)

| Date | Bug | Root cause | Fix / prevention |
| --- | --- | --- | --- |
| 2026-12-09 | BUG-1: `javascript:` hrefs in synced HTML could execute in portal origin | Sync stripped tags/`on*` but never URL schemes; renderer had no sanitizer; council profiles bypassed link rewriter | Render-time DOMParser sanitizer + sync scheme stripping (`9e1b917`). Any new `dangerouslySetInnerHTML` site must go through `rewriteQcHtmlLinks`. |
| 2026-12-09 | BUG-2: CSV cells starting `=`/`+`/`-`/`@` execute as spreadsheet formulas | Escapers only handled quoting | Shared `csv.ts` guard + single helper for all downloads (`ac19df9`). |
| 2026-12-09 | BUG-4: crafted URL fragment crashed app into ErrorBoundary | `querySelector(hash)` throws on invalid selectors | try/catch + `getElementById` fallback (`8eb4189`). |
| 2026-12-09 | BUG-5: empty districts API result → blank Congress section, no fallback | `[]` is truthy; fallback branch unreachable | Require `length > 0` for live branch (`bf73feb`). |
| 2026-12-09 | BUG-3/BUG-6: stale category counts; wrong-org aggregate fallback | Render-time setState; `hits[0]` fallback | `useEffect` merge; zero-totals on no exact match (`7961788`). Fixed on maintainer instruction after referee NOT_A_BUG/MANUAL_REVIEW. |
| (recurring) | Stale Vite HMR: new code/routes missing in browser | Dev HMR transform staleness | Restart `:5173` listener + hard reload; trust `bun run build` + browser re-check (see §3). |
| (recurring) | Push rejected (non-fast-forward) | Lovable committed `lovable-sync` to `main` | `git fetch user`, rebase/merge fast-forward, resolve keeping both intents (see SK rosters row). |
