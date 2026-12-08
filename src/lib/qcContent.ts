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

export function loadPagesPayload(): Promise<QcPayload<QcPage>> {
  if (!pagesPromise) {
    pagesPromise = fetchPayload<QcPage>('qc-pages.json');
    pagesPromise.catch(() => {
      pagesPromise = null;
    });
  }
  return pagesPromise;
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

export function primaryCategory(guide: QcGuide): string {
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
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(d);
}
