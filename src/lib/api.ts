/**
 * Data for Better Quezon City.
 *
 * BetterGovPH-backed figures (budget, districts, bicam, procurement, hearings
 * default view) are read from local JSON snapshots under /qc-data/ that are
 * refreshed once a day by scripts/sync-bettergov.mjs (CI). This avoids
 * per-visitor reads against budget.bettergov.ph / search2.bettergov.ph, which
 * was driving excessive API/database load on BetterGovPH.
 *
 * Interactive searches (procurement keyword/filter pagination beyond the
 * default snapshot, hearings "load more") still hit the public BetterGovPH
 * search APIs on user action, but results are cached in localStorage for 24h
 * so the same query is not re-fetched repeatedly.
 *
 * Weather and USD/PHP are also snapshotted daily (see live.ts).
 */

export interface Disclaimer {
  id: string;
  title: string;
  body: string;
  url?: string;
}

export interface ProjectRow {
  id: string;
  dataset: string;
  title: string;
  program?: string | null;
  pap?: string | null;
  region?: string | null;
  region_key: string | null;
  office?: string | null;
  nep_php: number | null;
  house_php: number | null;
  bridge_group: string;
  held?: boolean;
  /** BetterGov record page + source-document page links (present on live rows). */
  url?: string;
  pdf_url?: { nep?: string | null; hgab2?: string | null; hgab3?: string | null } | null;
}

export const BRIDGE_GROUPS = [
  'house_only',
  'nep_only',
  'unchanged',
  'increased',
  'decreased',
  'scope_review',
] as const;
export type BridgeGroup = (typeof BRIDGE_GROUPS)[number];

export const BRIDGE_LABELS: Record<BridgeGroup, string> = {
  house_only: 'In the House bill only â€” insertion candidates',
  nep_only: 'In the NEP only â€” deletion candidates',
  unchanged: 'Same amount in both',
  increased: 'Higher in the House bill',
  decreased: 'Lower in the House bill',
  scope_review: 'Different stretch of the same road â€” not counted as a change',
};

export const QC_OFFICES = [
  'Quezon City 1st District Engineering Office',
  'Quezon City 2nd District Engineering Office',
] as const;

const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;

async function fetchSnapshot<T>(name: string): Promise<T> {
  const res = await fetch(`/qc-data/${name}`, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Snapshot unavailable (${res.status}): ${name}`);
  return (await res.json()) as T;
}

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; value: T };
    if (!parsed || typeof parsed.ts !== 'number' || Date.now() - parsed.ts > SNAPSHOT_TTL_MS) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), value }));
  } catch {
    /* quota/private mode - ignore */
  }
}

async function cachedLive<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = readCache<T>(key);
  if (hit !== null) return hit;
  const value = await fn();
  writeCache(key, value);
  return value;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { accept: 'application/json', ...(init?.headers || {}) }, ...(init || {}) });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as { error?: string | { message?: string }; message?: string };
      if (typeof body?.error === 'string' && body.error) message = body.message ?? body.error;
      else if (body?.error && typeof body.error === 'object' && body.error.message) message = body.error.message;
      else if (typeof body?.message === 'string' && body.message) message = body.message;
    } catch {
      /* not JSON */
    }
    throw new Error(`Request failed (${message})`);
  }
  return (await res.json()) as T;
}

/** GET URL with sorted query params so shared edge caches see one stable key. */
function canonicalUrl(base: string, params: Record<string, string | number>): string {
  const url = new URL(base);
  for (const key of Object.keys(params).sort()) url.searchParams.set(key, String(params[key]));
  url.searchParams.sort();
  return url.toString();
}

const HEARINGS_API = 'https://budget.bettergov.ph/api/v1/hearings/search';

export interface QCScopeQuery {
  label: string;
  total: number;
  kept: number;
}

export interface QCScope {
  projects: ProjectRow[];
  total: number;
  nep: { rows: number; php: number };
  house: { rows: number; php: number };
  groups: Record<BridgeGroup, { rows: number; nep_php: number; house_php: number }>;
  unconfirmed: number;
  byOffice: Record<string, number>;
  disclaimers: Disclaimer[];
  notice?: string;
  queries: QCScopeQuery[];
  fetchedAt?: string;
}

let scopePromise: Promise<QCScope> | null = null;
/** Reads the daily-synced local snapshot (no live BetterGovPH API calls). */
export function getQCScope(): Promise<QCScope> {
  if (!scopePromise) {
    scopePromise = fetchSnapshot<QCScope>('budget-qc-scope.json');
    scopePromise.catch(() => {
      scopePromise = null;
    });
  }
  return scopePromise;
}

/* ---------- Weather, USD/PHP, formatting (moved to ./live) ---------- */
// Re-exported so existing imports from lib/api keep working; the split keeps
// this heavy client out of the initial (Layout) chunk.
export { formatCompactPhp, formatPhp, getUsdPhp, getWeather, weatherLabel } from './live';
export type { UsdPhp, WeatherDay, WeatherNow } from './live';

/* ---------- Districts (Congress representatives, live) ---------- */

export interface DistrictLive {
  id: string;
  label: string;
  districtLabel: string;
  repName: string;
  repPortrait: string | null;
  billsUrl: string | null;
  offices: string[];
  attributionLabel: string;
  nepPhp: number | null;
  hgabPhp: number | null;
  vsNepPhp: number | null;
  vsHgabPhp: number | null;
  vsDeltaPhp: number | null;
  url: string;
}

export async function getQCDistricts(): Promise<DistrictLive[]> {
  const snap = await fetchSnapshot<{ items: DistrictLive[] }>('budget-qc-districts.json');
  return snap.items;
}

/* ---------- Budget hearings deliberations ---------- */

export interface HearingMoment {
  timestamp: string;
  speaker: string;
  said: string;
  url: string;
}

export interface HearingMatch {
  videoId: string;
  title: string;
  agency: string;
  date: string | null;
  pageUrl: string;
  topicIndex: number;
  topicTitle: string;
  status: string;
  summary: string;
  moments: HearingMoment[];
}

interface RawHearingSearch {
  data: {
    hearing: {
      video_id: string;
      title: string;
      agency: string;
      hearing_date: string | null;
      page_url: string;
    };
    topic: { index: number; topic: string; status: string; summary: string; url?: string };
    matching_moments?: {
      timestamp: string;
      speaker: string;
      said: string;
      url: string;
    }[];
  }[];
}

export async function searchHearings(
  q: string,
  offset = 0,
  limit = 10,
): Promise<{ items: HearingMatch[]; returned: number }> {
  // Default Budget page view: daily local snapshot (zero live API read on mount).
  // "Load more" and any other query remain user-initiated and cached 24h.
  if (q === 'Quezon City' && offset === 0 && limit === 10) {
    try {
      const snap = await fetchSnapshot<{ items: HearingMatch[]; returned?: number }>('budget-hearings-qc.json');
      if (Array.isArray(snap.items)) {
        return { items: snap.items, returned: snap.returned ?? snap.items.length };
      }
    } catch {
      /* snapshot missing - fall back to cached live */
    }
  }
  const cacheKey = `bqc:hearings:${q}:${offset}:${limit}`;
  return cachedLive(cacheKey, async () => {
    const url = canonicalUrl(HEARINGS_API, { q, limit, offset });
    const env = await fetchJson<RawHearingSearch>(url);
    return {
      returned: env.data.length,
      items: env.data.map((d) => ({
        videoId: d.hearing.video_id,
        title: d.hearing.title,
        agency: d.hearing.agency,
        date: d.hearing.hearing_date,
        pageUrl: d.hearing.page_url,
        topicIndex: d.topic.index,
        topicTitle: d.topic.topic,
        status: d.topic.status,
        summary: d.topic.summary ?? '',
        moments: (d.matching_moments ?? []).map((m) => ({
          timestamp: m.timestamp,
          speaker: m.speaker,
          said: m.said,
          url: m.url,
        })),
      })),
    };
  });
}

/* ---------- NEP 2027 rollups (region = NCR) ---------- */

export interface NepDeptAmount {
  departmentId: string;
  department: string;
  count: number;
  amount: number;
  baseAmount: number;
  delta: number;
  pct: number | null;
}

export async function getNepNcrByDepartment(): Promise<NepDeptAmount[]> {
  const snap = await fetchSnapshot<{ items: NepDeptAmount[] }>('budget-nep-ncr.json');
  return snap.items;
}

/* ---------- PhilGEPS procurement (BetterGov transparency search) ---------- */

/**
 * Quezon City Government contracts from the PhilGEPS index behind
 * transparency.bettergov.ph (bettergovph/transparency-dashboard, MIT).
 * The search key below is the public, search-only key shipped in that
 * app's own frontend bundle; it grants search access only. If it rotates,
 * the page degrades to an error state with a link to the source site.
 * Scope: organization_name = "CITY OF QUEZON" (the city government as
 * procuring entity). Barangay/school/hospital entities are separate
 * organization_name values and are not included by default.
 */
const PHILGEPS_HOST = 'https://search2.bettergov.ph';
const PHILGEPS_SEARCH_KEY = '307c9f43a066a443cc37d62b45fa47fde2b39f765139dd964ea151daed65f55c';
const QC_ORG = 'CITY OF QUEZON';

export interface ProcurementContract {
  id: string;
  referenceId: string;
  contractNo: string;
  awardTitle: string;
  noticeTitle: string;
  awardee: string;
  area: string;
  category: string;
  amount: number | null;
  date: string | null;
  status: string;
}

export interface ProcurementPage {
  hits: ProcurementContract[];
  estimatedTotal: number;
  categories: { name: string; count: number }[];
}

interface RawProcurementHit {
  id: string;
  reference_id?: string;
  contract_no?: string;
  award_title?: string;
  notice_title?: string;
  awardee_name?: string;
  area_of_delivery?: string;
  business_category?: string;
  contract_amount?: string | number;
  award_date?: string;
  award_status?: string;
}

function meiliEscape(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

async function meiliSearch<T>(index: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${PHILGEPS_HOST}/indexes/${index}/search`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      authorization: `Bearer ${PHILGEPS_SEARCH_KEY}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Procurement search request failed (${res.status} ${res.statusText})`);
  }
  return (await res.json()) as T;
}

export type ProcurementSort = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

const PROC_SORTS: Record<ProcurementSort, string> = {
  'date-desc': 'award_date:desc',
  'date-asc': 'award_date:asc',
  'amount-desc': 'contract_amount:desc',
  'amount-asc': 'contract_amount:asc',
};

function isDefaultProcurementQuery(opts: { q?: string; category?: string; awardee?: string; sort?: ProcurementSort; offset?: number }) {
  return !opts.q && !opts.category && !opts.awardee && (opts.sort ?? 'date-desc') === 'date-desc' && (opts.offset ?? 0) === 0;
}

export async function searchProcurement(opts: {
  q?: string;
  category?: string;
  awardee?: string;
  sort?: ProcurementSort;
  offset?: number;
  limit?: number;
}): Promise<ProcurementPage> {
  const limit = opts.limit ?? 20;
  // Default view (auto-loaded on page open): serve the daily snapshot, no live API hit.
  if (isDefaultProcurementQuery(opts)) {
    const snap = await fetchSnapshot<ProcurementPage>('procurement-qc-recent.json');
    return { ...snap, hits: snap.hits.slice(0, limit) };
  }

  const cacheKey = `bqc:proc:${JSON.stringify({ q: opts.q ?? '', category: opts.category ?? '', awardee: opts.awardee ?? '', sort: opts.sort ?? 'date-desc', offset: opts.offset ?? 0, limit })}`;
  return cachedLive(cacheKey, async () => {
    const filter = [`organization_name = "${meiliEscape(QC_ORG)}"`];
    if (opts.category) filter.push(`business_category = "${meiliEscape(opts.category)}"`);
    if (opts.awardee) filter.push(`awardee_name = "${meiliEscape(opts.awardee)}"`);
    const raw = await meiliSearch<{
      hits: RawProcurementHit[];
      estimatedTotalHits?: number;
      facetDistribution?: { business_category?: Record<string, number> };
    }>('philgeps', {
      q: opts.q ?? '',
      limit,
      offset: opts.offset ?? 0,
      filter,
      sort: [PROC_SORTS[opts.sort ?? 'date-desc']],
      facets: ['business_category'],
      attributesToRetrieve: [
        'id',
        'reference_id',
        'contract_no',
        'award_title',
        'notice_title',
        'awardee_name',
        'area_of_delivery',
        'business_category',
        'contract_amount',
        'award_date',
        'award_status',
      ],
    });
    const cats = raw.facetDistribution?.business_category ?? {};
    return {
      estimatedTotal: raw.estimatedTotalHits ?? raw.hits.length,
      categories: Object.entries(cats)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      hits: raw.hits.map((h) => {
        const amt = typeof h.contract_amount === 'string' ? Number(h.contract_amount) : h.contract_amount;
        return {
          id: h.id,
          referenceId: h.reference_id ?? '',
          contractNo: h.contract_no ?? '',
          awardTitle: h.award_title ?? '',
          noticeTitle: h.notice_title ?? '',
          awardee: h.awardee_name ?? '',
          area: h.area_of_delivery ?? '',
          category: h.business_category ?? '',
          amount: typeof amt === 'number' && Number.isFinite(amt) ? amt : null,
          date: h.award_date ?? null,
          status: h.award_status ?? '',
        };
      }),
    };
  });
}

export interface ProcurementAggregate {
  count: number;
  total: number;
  startDate: string | null;
  endDate: string | null;
}

export async function getQcProcurementAggregate(): Promise<ProcurementAggregate> {
  return fetchSnapshot<ProcurementAggregate>('procurement-qc-aggregate.json');
}

/**
 * Awardees with the most QC Government awards, from the index's awardee_name
 * facet distribution (capped by the index's maxValuesPerFacet). Counts are
 * awards, not pesos; each name can be filtered in the main search.
 */
export async function getQcAwardeeLeaderboard(): Promise<{ name: string; count: number }[]> {
  const snap = await fetchSnapshot<{ items: { name: string; count: number }[] }>('procurement-qc-leaderboard.json');
  return snap.items;
}

/**
 * Other award rows published under the exact same notice_title (e.g. one
 * procurement awarded as several lots/district contracts). User-initiated
 * (click), so it goes live but is cached 24h per title.
 */
export async function getRelatedAwards(
  noticeTitle: string,
): Promise<{ hits: ProcurementContract[]; combinedTotal: number }> {
  if (!noticeTitle) return { hits: [], combinedTotal: 0 };
  return cachedLive(`bqc:related:${noticeTitle}`, async () => {
    const raw = await meiliSearch<{ hits: RawProcurementHit[] }>('philgeps', {
      q: noticeTitle,
      limit: 100,
      filter: [`organization_name = "${meiliEscape(QC_ORG)}"`],
      sort: ['contract_amount:desc'],
      attributesToRetrieve: [
        'id',
        'reference_id',
        'contract_no',
        'award_title',
        'notice_title',
        'awardee_name',
        'area_of_delivery',
        'business_category',
        'contract_amount',
        'award_date',
        'award_status',
      ],
    });
    const hits = raw.hits
      .filter((h) => (h.notice_title ?? '') === noticeTitle)
      .map((h) => {
        const amt = typeof h.contract_amount === 'string' ? Number(h.contract_amount) : h.contract_amount;
        return {
          id: h.id,
          referenceId: h.reference_id ?? '',
          contractNo: h.contract_no ?? '',
          awardTitle: h.award_title ?? '',
          noticeTitle: h.notice_title ?? '',
          awardee: h.awardee_name ?? '',
          area: h.area_of_delivery ?? '',
          category: h.business_category ?? '',
          amount: typeof amt === 'number' && Number.isFinite(amt) ? amt : null,
          date: h.award_date ?? null,
          status: h.award_status ?? '',
        };
      });
    return {
      hits,
      combinedTotal: hits.reduce((sum, h) => sum + (h.amount ?? 0), 0),
    };
  });
}

/** National totals for one awardee from the pre-aggregated awardees index. */
export async function getAwardeeAggregate(
  name: string,
): Promise<{ count: number; total: number } | null> {
  if (!name) return null;
  return cachedLive(`bqc:awardee:${name}`, async () => {
    const raw = await meiliSearch<{
      hits: { awardee_name?: string; count?: number; total?: number }[];
    }>('philgeps_awardees', { q: name, limit: 20 });
    // Exact match only â€” a fuzzy first hit would attribute another
    // company's nationwide totals to this awardee.
    const hit = raw.hits.find((h) => h.awardee_name === name);
    if (!hit) return null;
    return { count: hit.count ?? 0, total: hit.total ?? 0 };
  });
}

/* ------------------------------ Bicam (FY2027) ------------------------------ */

/**
 * Bicameral conference decisions (snapshotted daily from BetterGovPH).
 * Only approved decisions are public; amounts may still change until the
 * conference report is signed and both chambers ratify it.
 */
export interface BicamTotals {
  nep_php: number;
  house_php: number;
  senate_php: number;
  bicam_php: number;
}

export interface BicamSummary {
  /** API notice, verbatim (reconciliation state of the conference). */
  notice: string;
  lastDecisionAt: string | null;
  decidedLines: number;
  programmed: BicamTotals;
  unprogrammed: BicamTotals;
  departments: Array<{
    id: string;
    name: string;
    programmed: boolean;
    bicam_php: number;
    bicam_minus_house_php: number;
    bicam_minus_senate_php: number;
    decided: number;
  }>;
  fetchedAt?: string;
}

export async function getBicamSummary(): Promise<BicamSummary> {
  return fetchSnapshot<BicamSummary>('budget-bicam-summary.json');
}

/** One decided bicam line naming Quezon City. */
export interface BicamQcLine {
  id: string;
  kind: string;
  title: string | null;
  headings?: string[];
  office: string | null;
  region: string | null;
  nep_php: number | null;
  house_php: number | null;
  senate_php: number | null;
  bicam_php: number | null;
  decided_at: string | null;
  departmentId: string;
}

export async function getBicamQcLines(): Promise<BicamQcLine[]> {
  const snap = await fetchSnapshot<{ items: BicamQcLine[] }>('budget-bicam-qc-lines.json');
  return snap.items;
}


