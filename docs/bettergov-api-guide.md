# Pag-request ng BetterGovPH data: guide para sa civic-tech sites

Reference for civic-tech sites (like Better Quezon City) that read data from
BetterGovPH. It summarizes the three **Project Unified API** documents
(dated 25 Dec 2026) plus the public Budget API docs, and lists the caller rules
we follow in this repo.

Sources:

- `Project Unified API` — 01-Unified-API-Architecture, 02-Implementation-Guide,
  03-Caching-and-Invalidation (shared with maintainers, 25 Dec 2026)
- <https://budget.bettergov.ph/docs> — caching, pagination, fair use
- <https://budget.bettergov.ph/terms-of-service> and `/disclaimer`

## 1. What BetterGovPH is building (the "Unified API")

- A **single shared Cloudflare Worker** in front of Cloudflare D1
  (`api.bettergov.ph` or similar). Every civic-tech caller routes through it
  instead of hitting D1 directly.
- **Cache-first:** the Worker checks the edge cache; a hit returns immediately
  (**0 D1 rows read**). On a miss it queries D1 (or a pre-aggregated view),
  stores the response with `Cache-Control` + `Cache-Tag`, then returns it.
  D1 stays the source of truth and is the only thing the Worker queries for
  read traffic.
- **Why:** ~1 trillion D1 reads/month (~$240/month). The goal is a 90–99%
  cache-hit rate — at 95% only ~50B reads reach D1, at 99% ~10B.
- **Cache tags** (for the Worker owner) stay short and few, 3–8 per response:
  `entity:{id}`, `type:{kind}`, `region:{code}`, `list:{name}`, plus `v1`.
  When a record changes, purge its entity tag plus affected list/region tags.
  Limits: printable ASCII only, max 1,000 tags per cached resource, max 100
  tags per purge API request; zone purge is rate-limited (Free 5/min, Pro
  5/s, Business 10/s, Enterprise 50/s).
- **Invalidation:** prefer soft invalidate (mark stale, revalidate, can serve
  stale on origin error) over hard purge for most civic data.
- **Cache key hygiene:** normalize keys (path + sorted query params, drop
  tracking/auth params) so identical requests share one cache entry.

The budget API today already sends
`Cache-Control: public, max-age=300, s-maxage=3600` and says data updates at
most a few times a year — so **aggressive client-side caching is encouraged**
and heavy automated use should identify itself with a descriptive `User-Agent`.

## 2. Caller checklist (what civic-tech sites should do)

1. **Snapshot once, serve many.**
   Pull data in a scheduled job (daily, off-peak PH time) into static JSON on
   your CDN; never call BetterGovPH once per visitor or per page load.
2. **Use cache-friendly URLs.**
   - GET only, stable path, **sorted query params**, no cache-busters
     (`?_=timestamp`), no random params, no tracking params.
   - The same URL across all your users/callers so the shared edge cache hits.
3. **Cache on the client too.**
   Respect `Cache-Control`; cache interactive results for 24h
   (`localStorage`/`IndexedDB`). Budget/procurement data rarely changes.
4. **Prefer aggregates and bounded queries.**
   - Use rollups/summary endpoints instead of fetching raw tables.
   - Always pass `limit`; use opaque keyset `cursor` pagination where offered
     (GAA/NEP lists have no offset pagination — cursor does not degrade with
     depth). Use `limit`/`offset` only on the smaller hearings/House-bill lists.
   - Use `meta.matched` / `meta.matched_amount` for totals in a single request
     instead of fetching every page to count rows.
   - Fetch only the fields/endpoints you display.
5. **Interactive searches are user-initiated.**
   Fire only after submit/intent (not on every keystroke), debounce, cancel
   in-flight requests, dedupe identical calls, and cache the result per query.
6. **Be a polite automated client.**
   - Descriptive `User-Agent` with a contact URL.
   - Timeouts on every request; small sequential batches (concurrency 2–4 max).
   - Retry on 429/5xx with exponential backoff + jitter; honor `Retry-After`.
   - Keep page sizes within API limits (e.g. ≤200 for `hgab/.../projects`,
     ≤500–5000 for bicam rollups, ≤100 for hearings `limit`).
7. **Be ready for the Unified API.**
   Keep the API base URL in one place; use versioned routes (`/v1/...`);
   never put API keys/tokens in the cache key; keep the same stable URL shape.
8. **Attribution and terms.**
   Keep the disclaimers every response carries (e.g. House-bill "no
   allegations", office-mapping restrictions), credit **People's Budget
   Coalition × BetterGov.PH**, and verify against official DBM documents
   before citing in formal work.

## 3. How this repo follows the rules

| Piece | What it does |
| --- | --- |
| `scripts/sync-bettergov.mjs` | Daily snapshot job. `canonicalUrl()` sorts query params, `politeFetch()` adds the descriptive `User-Agent`, 60s timeout, retry with backoff + jitter, and `Retry-After`; small sequential batches; logs total requests per run. |
| `.github/workflows/sync-qc-content.yml` | Runs the snapshot job once a day at 18:00 UTC (02:00 Asia/Manila) and commits changed snapshots. |
| `public/qc-data/*.json` | Static snapshots served from our own origin: budget scope/districts/NEP/bicam, hearings default view, procurement aggregate/leaderboard/recent, BIR collections, weather, USD/PHP. |
| `src/lib/api.ts` | Reads snapshots for auto-loaded views (0 BetterGovPH calls per page view). Interactive queries use `cachedLive` (24h localStorage cache) with sorted URLs. |
| `src/lib/birTax.ts`, `src/lib/live.ts` | Snapshot-first reads with safe fallbacks; no per-visitor upstream calls. |

**Request budget after this setup:**

- Normal page view: **0** BetterGovPH requests (local snapshots only).
- User-initiated lookups (procurement search/page, award details, hearings
  load-more): at most once per unique query per browser per 24 hours.
- Automated sync: **once per day** (CI), with the request count printed in the
  workflow log.

## 4. Quick anti-patterns to avoid

- Calling `budget.bettergov.ph` / `search2.bettergov.ph` in a page's mount
  effect for every visitor.
- Fan-out loops fetching every page of a dataset just to compute totals
  (use rollups + `meta.matched`).
- Random/tracking query params or unsorted params that fragment the shared
  edge cache.
- `LIMIT`-less queries or deep `OFFSET` scans on large datasets.
- Retrying immediately on 429/5xx without backoff, or ignoring `Retry-After`.
- Sending an anonymous User-Agent from a server-side job.
- Stripping the source's disclaimers or attribution when republishing figures.
