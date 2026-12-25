/**
 * Daily snapshot of all BetterGovPH-backed data used by this portal.
 *
 * Why: every visitor used to trigger live calls to budget.bettergov.ph,
 * search2.bettergov.ph and data.bettergov.ph (dozens per Budget page load
 * because QC scope fans out across offices/datasets/pages). The founder
 * reported ~1T DB reads driven by this traffic. This script pulls the data
 * ONCE and writes static JSON under public/qc-data/ so the frontend reads
 * local snapshots instead of hitting BetterGovPH per user.
 *
 * Cache-friendly / polite caller rules (aligned with the BetterGovPH
 * "Project Unified API" architecture guidance and the budget API docs):
 * - one run per day (CI), never per visitor
 * - stable GET URLs with SORTED query params, no cache-busting params, so
 *   shared edge caches (Cache API / unified Worker) can hit across callers
 * - bounded pages (limit/offset or keyset cursor); small sequential batches
 * - descriptive User-Agent with contact URL for heavy automated use
 * - retry with exponential backoff + jitter, honoring Retry-After on 429/5xx
 * - request count logged per run for monitoring
 *
 * Run: node scripts/sync-bettergov.mjs   (also: bun run sync:bettergov)
 * Scheduled daily by .github/workflows/sync-qc-content.yml.
 */
import { writeFile, mkdir } from 'node:fs/promises';

const UA = 'BetterQuezonCity/0.1 (community portal daily sync; https://betterquezoncity.org; contact: https://betterquezoncity.org/contact)';
const OUT = new URL('../public/qc-data/', import.meta.url);

const BUDGET_API = 'https://budget.bettergov.ph/api/v1/hgab/2027';
const BICAM_API = 'https://budget.bettergov.ph/api/v1/bicam/2027';
const HEARINGS_API = 'https://budget.bettergov.ph/api/v1/hearings/search';
const PHILGEPS_HOST = 'https://search2.bettergov.ph';
const PHILGEPS_SEARCH_KEY = '307c9f43a066a443cc37d62b45fa47fde2b39f765139dd964ea151daed65f55c';
const QC_ORG = 'CITY OF QUEZON';

const PAGE_SIZE = 200;
const MAX_ROWS_PER_QUERY = 4000;
const QC_OFFICES = [
  'Quezon City 1st District Engineering Office',
  'Quezon City 2nd District Engineering Office',
];
const DATASETS = ['dpwh', 'fmr', 'hfep', 'nia'];
const BRIDGE_GROUPS = ['house_only', 'nep_only', 'unchanged', 'increased', 'decreased', 'scope_review'];

let requestCount = 0;
let bettergovRequestCount = 0;

function countRequest(url) {
  requestCount += 1;
  try {
    const host = new URL(url).hostname;
    if (host.endsWith('bettergov.ph') || host.endsWith('huggingface.co')) bettergovRequestCount += 1;
  } catch { /* ignore */ }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Build a GET URL with sorted query params so cache keys stay stable. */
function canonicalUrl(base, params = {}) {
  const url = new URL(base);
  for (const key of Object.keys(params).sort()) {
    const value = params[key];
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  url.searchParams.sort();
  return url.toString();
}

function retryDelayMs(attempt, retryAfter) {
  if (retryAfter) {
    const secs = Number(retryAfter);
    if (Number.isFinite(secs) && secs > 0) return Math.min(secs, 60) * 1000;
    const at = Date.parse(retryAfter);
    if (!Number.isNaN(at)) return Math.min(Math.max(0, at - Date.now()), 60000);
  }
  const base = 500 * 2 ** (attempt - 1);
  return base + Math.floor(Math.random() * 250);
}

/** Fetch with timeout, retry/backoff, Retry-After support, and UA. */
async function politeFetch(url, init = {}) {
  const attempts = init.attempts ?? 4;
  const { attempts: _attempts, ...rest } = init;
  let lastErr;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    countRequest(url);
    let res;
    try {
      res = await fetch(url, {
        ...rest,
        headers: { accept: 'application/json', 'user-agent': UA, ...(rest.headers || {}) },
        signal: AbortSignal.timeout(60000),
      });
    } catch (err) {
      lastErr = err;
      if (attempt === attempts) break;
      const wait = retryDelayMs(attempt);
      console.warn(`  network error for ${url} (${err.message}) - retrying in ${Math.round(wait)}ms`);
      await sleep(wait);
      continue;
    }
    if (res.ok) return res;
    lastErr = new Error(`${res.status} ${res.statusText} for ${url}`);
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt === attempts) break;
    const wait = retryDelayMs(attempt, res.headers.get('retry-after'));
    console.warn(`  ${res.status} for ${url} - retrying in ${Math.round(wait / 1000)}s (attempt ${attempt}/${attempts})`);
    await sleep(wait);
  }
  throw lastErr;
}

async function fetchJson(url, init) {
  const res = await politeFetch(url, init);
  return res.json();
}

async function fetchText(url, init) {
  const res = await politeFetch(url, { ...init, headers: { accept: 'text/csv,text/plain,*/*', ...(init?.headers || {}) } });
  return res.text();
}

async function writeJson(name, data) {
  await mkdir(OUT, { recursive: true });
  await writeFile(new URL(name, OUT), JSON.stringify(data) + '\n');
  console.log(`wrote ${name}`);
}

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function onlyInsideWords(q, ...texts) {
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

function projectsUrl(dataset, params) {
  return canonicalUrl(`${BUDGET_API}/datasets/${dataset}/projects`, params);
}

async function allProjects(dataset, filters) {
  const first = await fetchJson(projectsUrl(dataset, { ...filters, limit: PAGE_SIZE, offset: 0 }));
  const total = Math.min(first.data.total, MAX_ROWS_PER_QUERY);
  const offsets = [];
  for (let o = PAGE_SIZE; o < total; o += PAGE_SIZE) offsets.push(o);
  const pages = [];
  // gentle batching to avoid hammering the API (runs once/day)
  for (let i = 0; i < offsets.length; i += 2) {
    const batch = offsets
      .slice(i, i + 2)
      .map((offset) => fetchJson(projectsUrl(dataset, { ...filters, limit: PAGE_SIZE, offset })));
    pages.push(...(await Promise.all(batch)));
  }
  return { first, rows: [first, ...pages].flatMap((p) => p.data.rows) };
}

async function syncScope() {
  console.log('sync: QC budget scope (HGAB 2027)...');
  const jobs = [
    ...QC_OFFICES.map((office) => ({ label: office, dataset: 'dpwh', params: { office } })),
    ...DATASETS.map((dataset) => ({ label: 'Quezon City', dataset, params: { q: 'Quezon City' }, region: 'NCR' })),
  ];
  const results = [];
  for (const j of jobs) {
    console.log(`  scope query: ${j.dataset} ${j.label}`);
    results.push(await allProjects(j.dataset, j.params));
  }
  const byKey = new Map();
  const disclaimers = new Map();
  const queries = [];
  let notice;
  for (const [i, job] of jobs.entries()) {
    const { first, rows: fetched } = results[i];
    notice ??= first.meta?.notice;
    for (const d of first.disclaimers ?? []) if (!disclaimers.has(d.id)) disclaimers.set(d.id, d);
    const isPlace = job.params.q !== undefined;
    const named = isPlace
      ? fetched.filter((r) => !onlyInsideWords(job.params.q, r.title, r.program, r.pap, r.region, r.office))
      : fetched;
    const rows = job.region ? named.filter((r) => r.region_key == null || r.region_key === job.region) : named;
    queries.push({ label: job.label, total: first.data.total, kept: rows.length });
    for (const row of rows) {
      const key = `${row.dataset}:${row.id}`;
      if (!byKey.has(key)) byKey.set(key, row);
    }
  }
  const projects = [...byKey.values()];
  const groups = Object.fromEntries(BRIDGE_GROUPS.map((g) => [g, { rows: 0, nep_php: 0, house_php: 0 }]));
  const summary = { projects, total: projects.length, nep: { rows: 0, php: 0 }, house: { rows: 0, php: 0 }, groups, unconfirmed: 0, byOffice: {}, disclaimers: [...disclaimers.values()], notice, queries };
  for (const r of projects) {
    if (r.nep_php != null) { summary.nep.rows += 1; summary.nep.php += r.nep_php; }
    if (r.house_php != null) { summary.house.rows += 1; summary.house.php += r.house_php; }
    if (r.held) summary.unconfirmed += 1;
    const g = summary.groups[r.bridge_group] ?? { rows: 0, nep_php: 0, house_php: 0 };
    g.rows += 1; g.nep_php += r.nep_php ?? 0; g.house_php += r.house_php ?? 0;
    summary.groups[r.bridge_group] = g;
    const office = r.office ?? 'Not listed under a district engineering office';
    summary.byOffice[office] = (summary.byOffice[office] ?? 0) + 1;
  }
  await writeJson('budget-qc-scope.json', { fetchedAt: new Date().toISOString(), source: BUDGET_API, ...summary });
}

async function syncDistricts() {
  console.log('sync: QC districts...');
  const env = await fetchJson(canonicalUrl(`${BUDGET_API}/districts`, { q: 'Quezon City', limit: 20 }));
  const DISTRICT_ORDER = ['1st District', '2nd District', '3rd District', '4th District', '5th District', '6th District'];
  const districts = env.data.districts
    .filter((d) => d.id.startsWith('leg:quezon-city:'))
    .sort((a, b) => DISTRICT_ORDER.indexOf(a.district_label) - DISTRICT_ORDER.indexOf(b.district_label))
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
  await writeJson('budget-qc-districts.json', { fetchedAt: new Date().toISOString(), source: BUDGET_API, items: districts });
}

async function syncNep() {
  console.log('sync: NEP NCR by department...');
  const env = await fetchJson(
    canonicalUrl('https://budget.bettergov.ph/api/v1/nep/2027/rollups/region', {
      code: 13,
      by: 'department',
      limit: 50,
    }),
  );
  const items = env.data
    .map((d) => ({ departmentId: d.department_id, department: d.department, count: d.count, amount: d.amount, baseAmount: d.base_amount, delta: d.delta, pct: d.pct }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);
  await writeJson('budget-nep-ncr.json', { fetchedAt: new Date().toISOString(), source: 'budget.bettergov.ph', items });
}

async function syncBicam() {
  console.log('sync: bicam summary + QC lines...');
  const env = await fetchJson(BICAM_API);
  const summary = {
    fetchedAt: new Date().toISOString(),
    source: BICAM_API,
    notice: env.meta?.notice ?? '',
    lastDecisionAt: env.data.decided?.last_decision_at ?? null,
    decidedLines: env.data.decided?.lines ?? 0,
    programmed: env.data.totals.programmed,
    unprogrammed: env.data.totals.unprogrammed,
    departments: (env.data.departments || []).map((d) => ({
      id: d.id, name: d.name, programmed: d.programmed, bicam_php: d.bicam_php,
      bicam_minus_house_php: d.bicam_minus_house_php, bicam_minus_senate_php: d.bicam_minus_senate_php, decided: d.decided,
    })),
  };
  await writeJson('budget-bicam-summary.json', summary);

  const BICAM_QC_DEPARTMENTS = ['department-of-public-works-and-highways', 'department-of-health', 'department-of-agriculture'];
  const batches = [];
  for (const dept of BICAM_QC_DEPARTMENTS) {
    const r = await fetchJson(
      canonicalUrl(`${BICAM_API}/departments/${dept}`, { decided: 'true', q: 'Quezon City', limit: 500 }),
    );
    const rows = Array.isArray(r.data?.rows) ? r.data.rows : [];
    for (const row of rows) batches.push({ ...row, departmentId: dept });
  }
  await writeJson('budget-bicam-qc-lines.json', { fetchedAt: new Date().toISOString(), source: BICAM_API, items: batches });
}

function meiliEscape(value) { return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
async function meiliSearch(index, body) {
  return fetchJson(`${PHILGEPS_HOST}/indexes/${index}/search`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${PHILGEPS_SEARCH_KEY}` },
    body: JSON.stringify(body),
  });
}

async function syncProcurement() {
  console.log('sync: procurement aggregate + leaderboard + recent...');
  const aggRaw = await meiliSearch('philgeps_organizations', { q: QC_ORG, limit: 20 });
  const aggHit = (aggRaw.hits || []).find((h) => h.organization_name === QC_ORG);
  const aggregate = aggHit
    ? { count: aggHit.count ?? 0, total: aggHit.total ?? 0, startDate: aggHit.start_date ?? null, endDate: aggHit.end_date ?? null }
    : { count: 0, total: 0, startDate: null, endDate: null };
  await writeJson('procurement-qc-aggregate.json', { fetchedAt: new Date().toISOString(), source: PHILGEPS_HOST, ...aggregate });

  const lbRaw = await meiliSearch('philgeps', { q: '', limit: 0, filter: [`organization_name = "${meiliEscape(QC_ORG)}"`], facets: ['awardee_name'] });
  const dist = lbRaw.facetDistribution?.awardee_name ?? {};
  const leaderboard = Object.entries(dist).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  await writeJson('procurement-qc-leaderboard.json', { fetchedAt: new Date().toISOString(), source: PHILGEPS_HOST, items: leaderboard });

  const recentRaw = await meiliSearch('philgeps', {
    q: '', limit: 50, offset: 0,
    filter: [`organization_name = "${meiliEscape(QC_ORG)}"`],
    sort: ['award_date:desc'],
    facets: ['business_category'],
    attributesToRetrieve: ['id','reference_id','contract_no','award_title','notice_title','awardee_name','area_of_delivery','business_category','contract_amount','award_date','award_status'],
  });
  const cats = recentRaw.facetDistribution?.business_category ?? {};
  const mapHit = (h) => {
    const amt = typeof h.contract_amount === 'string' ? Number(h.contract_amount) : h.contract_amount;
    return { id: h.id, referenceId: h.reference_id ?? '', contractNo: h.contract_no ?? '', awardTitle: h.award_title ?? '', noticeTitle: h.notice_title ?? '', awardee: h.awardee_name ?? '', area: h.area_of_delivery ?? '', category: h.business_category ?? '', amount: typeof amt === 'number' && Number.isFinite(amt) ? amt : null, date: h.award_date ?? null, status: h.award_status ?? '' };
  };
  await writeJson('procurement-qc-recent.json', {
    fetchedAt: new Date().toISOString(), source: PHILGEPS_HOST,
    estimatedTotal: recentRaw.estimatedTotalHits ?? (recentRaw.hits || []).length,
    categories: Object.entries(cats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    hits: (recentRaw.hits || []).map(mapHit),
  });
}

async function syncBirCollections() {
  console.log('sync: BIR QC collections...');
  const MONTHS = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
  function parseCsvLine(line) {
    const out = []; let cur = ''; let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
        else if (ch === '"') inQuotes = false; else cur += ch;
      } else if (ch === '"') inQuotes = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur); return out;
  }
  function qcRowFromCsv(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return null;
    const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
    const regionIdx = header.findIndex((h) => h.startsWith('region'));
    const partIdx = header.findIndex((h) => h === 'particulars');
    if (regionIdx < 0 || partIdx < 0) return null;
    const monthIdx = MONTHS.map((m) => header.findIndex((h) => h === m.toLowerCase()));
    if (monthIdx.some((i) => i < 0)) return null;
    for (const line of lines.slice(1)) {
      const cols = parseCsvLine(line);
      const region = (cols[regionIdx] ?? '').trim().toLowerCase();
      const part = (cols[partIdx] ?? '').trim().toLowerCase();
      if (part === 'quezon city' && region.includes('national capital')) {
        return monthIdx.map((i) => { const v = Number((cols[i] ?? '0').replace(/[^0-9.\-]/g, '')); return Number.isFinite(v) ? v : 0; });
      }
    }
    return null;
  }
  async function fetchYearCsv(url, year) {
    try {
      const monthly = qcRowFromCsv(await fetchText(url));
      return monthly && monthly.length === 12 ? { year, monthlyMillionPhp: monthly } : null;
    } catch {
      return null;
    }
  }
  const tryYears = async (sources) => {
    const years = [];
    for (const s of sources) { try { const y = await fetchYearCsv(s.url, s.year); if (y) years.push(y); } catch { /* next */ } }
    years.sort((a, b) => a.year - b.year); return years;
  };
  let years = [];
  try {
    const json = await fetchJson(
      canonicalUrl('https://data.bettergov.ph/api/v1/resources', { dataset_id: 20, limit: 100 }),
    );
    const sources = (json.data ?? [])
      .filter((r) => /^\d{4} BIR Tax Collection$/.test((r.name ?? '').trim()) && r.download_url)
      .map((r) => ({ year: Number((r.name ?? '').slice(0, 4)), url: r.download_url }));
    years = await tryYears(sources);
  } catch { /* fall through */ }
  if (years.length < 3) {
    const HF = (year) => `https://huggingface.co/datasets/bettergovph/bir-tax-collection/resolve/main/${year}_bir_collection.csv?download=true`;
    const direct = await tryYears([2020,2021,2022,2023,2024].map((year) => ({ year, url: HF(year) })));
    if (direct.length >= years.length) years = direct;
  }
  if (years.length < 3) throw new Error('BIR collections sync produced too few years; refusing to overwrite snapshot');
  await writeJson('bir-qc-collections.json', { fetchedAt: new Date().toISOString(), source: 'data.bettergov.ph dataset 20', years });
}

async function syncWeather() {
  console.log('sync: weather...');
  const url = canonicalUrl('https://api.open-meteo.com/v1/forecast', {
    latitude: 14.6509,
    longitude: 121.0486,
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'Asia/Manila',
    forecast_days: 7,
  });
  const j = await fetchJson(url);
  const label = (code) => {
    if (code === 0) return 'Clear'; if (code <= 2) return 'Partly cloudy'; if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Foggy'; if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 65) return 'Rain'; if (code >= 66 && code <= 67) return 'Freezing rain';
    if (code >= 71 && code <= 77) return 'Snow'; if (code >= 80 && code <= 82) return 'Rain showers';
    if (code >= 95) return 'Thunderstorm'; return '—';
  };
  const data = {
    fetchedAt: new Date().toISOString(),
    source: 'open-meteo.com',
    tempC: j.current.temperature_2m,
    humidity: j.current.relative_humidity_2m,
    windKmh: j.current.wind_speed_10m,
    label: label(j.current.weather_code),
    daily: j.daily.time.map((date, i) => ({ date, maxC: j.daily.temperature_2m_max[i], minC: j.daily.temperature_2m_min[i], label: label(j.daily.weather_code[i]) })),
  };
  await writeJson('weather-qc.json', data);
}

async function syncForex() {
  console.log('sync: forex USD/PHP...');
  const j = await fetchJson('https://open.er-api.com/v6/latest/USD');
  const rate = j.rates?.PHP;
  if (typeof rate !== 'number') throw new Error('PHP rate missing');
  await writeJson('forex-usd-php.json', { fetchedAt: new Date().toISOString(), source: 'open.er-api.com', rate, updated: j.time_last_update_utc ?? '' });
}

async function syncHearings() {
  console.log('sync: QC hearings search (default Budget view)...');
  const env = await fetchJson(canonicalUrl(HEARINGS_API, { q: 'Quezon City', limit: 10, offset: 0 }));
  const items = (env.data ?? []).map((d) => ({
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
  }));
  await writeJson('budget-hearings-qc.json', {
    fetchedAt: new Date().toISOString(),
    source: HEARINGS_API,
    returned: items.length,
    items,
  });
}

async function main() {
  const allTasks = [
    ['scope', syncScope],
    ['districts', syncDistricts],
    ['hearings', syncHearings],
    ['nep', syncNep],
    ['bicam', syncBicam],
    ['procurement', syncProcurement],
    ['bir', syncBirCollections],
    ['weather', syncWeather],
    ['forex', syncForex],
  ];
  // Optional: --only=hearings,scope (skips the rest) for targeted refreshes.
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean) : null;
  const tasks = only ? allTasks.filter(([name]) => only.includes(name)) : allTasks;
  const failed = [];
  for (const [name, fn] of tasks) {
    try { await fn(); }
    catch (err) { console.error(`FAILED ${name}: ${err.message}`); failed.push(name); }
  }
  console.log(`HTTP requests this run: ${requestCount} (BetterGovPH/HF: ${bettergovRequestCount})`);
  if (failed.length) {
    console.error(`Sync finished with failures: ${failed.join(', ')}`);
    process.exit(1);
  }
  console.log('All BetterGovPH/external snapshots synced.');
}

main().catch((err) => { console.error(err); process.exit(1); });
