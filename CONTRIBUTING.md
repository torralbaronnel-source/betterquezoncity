# Contributing to Better Quezon City

Community contributions are welcome. This portal has **no backend, database,
accounts, or trackers** — everything is frontend delivery plus public APIs
and committed snapshots synced from official sources.

## Development setup

```bash
bun install
bun run dev        # http://localhost:5173
bun run build      # type-check + production build
```

Data sync scripts (snapshots under `public/qc-data/`):

```bash
bun run sync:qc        # guides, news, mirrored pages, barangays, health centers, servants
bun run sync:council   # city council directory from qccouncil.quezoncity.gov.ph
```

Budget figures come live from the BetterGov.ph Budget API
(`src/lib/api.ts`); salary figures come from official DBM schedules
(`src/data/salaries.ts`).

## Fork workflow

1. **Fork** this repository on GitHub.
2. Clone your fork and add the upstream remote:
   ```bash
   git clone https://github.com/<you>/betterquezoncity.git
   cd betterquezoncity
   git remote add upstream https://github.com/torralbaronnel-source/betterquezoncity.git
   ```
3. Create a branch from up-to-date `main`:
   ```bash
   git fetch upstream
   git checkout -b feat/short-slug upstream/main
   ```
   Branch prefixes: `feat/`, `fix/`, `sync/`, `docs/`, `chore/`.
4. Make your change, then run `bun run build` and verify the affected
   pages in a browser.
5. **Append your row to the changelog in `DOCUMENTATION.md`** (mandatory —
   one row per change: date, your GitHub handle, files/routes, added /
   changed / removed, bug/issue/PR link, data source). Never edit another
   maintainer's row; corrections go in a new row.
6. Commit using the message template below (a copy is in `.gitmessage`;
   enable it with `git config commit.template .gitmessage`).
7. Push your branch to your fork and open a **pull request** against
   `main`. Fill in the PR template completely — especially data sources
   and testing. A maintainer (`@torralbaronnel-source`) reviews every
   pull request, and contributions are merged only after maintainer
   approval and a passing CI build.

## Commit message template (push format)

```
<type>: <short imperative summary>

<optional body: what changed and why; name data sources>

<optional footer: Refs #<issue-or-pr>>
```

Types: `Add`, `Sync`, `Fix`, `Update`, `Remove`, `Docs`.

Examples:

```
Add barangay-level 2023 BSKE record to Elections page

Sync full QC coverage: departments, programs, barangays, health centers, servants
```

## Content and data policy

- Facts and figures must come from official or primary sources (DBM,
  COMELEC, PSA, House/Senate, Ombudsman, BetterGov.ph APIs, or official
  LGU pages via the sync scripts). Never estimate figures or copy them
  from unsourced net-worth/salary sites.
- LGU-published biographical claims are labeled as LGU-sourced and
  unverified; keep presentation neutral and non-partisan — include
  defeated candidates in election records, not only winners.
- Never commit credentials, tokens, or private personal data. Public
  officials' official contact details already published by their offices
  are fine.

## License

By contributing, you agree your contributions are licensed under the
repository's MIT license.
