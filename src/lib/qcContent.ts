import guidesJson from '../data/generated/qc-guides.json';
import newsJson from '../data/generated/qc-news.json';

/**
 * Content synced from quezoncity.gov.ph by scripts/sync-qc-content.mjs
 * (QCitizen guides via sitemap + article extraction; latest posts via RSS).
 * The snapshots live in src/data/generated/ and are committed, so the site
 * renders guides and news inside the portal — no redirect to the city site.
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

interface Payload<T> {
  fetchedAt: string;
  source: string;
  count: number;
  items: T[];
}

const guidesPayload = guidesJson as unknown as Payload<QcGuide>;
const newsPayload = newsJson as unknown as Payload<QcNewsItem>;

export const GUIDES: QcGuide[] = guidesPayload.items;
export const NEWS: QcNewsItem[] = newsPayload.items;
export const GUIDES_SYNCED_AT = guidesPayload.fetchedAt;
export const NEWS_SYNCED_AT = newsPayload.fetchedAt;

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

export const GUIDE_CATEGORIES: { label: string; count: number }[] = (() => {
  const counts = new Map<string, number>();
  for (const g of GUIDES) {
    const label = primaryCategory(g);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
})();

export function findGuide(slug: string): QcGuide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function findNews(slug: string): QcNewsItem | undefined {
  return NEWS.find((n) => n.slug === slug);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(d);
}
