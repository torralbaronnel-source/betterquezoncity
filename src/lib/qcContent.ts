/**
 * Synced Quezon City content (guides, news, mirrored pages) produced by
 * scripts/sync-qc-content.mjs from quezoncity.gov.ph. The snapshots live in
 * public/qc-data/*.json and are fetched lazily at runtime (memoised per
 * page load), so they never bloat the JS bundle.
 */
export interface QcGuide {
  slug: string;
  title: string;
  url: string;
  image: string | null;
  published: string | null;
  modified: string | null;
  categories: string[];
  html: string;
  text: string;
  excerpt: string;
}

export interface QcNewsItem {
  slug: string;
  title: string;
  url: string;
  image: string | null;
  published: string | null;
  modified: string | null;
  date: string | null;
  categories: string[];
  html: string;
  text: string;
  excerpt: string;
}

export interface QcPage {
  path: string;
  slug: string;
  title: string;
  url: string;
  image: string | null;
  published: string | null;
  modified: string | null;
  categories: string[];
  html: string;
  text: string;
  excerpt: string;
}

export interface QcPayload<T> {
  fetchedAt: string;
  source: string;
  count: number;
  items: T[];
}

async function fetchPayload<T>(file: string): Promise<QcPayload<T>> {
  const res = await fetch(`/qc-data/${file}`, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Failed to load synced QC data (${res.status})`);
  return (await res.json()) as QcPayload<T>;
}

let guidesPromise: Promise<QcPayload<QcGuide>> | null = null;
let newsPromise: Promise<QcPayload<QcNewsItem>> | null = null;
let pagesPromise: Promise<QcPayload<QcPage>> | null = null;

export function loadGuidesPayload(): Promise<QcPayload<QcGuide>> {
  if (!guidesPromise) {
    guidesPromise = fetchPayload<QcGuide>('qc-guides.json');
    guidesPromise.catch(() => {
      guidesPromise = null;
    });
  }
  return guidesPromise;
}

export function loadNewsPayload(): Promise<QcPayload<QcNewsItem>> {
  if (!newsPromise) {
    newsPromise = fetchPayload<QcNewsItem>('qc-news.json');
    newsPromise.catch(() => {
      newsPromise = null;
    });
  }
  return newsPromise;
}

/** Listing-card fields only (no html/text): what Home cards render. The slim
 * files are generated from the full snapshots by
 * scripts/generate-slim-qc-data.mjs (predev/prebuild) — guides slim is ~19KB
 * gzipped vs ~220KB for the full payload the cards never display. */
export type QcGuideCard = Pick<QcGuide, 'slug' | 'title' | 'image' | 'categories' | 'excerpt'>;
export type QcNewsCard = Pick<
  QcNewsItem,
  'slug' | 'title' | 'image' | 'published' | 'modified' | 'date' | 'excerpt'
>;

let guidesSlimPromise: Promise<QcPayload<QcGuideCard>> | null = null;
let newsSlimPromise: Promise<QcPayload<QcNewsCard>> | null = null;

/** Slim guides for listing surfaces; falls back to the full payload if the
 * generated slim file is missing (e.g. a build that skipped the generator). */
export function loadGuidesSlimPayload(): Promise<QcPayload<QcGuideCard>> {
  if (!guidesSlimPromise) {
    guidesSlimPromise = fetchPayload<QcGuideCard>('qc-guides-slim.json').catch(() =>
      loadGuidesPayload(),
    );
    guidesSlimPromise.catch(() => {
      guidesSlimPromise = null;
    });
  }
  return guidesSlimPromise;
}

export function loadNewsSlimPayload(): Promise<QcPayload<QcNewsCard>> {
  if (!newsSlimPromise) {
    newsSlimPromise = fetchPayload<QcNewsCard>('qc-news-slim.json').catch(() => loadNewsPayload());
    newsSlimPromise.catch(() => {
      newsSlimPromise = null;
    });
  }
  return newsSlimPromise;
}

export function loadPagesPayload(): Promise<QcPayload<QcPage>> {
  if (!pagesPromise) {
    pagesPromise = fetchPayload<QcPage>('qc-pages.json');
    pagesPromise.catch(() => {
      pagesPromise = null;
    });
  }
  return pagesPromise;
}

let departmentsPromise: Promise<QcPayload<QcPage>> | null = null;
let programsPromise: Promise<QcPayload<QcPage>> | null = null;

/** Mirror payloads are split by section so a page only downloads its own file. */
export function loadDepartmentsPayload(): Promise<QcPayload<QcPage>> {
  if (!departmentsPromise) {
    departmentsPromise = fetchPayload<QcPage>('qc-departments.json');
    departmentsPromise.catch(() => {
      departmentsPromise = null;
    });
  }
  return departmentsPromise;
}

export function loadProgramsPayload(): Promise<QcPayload<QcPage>> {
  if (!programsPromise) {
    programsPromise = fetchPayload<QcPage>('qc-programs.json');
    programsPromise.catch(() => {
      programsPromise = null;
    });
  }
  return programsPromise;
}

export function mirrorLoaderFor(path: string): () => Promise<QcPayload<QcPage>> {
  const seg = path.split('/').filter(Boolean)[0] ?? '';
  if (seg === 'departments') return loadDepartmentsPayload;
  if (seg === 'program') return loadProgramsPayload;
  return loadPagesPayload;
}

export interface QcBarangay {
  slug: string;
  name: string;
  url: string;
  image: string | null;
  intro: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  punongBarangay: string | null;
  skChairperson: string | null;
  /** SK kagawads when published by the LGU profile (often absent — see sk-officials.ts seeds/note). */
  skCouncilors?: string[];
  skSecretary?: string | null;
  skTreasurer?: string | null;
  population: string | null;
  households: string | null;
  councilors: string[];
  averageHouseholdSize: string | null;
  registeredVoters: string[];
  officials: string | null;
  text: string;
}

export interface QcHealthCenter {
  slug: string;
  name: string;
  url: string;
  image: string | null;
  address: string | null;
  phone: string | null;
  text: string;
}

export interface QcServant {
  slug: string;
  name: string;
  url: string;
  image: string | null;
  text: string;
  html: string;
}

/**
 * Rewrite absolute quezoncity.gov.ph links inside synced article HTML to
 * this portal's own routes, so readers stay inside the site. Mirrored
 * department/program/guide links are already rewritten at sync time; this
 * covers structured sections (barangays, health centers, officials) whose
 * snapshots were synced before those mappings existed. Uploads/PDFs and
 * mailto links are left untouched.
 */
/**
 * Defense-in-depth sanitizer for synced LGU HTML before it reaches
 * dangerouslySetInnerHTML. The sync scripts already strip dangerous tags
 * and on* attributes; this additionally drops dangerous URL schemes
 * (javascript:, vbscript:, data:text/html) at render time so a poisoned
 * snapshot cannot execute script in this portal's origin.
 */
export function sanitizeQcHtml(html: string): string {
  if (typeof document === 'undefined') return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc
    .querySelectorAll(
      'script, style, iframe, object, embed, form, button, input, select, textarea, svg, math, video, audio, noscript, base, link, meta, title',
    )
    .forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || name === 'style') {
        el.removeAttribute(attr.name);
        continue;
      }
      if (['href', 'src', 'srcset', 'action', 'formaction', 'xlink:href', 'poster', 'cite'].includes(name)) {
        const cleaned = attr.value.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
        const isDataImage = name === 'src' && cleaned.startsWith('data:image/');
        if (!isDataImage && /^(javascript|vbscript|livescript|data):/.test(cleaned)) {
          el.removeAttribute(attr.name);
        }
      }
    }
    // Synced links that open a new tab must not get window.opener access.
    if (el.tagName === 'A' && el.getAttribute('target') === '_blank') {
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });
  return doc.body.innerHTML;
}

export function rewriteQcHtmlLinks(html: string): string {
  return sanitizeQcHtml(
    html
      .replace(
        /href="https:\/\/quezoncity\.gov\.ph\/brgy-directory\/([^"/]+)\/?"/g,
        'href="/government/barangay/$1"',
      )
      .replace(
        /href="https:\/\/quezoncity\.gov\.ph\/health_centers\/([^"/]+)\/?"/g,
        'href="/health-centers"',
      )
      .replace(
        /href="https:\/\/quezoncity\.gov\.ph\/public-servants\/([^"/]+)\/?"/g,
        'href="/government/official/$1"',
      )
      .replace(
        /href="https:\/\/quezoncity\.gov\.ph\/qcitizen-guides\/([^"/]+)\/?"/g,
        'href="/services/$1"',
      ),
  );
}

let barangaysPromise: Promise<QcPayload<QcBarangay>> | null = null;
let healthCentersPromise: Promise<QcPayload<QcHealthCenter>> | null = null;
let servantsPromise: Promise<QcPayload<QcServant>> | null = null;

export function loadBarangaysPayload(): Promise<QcPayload<QcBarangay>> {
  if (!barangaysPromise) {
    barangaysPromise = fetchPayload<QcBarangay>('qc-barangays.json');
    barangaysPromise.catch(() => {
      barangaysPromise = null;
    });
  }
  return barangaysPromise;
}

export function loadHealthCentersPayload(): Promise<QcPayload<QcHealthCenter>> {
  if (!healthCentersPromise) {
    healthCentersPromise = fetchPayload<QcHealthCenter>('qc-health-centers.json');
    healthCentersPromise.catch(() => {
      healthCentersPromise = null;
    });
  }
  return healthCentersPromise;
}

export function loadServantsPayload(): Promise<QcPayload<QcServant>> {
  if (!servantsPromise) {
    servantsPromise = fetchPayload<QcServant>('qc-servants.json');
    servantsPromise.catch(() => {
      servantsPromise = null;
    });
  }
  return servantsPromise;
}

/** One row of the BIR 2024 zonal-value schedules (RR 7A / Quezon City). */
export interface QcZonalRow {
  /** Source RDO code (DO publisher). */
  r: number;
  /** Slugified barangay-group name from the schedule header. */
  b: string;
  /** Barangay group as printed in the schedule (e.g. “Escopa I to IV”). */
  bn: string;
  /** Street / subdivision / townhouse / condominium. */
  s: string;
  /** Vicinity (boundaries/roads). */
  v: string;
  /** Classification: RR, CR, RC, CC, PS, I, X, GL, GP, A, CL, APD (or “RC / RR”). */
  c: string;
  /** Zonal value in ₱ per square meter. */
  z: number;
}

/** One barangay row of PSA 2024 POPCEN (OpenSTAT table 0171A6DTHP6, NCR). */
export interface QcPsa2024Row {
  slug: string;
  /** Barangay name as published by PSA. */
  name: string;
  totalPopulation: number;
  householdPopulation: number;
  households: number;
  /** PSGC geographic code. */
  psgc: string;
}

let zonalPromise: Promise<QcPayload<QcZonalRow>> | null = null;

let psa2024Promise: Promise<QcPayload<QcPsa2024Row>> | null = null;

/** One row of the LGU legislative-issuance listings (EO/MC/ordinances/resolutions/reports). */
export interface QcIssuanceRow {
  type:
    | 'Executive Order'
    | 'Memorandum Circular'
    | 'Ordinance'
    | 'Resolution'
    | 'Annual Report'
    | 'Transparency Report';
  /** Listing term slug from the LGU DataTables term attribute. */
  term: string;
  title: string;
  date: string | null;
  views: number | null;
  url: string | null;
}

let issuancesPromise: Promise<QcPayload<QcIssuanceRow>> | null = null;

export function loadIssuancesPayload(): Promise<QcPayload<QcIssuanceRow>> {
  if (!issuancesPromise) {
    issuancesPromise = fetchPayload<QcIssuanceRow>('qc-issuances.json');
    issuancesPromise.catch(() => {
      issuancesPromise = null;
    });
  }
  return issuancesPromise;
}

export function loadPsa2024Payload(): Promise<QcPayload<QcPsa2024Row>> {
  if (!psa2024Promise) {
    psa2024Promise = fetchPayload<QcPsa2024Row>('qc-psa2024.json');
    psa2024Promise.catch(() => {
      psa2024Promise = null;
    });
  }
  return psa2024Promise;
}

export function loadZonalPayload(): Promise<QcPayload<QcZonalRow>> {
  if (!zonalPromise) {
    zonalPromise = fetchPayload<QcZonalRow>('qc-zonal.json');
    zonalPromise.catch(() => {
      zonalPromise = null;
    });
  }
  return zonalPromise;
}

const CATEGORY_LABELS: Record<string, string> = {
  residents: 'Residents',
  business: 'Business',
  health: 'Health',
  assistance: 'Assistance',
  'places-of-interest': 'Places to Visit',
  documents: 'Documents',
  case: 'Cases',
  emergency: 'Emergency',
  welfare: 'Welfare',
  youth: 'Youth',
  employment: 'Employment',
  activity: 'Activities',
  covid19: 'COVID-19',
  payments: 'Payments',
  clearance: 'Clearances',
  environment: 'Environment',
  education: 'Education',
  housing: 'Housing',
  safety: 'Safety',
};

export function categoryLabel(slug: string): string {
  return (
    CATEGORY_LABELS[slug] ??
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  );
}

export function primaryCategory(guide: Pick<QcGuide, 'categories'>): string {
  const first = guide.categories[0];
  return first ? categoryLabel(first) : 'General';
}

const SECTION_LABELS: Record<string, string> = {
  program: 'City Program',
  departments: 'Department',
  'public-notice': 'Public Notice',
  'public-servants': 'Public Servant',
  'district-action-offices': 'District Action Office',
};

export function pageSectionLabel(path: string): string {
  const seg = path.split('/').filter(Boolean)[0] ?? '';
  return SECTION_LABELS[seg] ?? 'Quezon City Government';
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  // Date-only values (YYYY-MM-DD) are calendar dates, not instants: parse and
  // format them in UTC, or viewers west of UTC see the previous day.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso.trim());
  const d = new Date(dateOnly ? `${iso.trim()}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    ...(dateOnly ? { timeZone: 'UTC' } : {}),
  }).format(d);
}
