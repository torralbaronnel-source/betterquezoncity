// Runs before dev and build; writes public/sitemap.xml from app routes and synced data.
import { readFileSync, writeFileSync } from 'fs';
const BASE_URL = 'https://betterquezoncity.org';
const load = (f) => JSON.parse(readFileSync(`public/qc-data/${f}.json`, 'utf8'));
// '/letter' is omitted on purpose: it JS-redirects to the budget portal's
// letter pages (external), so it is not indexable content on this domain.
const staticPaths = ['/', '/services', '/government', '/government/vice-mayor', '/government/city-secretary',
  '/government/elections', '/government/former-officials', '/government/impeachment-court', '/government/council-measures', '/government/barangays', '/departments',
  '/health-centers', '/pwd-verification', '/bir', '/budget', '/procurement', '/statistics', '/data-sources', '/search', '/public-notices', '/news',
  '/contact', '/feedback', '/faq', '/terms', '/privacy', '/accessibility', '/sitemap'];
const slugs = (items, prefix) => items.filter((x) => x && x.slug).map((x) => `${prefix}/${x.slug}`);
// Mirror detail pages (departments, generic pages, programs) are included
// so deep LGU content pages are discoverable on this portal; they render
// with "LGU-published" labels. Official profile pages (qc-servants) are
// this portal's own content and are included as /government/official/<slug>.
const mirrorPaths = (items) =>
  items
    .filter((x) => x && x.path && x.path !== '/departments/')
    .map((x) => `/inside${x.path.replace(/\/$/, '')}`);
const paths = [
  ...staticPaths,
  ...slugs(load('qc-guides').items, '/services'),
  ...slugs(load('qc-council').councilors, '/government/councilor'),
  ...slugs(load('qc-servants').items, '/government/official'),
  ...slugs(load('qc-barangays').items, '/government/barangay'),
  ...slugs(load('qc-news').items, '/news'),
  ...mirrorPaths(load('qc-departments').items),
  ...mirrorPaths(load('qc-pages').items),
  ...mirrorPaths(load('qc-programs').items),
];
// <lastmod> from synced-data dates where the payload carries them, so
// crawlers can prioritize recently changed guides/news/mirrors. Invalid or
// missing dates are omitted rather than emitted.
const lastmodOf = (iso) => {
  if (!iso || typeof iso !== 'string') return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const lastmodByPath = new Map();
for (const [file, prefix] of [['qc-guides', '/services'], ['qc-news', '/news'], ['qc-servants', '/government/official']]) {
  for (const item of load(file).items ?? []) {
    const lm = lastmodOf(item.modified) || lastmodOf(item.published) || lastmodOf(item.date);
    if (item.slug && lm) lastmodByPath.set(`${prefix}/${item.slug}`, lm);
  }
}
for (const file of ['qc-departments', 'qc-pages', 'qc-programs']) {
  for (const item of load(file).items ?? []) {
    const lm = lastmodOf(item.modified) || lastmodOf(item.published);
    if (item.path && lm) lastmodByPath.set(`/inside${item.path.replace(/\/$/, '')}`, lm);
  }
}
// Payloads without per-item dates: the snapshot's fetchedAt is the last time
// the data actually changed, so it is a truthful page lastmod.
const council = load('qc-council');
const councilLm = lastmodOf(council.fetchedAt);
if (councilLm) {
  lastmodByPath.set('/government/vice-mayor', councilLm);
  lastmodByPath.set('/government/city-secretary', councilLm);
  for (const c of council.councilors ?? []) {
    if (c.slug) lastmodByPath.set(`/government/councilor/${c.slug}`, councilLm);
  }
}
const barangaysLm = lastmodOf(load('qc-barangays').fetchedAt);
if (barangaysLm) {
  lastmodByPath.set('/government/barangays', barangaysLm);
  for (const b of load('qc-barangays').items ?? []) {
    if (b.slug) lastmodByPath.set(`/government/barangay/${b.slug}`, barangaysLm);
  }
}
const healthLm = lastmodOf(load('qc-health-centers').fetchedAt);
if (healthLm) lastmodByPath.set('/health-centers', healthLm);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...new Set(paths)].map((p) => {
    const lm = lastmodByPath.get(p);
    return `  <url><loc>${esc(BASE_URL + p)}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}</url>`;
  }), '</urlset>'].join('\n');
writeFileSync('public/sitemap.xml', xml + '\n');
console.log(`sitemap.xml written (${new Set(paths).size} entries)`);
