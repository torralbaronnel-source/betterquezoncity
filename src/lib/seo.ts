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
  title: 'Better Quezon City — Services, Government, Budget & Transparency',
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
  '/departments':
    'Quezon City department directory: 67 offices with official logos where published, categories, mandates, office hours, and contacts from quezoncity.gov.ph.',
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
    'Quezon City FY2027 budget transparency: NEP vs House Bill amounts, hearings, COA audit record, and procurement — from the BetterGov.ph Budget API.',
  '/letter':
    'Write to your Quezon City representative about FY2027 DPWH projects: explanation, documents, and accountability — on the budget portal.',
  '/procurement':
    'Quezon City procurement contracts from PhilGEPS: awards searchable and downloadable as CSV, free for public reuse with attribution.',
  '/statistics':
    'Quezon City statistics: PSA census population series, barangay counts, budget figures, and BIR collections from official sources.',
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
  '/accessibility': 'Accessibility statement for Better Quezon City.',
  '/sitemap': 'Sitemap of Better Quezon City pages and official resources.',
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

let mirrorSeo: { path: string; title: string; description: string } | null = null;

/** Register the current mirror page's title/description (called by MirrorPage). */
export function setMirrorSeo(path: string, title: string, description: string): void {
  const normalized = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  mirrorSeo = { path: normalized, title, description };
}

export function applySeo(pathname: string): void {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  let meta: RouteMeta;
  // Mirror pages republish LGU content: their search/social title must say
  // "mirror" (per-page titles are registered by MirrorPage via setMirrorSeo)
  // so results never read as if this independent portal were the official
  // quezoncity.gov.ph site. Prerendered shells carry the same titling.
  if (path.startsWith('/inside/') && mirrorSeo && mirrorSeo.path === path) {
    meta = { title: mirrorSeo.title, description: mirrorSeo.description };
  } else if (path in EXACT) {
    meta = {
      title:
        path === '/'
          ? DEFAULT_META.title
          : `${titleCaseLabel(path)} | Better Quezon City`,
      description: EXACT[path],
    };
  } else {
    const hit = PREFIX.find((p) => p.re.test(path));
    meta = hit
      ? { title: `${hit.title} | Better Quezon City`, description: hit.description }
      : DEFAULT_META;
  }
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', `${SITE}${path === '/' ? '/' : path}`);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = `${SITE}${path === '/' ? '/' : path}`;
}

const LABELS: Record<string, string> = {
  '/services': 'Services',
  '/government': 'Government',
  '/government/vice-mayor': 'Vice Mayor',
  '/government/city-secretary': 'City Secretary to the Sanggunian',
  '/government/elections': '2025 Election Results',
  '/government/former-officials': 'Former Officials — Documented Cases',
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
