## Description

<!-- What does this PR change, and why? Link related issues/PRs, e.g. Refs #123 -->

## Type of change

- [ ] New feature
- [ ] Bug fix
- [ ] Content/data sync (guides, news, council, directory data)
- [ ] Documentation
- [ ] Refactor / chore

## Data sources

<!-- Required for content/data changes: name the official source(s) for every fact/figure added (e.g. quezoncity.gov.ph sync, BetterGov Budget API, DBM salary schedule, COMELEC results). Never estimate or copy from unsourced net-worth/salary sites. -->

## Testing

- [ ] `bun run build` passes
- [ ] Affected pages verified in the browser (desktop and mobile widths where layout changed)
- [ ] If data snapshots changed: sync script re-run and the snapshot diff reviewed (no unrelated churn, no secrets or personal data beyond public official info)

## Checklist

- [ ] Changes are within this portal's scope (no backend, database, accounts, or trackers)
- [ ] If routes changed: sitemap path list (`scripts/generate-sitemap.mjs`) and SEO/prerender metadata (`src/lib/seo.ts`, `scripts/prerender.mjs`) updated
- [ ] LGU-sourced claims are labeled as such; figures are from the official sources named above
- [ ] No credentials, tokens, or private data are committed
