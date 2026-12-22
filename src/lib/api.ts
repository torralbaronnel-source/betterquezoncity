/**
 * Live data for Better Quezon City. Everything comes from public APIs:
 * budget figures from the BetterGov.ph Budget API, weather from Open-Meteo,
 * and the USD/PHP rate from open.er-api.com. There is no backend of our own.
 *
 * The budget scope logic (offices + place-name queries, whole-word rule,
 * region kept client-side) follows the official transparency-portal template
 * (bettergovph/transparency-portal, MIT): a project is in scope when the
 * documents list it under Quezon City's two DPWH district engineering
 * offices, or when its title names Quezon City in NCR (or gives no region).
 * Amounts, statuses and labels are the API's, row for row.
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

interface Meta {
  notice?: string;
  [key: string]: unknown;
}

interface ProjectList {
  total: number;
  rows: ProjectRow[];
}

interface Envelope<T> {
  meta: Meta;
  disclaimers?: Disclaimer[];
  data: T;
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
  house_only: 'In the House bill only — insertion candidates',
  nep_only: 'In the NEP only — deletion candidates',
  unchanged: 'Same amount in both',
  increased: 'Higher in the House bill',
  decreased: 'Lower in the House bill',
  scope_review: 'Different stretch of the same road — not counted as a change',
};

const API = 'https://budget.bettergov.ph/api/v1/hgab/2027';
const PAGE_SIZE = 200;
const MAX_ROWS_PER_QUERY = 4000;

export const QC_OFFICES = [
  'Quezon City 1st District Engineering Office',
  'Quezon City 2nd District Engineering Office',
] as const;

const DATASETS = ['dpwh', 'fmr', 'hfep', 'nia'] as const;
type DatasetKey = (typeof DATASETS)[number];

const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** True when some word of `q` appears in the texts only inside longer words. */
function onlyInsideWords(q: string, ...texts: (string | null | undefined)[]): boolean {
  const text = fold(texts.filter(Boolean).join('\n'));
  return fold(q)
    .split(/\s+/)
    .filter(Boolean)
    .some((word) => {
      const whole = new RegExp(
        `(?<![\\p{L}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`,
        'u',
      );
      return text.includes(word) && !whole.test(text);
    });
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as { error?: { message?: string } };
      if (body?.error?.message) message = body.error.message;
    } catch {
      /* not JSON */
    }
    throw new Error(`Budget API request failed (${message})`);
  }
  return (await res.json()) as T;
}

function projectsUrl(dataset: string, params: Record<string, string | number>): string {
  const url = new URL(`${API}/datasets/${dataset}/projects`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  return url.toString();
}

async function allProjects(
  dataset: DatasetKey,
  filters: Record<string, string>,
): Promise<{ first: Envelope<ProjectList>; rows: ProjectRow[] }> {
  const first = await fetchJson<Envelope<ProjectList>>(
    projectsUrl(dataset, { ...filters, limit: PAGE_SIZE, offset: 0 }),
  );
  const total = Math.min(first.data.total, MAX_ROWS_PER_QUERY);
  const offsets: number[] = [];
  for (let o = PAGE_SIZE; o < total; o += PAGE_SIZE) offsets.push(o);
  const pages: Envelope<ProjectList>[] = [];
  for (let i = 0; i < offsets.length; i += 4) {
    const batch = offsets
      .slice(i, i + 4)
      .map((offset) => fetchJson<Envelope<ProjectList>>(projectsUrl(dataset, { ...filters, limit: PAGE_SIZE, offset })));
    pages.push(...(await Promise.all(batch)));
  }
  return { first, rows: [first, ...pages].flatMap((p) => p.data.rows) };
}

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
}

async function resolveQCScope(): Promise<QCScope> {
  const jobs: { label: string; dataset: DatasetKey; params: Record<string, string>; region?: string }[] = [
    ...QC_OFFICES.map((office) => ({ label: office, dataset: 'dpwh' as DatasetKey, params: { office } })),
    ...DATASETS.map((dataset) => ({
      label: 'Quezon City',
      dataset,
      params: { q: 'Quezon City' },
      region: 'NCR',
    })),
  ];

  const results = await Promise.all(jobs.map((j) => allProjects(j.dataset, j.params)));

  const byKey = new Map<string, ProjectRow>();
  const disclaimers = new Map<string, Disclaimer>();
  const queries: QCScopeQuery[] = [];
  let notice: string | undefined;

  for (const [i, job] of jobs.entries()) {
    const { first, rows: fetched } = results[i];
    notice ??= first.meta.notice;
    for (const d of first.disclaimers ?? []) {
      if (!disclaimers.has(d.id)) disclaimers.set(d.id, d);
    }
    const isPlace = job.params.q !== undefined;
    const named = isPlace
      ? fetched.filter(
          (r) => !onlyInsideWords(job.params.q, r.title, r.program, r.pap, r.region, r.office),
        )
      : fetched;
    const rows = job.region
      ? named.filter((r) => r.region_key == null || r.region_key === job.region)
      : named;
    queries.push({ label: job.label, total: first.data.total, kept: rows.length });
    for (const row of rows) {
      const key = `${row.dataset}:${row.id}`;
      if (!byKey.has(key)) byKey.set(key, row);
    }
  }

  const projects = [...byKey.values()];
  const groups = Object.fromEntries(
    BRIDGE_GROUPS.map((g) => [g, { rows: 0, nep_php: 0, house_php: 0 }]),
  ) as QCScope['groups'];
  const summary: QCScope = {
    projects,
    total: projects.length,
    nep: { rows: 0, php: 0 },
    house: { rows: 0, php: 0 },
    groups,
    unconfirmed: 0,
    byOffice: {},
    disclaimers: [...disclaimers.values()].sort(
      (a, b) => Number(a.id === 'disclaimer-offices') - Number(b.id === 'disclaimer-offices'),
    ),
    notice,
    queries,
  };

  for (const r of projects) {
    if (r.nep_php != null) {
      summary.nep.rows += 1;
      summary.nep.php += r.nep_php;
    }
    if (r.house_php != null) {
      summary.house.rows += 1;
      summary.house.php += r.house_php;
    }
    if (r.held) summary.unconfirmed += 1;
    const g = summary.groups[r.bridge_group as BridgeGroup] ?? {
      rows: 0,
      nep_php: 0,
      house_php: 0,
    };
    g.rows += 1;
    g.nep_php += r.nep_php ?? 0;
    g.house_php += r.house_php ?? 0;
    summary.groups[r.bridge_group as BridgeGroup] = g;
    const office = r.office ?? 'Not listed under a district engineering office';
    summary.byOffice[office] = (summary.byOffice[office] ?? 0) + 1;
  }
  return summary;
}

let scopePromise: Promise<QCScope> | null = null;
/** Memoised for the page's lifetime, like the template client. */
export function getQCScope(): Promise<QCScope> {
  if (!scopePromise) {
    scopePromise = resolveQCScope();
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

interface RawDistrict {
  id: string;
  label: string;
  district_label: string;
  attribution?: { label?: string };
  representative?: {
    name?: string;
    bills_url?: string;
    portrait?: { url?: string } | null;
  } | null;
  offices?: { name: string }[];
  headline?: {
    fy2027_nep_php?: number | null;
    fy2027_hgab3_php?: number | null;
  };
  fy2027_vs_proposal?: {
    nep_php?: number | null;
    hgab3_php?: number | null;
    delta_php?: number | null;
  };
  url: string;
}

const DISTRICT_ORDER = ['1st District', '2nd District', '3rd District', '4th District', '5th District', '6th District'];

export async function getQCDistricts(): Promise<DistrictLive[]> {
  const env = await fetchJson<Envelope<{ districts: RawDistrict[]; total: number }>>(
    `${API}/districts?q=Quezon%20City&limit=20`,
  );
  return env.data.districts
    .filter((d) => d.id.startsWith('leg:quezon-city:'))
    .sort(
      (a, b) =>
        DISTRICT_ORDER.indexOf(a.district_label) - DISTRICT_ORDER.indexOf(b.district_label),
    )
    .map((d) => ({
      id: d.id,
      label: d.label,
      districtLabel: d.district_label,
      repName: d.representative?.name ?? '—',
      repPortrait: d.representative?.portrait?.url ?? null,
      billsUrl: d.representative?.bills_url ?? null,
      offices: (d.offices ?? []).map((o) => o.name),
      attributionLabel: d.attribution?.label ?? '',
      nepPhp: d.headline?.fy2027_nep_php ?? null,
      hgabPhp: d.headline?.fy2027_hgab3_php ?? null,
      vsNepPhp: d.fy2027_vs_proposal?.nep_php ?? null,
      vsHgabPhp: d.fy2027_vs_proposal?.hgab3_php ?? null,
      vsDeltaPhp: d.fy2027_vs_proposal?.delta_php ?? null,
      url: d.url,
    }));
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
  const url = `https://budget.bettergov.ph/api/v1/hearings/search?q=${encodeURIComponent(q)}&limit=${limit}&offset=${offset}`;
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

interface RawNepRollup {
  data: {
    department_id: string;
    department: string;
    count: number;
    amount: number;
    base_amount: number;
    delta: number;
    pct: number | null;
  }[];
}

export async function getNepNcrByDepartment(): Promise<NepDeptAmount[]> {
  const env = await fetchJson<RawNepRollup>(
    'https://budget.bettergov.ph/api/v1/nep/2027/rollups/region?code=13&by=department&limit=50',
  );
  return env.data
    .map((d) => ({
      departmentId: d.department_id,
      department: d.department,
      count: d.count,
      amount: d.amount,
      baseAmount: d.base_amount,
      delta: d.delta,
      pct: d.pct,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);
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

export async function searchProcurement(opts: {
  q?: string;
  category?: string;
  awardee?: string;
  sort?: ProcurementSort;
  offset?: number;
  limit?: number;
}): Promise<ProcurementPage> {
  const filter = [`organization_name = "${meiliEscape(QC_ORG)}"`];
  if (opts.category) filter.push(`business_category = "${meiliEscape(opts.category)}"`);
  if (opts.awardee) filter.push(`awardee_name = "${meiliEscape(opts.awardee)}"`);
  const raw = await meiliSearch<{
    hits: RawProcurementHit[];
    estimatedTotalHits?: number;
    facetDistribution?: { business_category?: Record<string, number> };
  }>('philgeps', {
    q: opts.q ?? '',
    limit: opts.limit ?? 20,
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
}

export interface ProcurementAggregate {
  count: number;
  total: number;
  startDate: string | null;
  endDate: string | null;
}

export async function getQcProcurementAggregate(): Promise<ProcurementAggregate> {
  const raw = await meiliSearch<{
    hits: {
      count?: number;
      total?: number;
      start_date?: string;
      end_date?: string;
    }[];
  }>('philgeps_organizations', {
    q: QC_ORG,
    limit: 20,
  });
  // organization_name is not a filterable attribute on this index; match exactly client-side.
  // Never fall back to an unrelated org's row — missing exact match means no totals to show.
  const hit = raw.hits.find(
    (h) => (h as { organization_name?: string }).organization_name === QC_ORG,
  );
  if (!hit) return { count: 0, total: 0, startDate: null, endDate: null };
  return {
    count: hit.count ?? 0,
    total: hit.total ?? 0,
    startDate: hit.start_date ?? null,
    endDate: hit.end_date ?? null,
  };
}

/**
 * Awardees with the most QC Government awards, from the index's awardee_name
 * facet distribution (capped by the index's maxValuesPerFacet). Counts are
 * awards, not pesos; each name can be filtered in the main search.
 */
export async function getQcAwardeeLeaderboard(): Promise<{ name: string; count: number }[]> {
  const raw = await meiliSearch<{
    facetDistribution?: { awardee_name?: Record<string, number> };
  }>('philgeps', {
    q: '',
    limit: 0,
    filter: [`organization_name = "${meiliEscape(QC_ORG)}"`],
    facets: ['awardee_name'],
  });
  const dist = raw.facetDistribution?.awardee_name ?? {};
  return Object.entries(dist)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Other award rows published under the exact same notice_title (e.g. one
 * procurement awarded as several lots/district contracts). The dataset has
 * no item-level breakdown (no quantity/unit-price fields anywhere in the
 * source), so sibling lots under one notice are the finest breakdown it
 * supports. notice_title is not filterable, so this searches by the title
 * text and exact-matches client-side.
 */
export async function getRelatedAwards(
  noticeTitle: string,
): Promise<{ hits: ProcurementContract[]; combinedTotal: number }> {
  if (!noticeTitle) return { hits: [], combinedTotal: 0 };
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
}

/** National totals for one awardee from the pre-aggregated awardees index. */
export async function getAwardeeAggregate(
  name: string,
): Promise<{ count: number; total: number } | null> {
  if (!name) return null;
  const raw = await meiliSearch<{
    hits: { awardee_name?: string; count?: number; total?: number }[];
  }>('philgeps_awardees', { q: name, limit: 20 });
  // Exact match only — a fuzzy first hit would attribute another
  // company's nationwide totals to this awardee.
  const hit = raw.hits.find((h) => h.awardee_name === name);
  if (!hit) return null;
  return { count: hit.count ?? 0, total: hit.total ?? 0 };
}

/* ------------------------------ Bicam (FY2027) ------------------------------ */

/**
 * Bicameral conference decisions from the BetterGov Budget API
 * (/api/v1/bicam/2027). Only approved decisions are public; a line without a
 * decision carries its starting (House bill) amount, and amounts may still
 * change until the conference report is signed and both chambers ratify it.
 * Versions are compared, never added.
 */
const BICAM_API = 'https://budget.bettergov.ph/api/v1/bicam/2027';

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
}

interface BicamSummaryPayload {
  totals: { programmed: BicamTotals; unprogrammed: BicamTotals };
  decided?: { lines: number; last_decision_at: string | null };
  departments: Array<{
    id: string;
    name: string;
    programmed: boolean;
    bicam_php: number;
    bicam_minus_house_php: number;
    bicam_minus_senate_php: number;
    decided: number;
  }>;
}

export async function getBicamSummary(): Promise<BicamSummary> {
  const res = await fetch(BICAM_API, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Budget API ${res.status} for bicam`);
  const env = (await res.json()) as { meta?: Meta; data: BicamSummaryPayload };
  return {
    notice: env.meta?.notice ?? '',
    lastDecisionAt: env.data.decided?.last_decision_at ?? null,
    decidedLines: env.data.decided?.lines ?? 0,
    programmed: env.data.totals.programmed,
    unprogrammed: env.data.totals.unprogrammed,
    departments: env.data.departments.map((d) => ({
      id: d.id,
      name: d.name,
      programmed: d.programmed,
      bicam_php: d.bicam_php,
      bicam_minus_house_php: d.bicam_minus_house_php,
      bicam_minus_senate_php: d.bicam_minus_senate_php,
      decided: d.decided,
    })),
  };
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

/** Departments whose lines can name Quezon City (same set the budget portal
 * uses: DPWH, Health for HFEP, Agriculture for FMR/NIA). */
const BICAM_QC_DEPARTMENTS = [
  'department-of-public-works-and-highways',
  'department-of-health',
  'department-of-agriculture',
] as const;

/**
 * Approved (decided) bicam lines naming Quezon City. All-or-nothing on
 * purpose: a dropped department request must surface as an error, not as
 * "no QC line decided".
 */
export async function getBicamQcLines(): Promise<BicamQcLine[]> {
  const batches = await Promise.all(
    BICAM_QC_DEPARTMENTS.map(async (dept) => {
      const params = new URLSearchParams({ decided: 'true', q: 'Quezon City', limit: '500' });
      const res = await fetch(`${BICAM_API}/departments/${dept}?${params}`, {
        headers: { accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`Budget API ${res.status} for bicam ${dept}`);
      const env = (await res.json()) as { data?: { rows?: Omit<BicamQcLine, 'departmentId'>[] } };
      if (!Array.isArray(env.data?.rows)) {
        throw new Error(`Bicam department ${dept} did not return a rows array`);
      }
      return env.data.rows.map((r) => ({ ...r, departmentId: dept }));
    }),
  );
  return batches.flat();
}
