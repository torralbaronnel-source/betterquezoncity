// Runs before dev and build; writes public/search-index.json, a compact
// static index of every portal page a visitor can search: synced LGU content
// (guides, news, mirror pages), structured directories (barangays, servants,
// councilors) and the portal's own sections. The /search page filters it
// client-side; no backend.
import { readFileSync, writeFileSync } from 'fs';

const load = (f) => JSON.parse(readFileSync(`public/qc-data/${f}.json`, 'utf8'));
const clean = (s) => (s ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const cap = (s, n) => {
  const c = clean(s);
  return c.length > n ? `${c.slice(0, n - 1).trimEnd()}…` : c;
};

const rows = [];
const add = (t, k, p, x) => {
  if (t && p) rows.push(x ? { t: clean(t), k, p, x: cap(x, 120) } : { t: clean(t), k, p });
};

// Portal's own sections (title + searchable keywords).
const STATIC = [
  ['Home', '/', 'Better Quezon City portal, services, government, budget'],
  ['Services', '/services', 'QCitizen ID, medical assistance, scholarships, business permits, payments, guides, requirements, steps'],
  ['Government', '/government', 'mayor, vice mayor, city council, councilors, officials, salaries, SALN'],
  ['Barangay Directory', '/government/barangays', '142 barangays, punong barangay, kagawad, SK chairperson, contacts, population'],
  ['2025 Election Results', '/government/elections', 'COMELEC, candidates, votes, mayor, councilor'],
  ['Former Officials', '/government/former-officials', 'Sandiganbayan, Ombudsman, convictions, acquittals, cases'],
  ['Impeachment Court Record', '/government/impeachment-court', 'Senate impeachment court, Sara Duterte verdict, senator votes, 2028 ballot'],
  ['Council Measures', '/government/council-measures', 'ordinances, resolutions, SP numbers, councilor authors, PDF'],
  ['Department Directory', '/departments', 'city hall offices, categories, mandates, office hours, contacts'],
  ['Health Centers', '/health-centers', 'health center, address, phone, district'],
  ['BIR Taxes & RDO Finder', '/bir', 'BIR, RDO, zonal values, tax deadlines, TRAIN, collections, forms'],
  ['PWD ID Verification', '/pwd-verification', 'DOH PRPWD, PWD ID, discount, business'],
  ['Budget & Transparency', '/budget', 'NEP, House bill, Senate, bicam, hearings, COA, procurement, FY2027'],
  ['Procurement Contracts', '/procurement', 'PhilGEPS, awards, contracts, bidders'],
  ['Statistics', '/statistics', 'PSA census, population, BIR collections, budget figures'],
  ['Data Sources & Freshness', '/data-sources', 'snapshot dates, sync, sources, API'],
  ['Public Notices', '/public-notices', 'issuances, executive orders, ordinances, resolutions, procurement notices'],
  ['City News', '/news', 'quezoncity.gov.ph news, advisories'],
  ['Contact', '/contact', 'hotline 122, trunkline, email, emergency'],
  ['Send a Correction or Dataset', '/feedback', 'report wrong data, broken page, submit dataset, confidential'],
  ['FAQ', '/faq', 'frequently asked questions, sources, reuse'],
  ['Terms of Use', '/terms', 'license, reuse, attribution'],
  ['Privacy Policy', '/privacy', 'no accounts, no tracking'],
  ['Accessibility', '/accessibility', 'a11y statement, report barriers'],
  ['Sitemap', '/sitemap', 'all pages'],
];
for (const [t, p, x] of STATIC) add(t, 'Section', p, x);

for (const g of load('qc-guides').items ?? []) {
  add(g.title, 'Service guide', `/services/${g.slug}`, `${(g.categories ?? []).join(' ')} ${g.excerpt ?? ''}`);
}
for (const n of load('qc-news').items ?? []) add(n.title, 'News', `/news/${n.slug}`, n.excerpt);
for (const b of load('qc-barangays').items ?? []) {
  add(b.name, 'Barangay', `/government/barangay/${b.slug}`, `${b.punongBarangay ?? ''} ${b.address ?? ''}`);
}
for (const s of load('qc-servants').items ?? []) add(s.name, 'Official', `/government/official/${s.slug}`);
for (const c of load('qc-council').councilors ?? []) {
  add(c.name, 'Councilor', `/government/councilor/${c.slug}`, c.district);
}
for (const [file, kind] of [
  ['qc-pages', 'LGU page'],
  ['qc-departments', 'LGU department page'],
  ['qc-programs', 'LGU program page'],
]) {
  for (const p of load(file).items ?? []) {
    if (p.path && p.path !== '/departments/') add(p.title, kind, `/inside${p.path.replace(/\/$/, '')}`);
  }
}

rows.sort((a, b) => a.t.localeCompare(b.t));
writeFileSync('public/search-index.json', `${JSON.stringify({ generatedAt: new Date().toISOString(), rows })}\n`);
console.log(`search-index.json written (${rows.length} entries)`);
