// Runs before dev and build; writes public/sitemap.xml from app routes and synced data.
import { readFileSync, writeFileSync } from 'fs';
const BASE_URL = 'https://betterquezoncity.org';
const load = (f) => JSON.parse(readFileSync(`public/qc-data/${f}.json`, 'utf8'));
const staticPaths = ['/', '/services', '/government', '/government/vice-mayor', '/government/city-secretary',
  '/government/elections', '/government/former-officials', '/government/barangays', '/departments',
  '/health-centers', '/bir', '/budget', '/procurement', '/statistics', '/public-notices', '/news',
  '/contact', '/feedback', '/faq', '/terms', '/privacy', '/accessibility', '/sitemap'];
const slugs = (items, prefix) => items.filter((x) => x && x.slug).map((x) => `${prefix}/${x.slug}`);
const paths = [
  ...staticPaths,
  ...slugs(load('qc-guides').items, '/services'),
  ...slugs(load('qc-council').councilors, '/government/councilor'),
  ...slugs(load('qc-barangays').items, '/government/barangay'),
  ...slugs(load('qc-news').items, '/news'),
];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...new Set(paths)].map((p) => `  <url><loc>${esc(BASE_URL + p)}</loc></url>`), '</urlset>'].join('\n');
writeFileSync('public/sitemap.xml', xml + '\n');
console.log(`sitemap.xml written (${new Set(paths).size} entries)`);
