// Runs before dev and build; writes public/sitemap.xml from app routes and synced data.
import { readFileSync, writeFileSync } from 'fs';
const BASE_URL = 'https://betterquezoncity.org';
const load = (f) => JSON.parse(readFileSync(`public/qc-data/${f}.json`, 'utf8'));
// '/letter' is omitted on purpose: it JS-redirects to the budget portal's
// letter pages (external), so it is not indexable content on this domain.
const staticPaths = ['/', '/services', '/government', '/government/vice-mayor', '/government/city-secretary',
  '/government/elections', '/government/former-officials', '/government/barangays', '/departments',
  '/health-centers', '/medical-assistance', '/bir', '/budget', '/procurement', '/statistics', '/public-notices', '/news',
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
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...new Set(paths)].map((p) => `  <url><loc>${esc(BASE_URL + p)}</loc></url>`), '</urlset>'].join('\n');
writeFileSync('public/sitemap.xml', xml + '\n');
console.log(`sitemap.xml written (${new Set(paths).size} entries)`);
