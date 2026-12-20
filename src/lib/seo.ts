/**
 * Per-route SEO metadata for the SPA: crawlers that render JS (Google,
 * Bing, AI search) pick up the route title/description/canonical set here
 * on every navigation. The static defaults in index.html cover no-JS
 * fetches. Keep descriptions factual and sourced like the page copies —
 * no keyword stuffing, no invented claims.
 */
const SITE = 'https://betterquezoncity.org';

interface RouteMeta {
  title: string;
  description: string;
}

const DEFAULT_META: RouteMeta = {
  title: 'Better Quezon City: Services, Barangays, Officials & Budget',
  description:
    'Quezon City services, 142-barangay and department directory, SK officials, FY2027 budget transparency, and hotlines — free, independent portal.',
};

const EXACT: Record<string, string> = {
  '/': DEFAULT_META.description,
  '/services':
    'Quezon City service guides: QCitizen ID, medical assistance, scholarships, business permits, payments, and how-to steps in plain language.',
  '/government':
    'Quezon City government: mayor, vice mayor, city council, department heads, election results, and documented former-official cases from court/Ombudsman records.',
  '/government/barangays':
    'All 142 Quezon City barangays: Punong Barangay, kagawads, SK Chairperson and SK council where published, contacts, and PSA 2024 population.',
  '/government/vice-mayor':
    'Quezon City Vice Mayor: profile, term record, salary schedule, SALN status, and cited public records.',
  '/government/city-secretary':
    'Quezon City Secretary to the Sanggunian: profile, term record, salary schedule, SALN status, and cited public records.',
  '/government/elections':
    'Quezon City 2025 election results — all candidates and races as reported from the COMELEC media-server tally, with barangay-level record notes.',
  '/government/former-officials':
    'Former Quezon City barangay and city officials with documented cases from court (Sandiganbayan/SC/RTC) and Ombudsman orders, cited.',
  '/government/impeachment-court':
    'The 2026 Senate impeachment court record: the 15-4-1 verdict on VP Sara Duterte, how each senator voted, and which senator seats are on the 2028 ballot. No endorsements.',
  '/government/council-measures':
    'Searchable index of Quezon City Council ordinances and resolutions per councilor, with official PDF links and CSV download, from qccouncil.quezoncity.gov.ph.',
  '/departments':
    'Quezon City department directory: 68 offices with official logos where published, categories, mandates, office hours, and contacts from quezoncity.gov.ph.',
  '/health-centers':
    'Quezon City health centers directory: addresses, contact numbers, and locations by district.',
  '/services/medical-assistance':
    'Medical assistance sa Quezon City: step-by-step para sa QC SSDD, DOH MAIFIP, DSWD AICS, at PCSO MAP — requirements, proseso, at saan unang pupunta, mula sa official program pages.',
  '/services/doh-maifip-medical-assistance':
    'DOH MAIFIP sa ospital: medical social service assessment, documents, at hospital billing para sa indigent at financially incapacitated patients.',
  '/services/dswd-aics-medical-assistance':
    'DSWD AICS medical assistance: sa Field Office/SWAD inaasikaso — requirements, assessment, Social Case Study para sa ₱10,000 pataas, at guarantee letter.',
  '/services/pcso-medical-assistance-program':
    'PCSO Medical Assistance Program (MAP) online: registration, OTP login, Partner Health Facility, queuing number, at Guarantee Letter.',
  '/pwd-verification':
    'I-verify ang PWD ID sa DOH: tool para sa business owners at cashiers — ilagay ang ID number at buksan ang official DOH PRPWD verification, paano basahin ang resulta, at privacy tips.',
  '/bir':
    'BIR in Quezon City: RDO finder for all 142 barangays (RDO 28/38/39/40), tax deadlines, TRAIN calculators, forms, zonal values, and collections data.',
  '/budget':
    'Quezon City FY2027 budget transparency: NEP vs House Bill amounts, Senate and bicam conference stage, hearings, COA audit record, and procurement — from the BetterGov.ph Budget API.',
  '/letter':
    'Write to your Quezon City representative about FY2027 DPWH projects: explanation, documents, and accountability — on the budget portal.',
  '/procurement':
    'Quezon City procurement contracts from PhilGEPS: awards searchable and downloadable as CSV, free for public reuse with attribution.',
  '/statistics':
    'Quezon City statistics: PSA census population series, barangay counts, budget figures, and BIR collections from official sources.',
  '/data-sources':
    'Where every dataset on Better Quezon City comes from and when it was last synced: snapshot dates for LGU content, council, barangays, zonal values, PSA counts, plus the live Budget API and PhilGEPS sources.',
  '/search':
    'Search Better Quezon City: service guides, news, departments, barangays, officials, council measures and every portal section from one static index.',
  '/public-notices':
    'Quezon City public notices and legislative issuances with computed deadline status, consistency checks, and PhilGEPS cross-references.',
  '/news':
    'Quezon City government news and advisories synced from quezoncity.gov.ph, labeled LGU-published.',
  '/contact':
    'Contact Quezon City Government: City Hall trunkline (02) 8988-4242, QC Helpline 122, Mayor’s Office, department emails, and emergency hotlines.',
  '/feedback':
    'Send a correction, broken-page report, dataset, or verified public record for Better Quezon City — checked against the cited source before publishing.',
  '/faq': 'Better Quezon City FAQ: sources, budget data, fact-checking policy, and free public reuse terms.',
  '/terms': 'Terms of use for Better Quezon City — an independent portal; free public reuse with attribution to the original source.',
  '/privacy': 'Privacy policy: no accounts, no tracking; published data is limited to public records and office contacts.',
  '/accessibility':
    'Accessibility statement for Better Quezon City: accessibility features of the portal, how to report barriers, and contact routes for assistance.',
  '/sitemap':
    'Sitemap of Better Quezon City: every section and page of the portal — services, government directory, barangays, budget, statistics, and hotlines.',
};

/**
 * Search-intent titles for static routes: the primary keyword and the place
 * come first, the brand last. Descriptions stay in EXACT above. Keep this map
 * IDENTICAL to the TITLES map in scripts/prerender.mjs (prerendered shells);
 * LABELS below is only the fallback label source.
 */
const TITLES: Record<string, string> = {
  '/services': 'Quezon City Services & Guides | Better Quezon City',
  '/government': 'Quezon City Government: Officials & Council | Better Quezon City',
  '/government/barangays': 'Quezon City Barangays: Officials, Contacts, Population',
  '/government/vice-mayor': 'Quezon City Vice Mayor: Profile & Public Records | Better Quezon City',
  '/government/city-secretary': 'QC City Secretary: Profile & Public Records | Better Quezon City',
  '/government/elections': 'Quezon City 2025 Election Results: Full Record | Better Quezon City',
  '/government/former-officials': 'Quezon City Former Officials: Documented Cases | Better Quezon City',
  '/government/impeachment-court': 'Sara Duterte Impeachment Verdict: 2026 Senate Votes',
  '/government/council-measures': 'QC Council Ordinances & Resolutions Search | Better Quezon City',
  '/departments': 'Quezon City Departments & Offices Directory | Better Quezon City',
  '/health-centers': 'Quezon City Health Centers: Addresses & Contacts | Better Quezon City',
  '/services/medical-assistance': 'Medical Assistance in Quezon City: Where to Go First',
  '/services/doh-maifip-medical-assistance': 'DOH MAIFIP: Medical Assistance at the Hospital | Better Quezon City',
  '/services/dswd-aics-medical-assistance': 'DSWD AICS Medical Assistance Guide | Better Quezon City',
  '/services/pcso-medical-assistance-program': 'PCSO Medical Assistance (MAP): Online Guide | Better Quezon City',
  '/pwd-verification': 'PWD ID Verification (DOH) | Better Quezon City',
  '/bir': 'BIR Quezon City: RDO Finder, Deadlines, Tax Tools',
  '/budget': 'Quezon City FY2027 Budget: Transparency & Audit | Better Quezon City',
  '/letter': 'Write a Letter to Your QC Representative | Better Quezon City',
  '/procurement': 'Quezon City Procurement Contracts (PhilGEPS) | Better Quezon City',
  '/statistics': 'Quezon City Statistics: Population, Barangays, Budget',
  '/data-sources': 'Data Sources & Freshness | Better Quezon City',
  '/search': 'Search Quezon City Services, Barangays & Officials',
  '/public-notices': 'Quezon City Public Notices & Issuances | Better Quezon City',
  '/news': 'Quezon City Government News & Advisories | Better Quezon City',
  '/contact': 'Quezon City Hall Contact Number & Hotlines | Better Quezon City',
  '/feedback': 'Send a Correction or Dataset | Better Quezon City',
  '/faq': 'FAQ | Better Quezon City',
  '/terms': 'Terms of Use | Better Quezon City',
  '/privacy': 'Privacy Policy | Better Quezon City',
  '/accessibility': 'Accessibility | Better Quezon City',
  '/sitemap': 'Sitemap: All Pages | Better Quezon City',
};

const PREFIX: Array<{ re: RegExp; description: string; title: string }> = [
  {
    re: /^\/services\//,
    title: 'Service Guide',
    description:
      'Quezon City service guide: requirements, step-by-step process, fees, and issuing office in plain language.',
  },
  {
    re: /^\/government\/barangay\//,
    title: 'Barangay Profile',
    description:
      'Quezon City barangay profile: Punong Barangay, kagawads, SK officials, contacts, and PSA population.',
  },
  {
    re: /^\/government\/councilor\//,
    title: 'Councilor Profile',
    description:
      'Quezon City councilor profile: term record, committee role, authored measures, and cited public records.',
  },
  {
    re: /^\/government\/(vice-mayor|city-secretary|official)\//,
    title: 'City Official Profile',
    description:
      'Quezon City official profile: term record, salary schedule, SALN status, and cited public records.',
  },
  {
    re: /^\/news\//,
    title: 'City News',
    description: 'Quezon City government news article synced from quezoncity.gov.ph, labeled LGU-published.',
  },
  {
    re: /^\/letter\//,
    title: 'Letter to Your Representative',
    description:
      'Letter to your Quezon City representative on FY2027 DPWH projects, with annexes of inserted, adjusted, and dropped lines — on the budget portal.',
  },
  {
    re: /^\/inside\//,
    title: 'Mirrored QC Government Page',
    description:
      'Mirrored copy on BetterQuezonCity.org (independent portal — not the official quezoncity.gov.ph site) of an official Quezon City Government page, labeled LGU-published; verify against the source page.',
  },
];

function upsertMeta(attr: string, key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Per-page SEO registered by detail pages once their data item loads
 * (guides, news, barangays, officials, councilors, mirrors). Without this,
 * every detail URL shared the generic PREFIX title/description above —
 * hundreds of duplicate titles. Prerendered shells carry the same per-item
 * values in static HTML (scripts/prerender.mjs — keep the two in sync).
 */
export interface PageSeo {
  title: string;
  description: string;
  image?: string | null;
  /** Defaults to this portal's own URL for the path; mirrors pass the
   * original quezoncity.gov.ph URL so ranking consolidates there. */
  canonical?: string;
  type?: string;
}

const pageSeo = new Map<string, PageSeo>();

function normalizePath(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

export function setPageSeo(path: string, seo: PageSeo): void {
  pageSeo.set(normalizePath(path), seo);
}

/** Register the current mirror page's title/description (called by MirrorPage). */
export function setMirrorSeo(
  path: string,
  title: string,
  description: string,
  canonical?: string,
  image?: string | null,
): void {
  setPageSeo(path, { title, description, canonical, image, type: 'article' });
}

/** Word-boundary trim so titles/descriptions fit SERP display lengths. */
function capText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.5 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

const MAX_TITLE = 72;
const MAX_DESCRIPTION = 160;

export function applySeo(pathname: string): void {
  const path = normalizePath(pathname);
  let meta: RouteMeta;
  let image: string | null = null;
  let type = 'website';
  // Unknown paths render the 404 page but the static host still serves them the
  // root shell with HTTP 200 (soft 404) — keep them out of the index.
  let robots = 'index, follow, max-image-preview:large';
  let canonicalUrl = `${SITE}${path === '/' ? '/' : path}`;
  // Detail pages register their own item title/description/image (guides,
  // news, barangays, officials, mirrors) — see setPageSeo. Mirror pages
  // republish LGU content: their title says "mirror" and their canonical
  // points at the original quezoncity.gov.ph page (registered by
  // MirrorPage), so results never read as if this independent portal were
  // the official site. Prerendered shells carry the same values.
  const registered = pageSeo.get(path);
  if (registered) {
    meta = {
      title: capText(registered.title, MAX_TITLE),
      description: capText(registered.description, MAX_DESCRIPTION),
    };
    image = registered.image ?? null;
    type = registered.type ?? 'website';
    if (registered.canonical) canonicalUrl = registered.canonical;
  } else if (path in EXACT) {
    meta = {
      title:
        TITLES[path] ??
        (path === '/' ? DEFAULT_META.title : `${titleCaseLabel(path)} | Better Quezon City`),
      description: EXACT[path],
    };
  } else {
    const hit = PREFIX.find((p) => p.re.test(path));
    if (hit) {
      meta = { title: `${hit.title} | Better Quezon City`, description: hit.description };
    } else {
      meta = DEFAULT_META;
      robots = 'noindex, follow';
    }
  }
  const imageUrl = !image
    ? `${SITE}/og-image.png`
    : /^https?:\/\//.test(image)
      ? image
      : `${SITE}${image.startsWith('/') ? image : `/${image}`}`;
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', robots);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', `${SITE}${path === '/' ? '/' : path}`);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:image', imageUrl);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', imageUrl);
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;
}

const LABELS: Record<string, string> = {
  '/services': 'Services',
  '/government': 'Government',
  '/government/vice-mayor': 'Vice Mayor',
  '/government/city-secretary': 'City Secretary to the Sanggunian',
  '/government/elections': '2025 Election Results',
  '/government/former-officials': 'Former Officials — Documented Cases',
  '/government/impeachment-court': 'Impeachment Court Record',
  '/government/council-measures': 'Council Measures',
  '/government/barangays': 'Barangay Directory (142)',
  '/departments': 'Department Directory',
  '/health-centers': 'Health Centers Directory',
  '/services/medical-assistance': 'Medical Assistance Guide',
  '/services/doh-maifip-medical-assistance': 'DOH MAIFIP',
  '/services/dswd-aics-medical-assistance': 'DSWD AICS Medical Assistance',
  '/services/pcso-medical-assistance-program': 'PCSO Medical Assistance Program',
  '/pwd-verification': 'PWD ID Verification',
  '/budget': 'Budget & Transparency',
  '/letter': 'Write a Letter',
  '/procurement': 'Procurement Contracts',
  '/statistics': 'Statistics',
  '/data-sources': 'Data Sources & Freshness',
  '/search': 'Search',
  '/public-notices': 'Public Notices',
  '/news': 'City News',
  '/contact': 'Contact',
  '/feedback': 'Send a Correction or Dataset',
  '/faq': 'FAQ',
  '/terms': 'Terms of Use',
  '/privacy': 'Privacy Policy',
  '/accessibility': 'Accessibility',
  '/sitemap': 'Sitemap',
};

function titleCaseLabel(path: string): string {
  return LABELS[path] ?? path.replace('/', '').replace(/-/g, ' ');
}
