import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconSearch } from '../components/icons';
import { downloadCsv } from '../lib/csv';
import { searchProcurement } from '../lib/api';
import { formatDate, loadIssuancesPayload, loadPagesPayload, type QcIssuanceRow } from '../lib/qcContent';
import { loadCouncilPayload } from '../lib/qcCouncil';
import { useAsync } from '../lib/useAsync';

/**
 * Public Notices — fact-checked board, NOT a mirror of quezoncity.gov.ph.
 *
 * Listing rows come from the portal's synced snapshot of the LGU's public
 * notice listing pages (procurement categories only — legislative listing
 * pages load via JS on the LGU site and are not in the snapshot). Each
 * notice is checked for:
 *  - deadline status (open/closed) computed from the date in the title,
 *  - date-consistency flags (deadline before posting, duplicate titles),
 *  - bid-bulletin cross-references (bulletin opening dates vs ITB deadlines),
 *  - a live PhilGEPS latest-awards cross-check (latest 15 CITY OF QUEZON awards,
 *    each flagged for a project-title match in the checked QC listings; QC
 *    listings are batch posts, so non-matches are labeled as not verifiable
 *    from listing titles, never as proof of non-posting),
 *  - an "Other official posting sources" section (PhilGEPS, DILG FDPP,
 *    Official Gazette) so notices absent from the QC site can still be
 *    traced in the national posting systems.
 * Official text and downloadable bidding documents stay on the LGU post page.
 */

type NoticeCategory = 'Goods & Services' | 'Infrastructure' | 'Consultancy' | 'Bid Bulletins';

interface NoticeRow {
  key: string;
  title: string;
  url: string;
  category: NoticeCategory;
  posted: string | null;
  deadline: string | null;
}

const CATEGORY_SOURCES: Array<{ path: string; label: NoticeCategory }> = [
  { path: '/public-notices/goods-and-services/', label: 'Goods & Services' },
  { path: '/public-notices/infrastructure/', label: 'Infrastructure' },
  { path: '/public-notices/consultancy-services/', label: 'Consultancy' },
  { path: '/public-notices/bid-bulletin/', label: 'Bid Bulletins' },
];

const MONTHS: Record<string, number> = {
  JANUARY: 0, FEBRUARY: 1, MARCH: 2, APRIL: 3, MAY: 4, JUNE: 5,
  JULY: 6, AUGUST: 7, SEPTEMBER: 8, OCTOBER: 9, NOVEMBER: 10, DECEMBER: 11,
};

function parseTitleDeadline(title: string): Date | null {
  const m = title.toUpperCase().match(
    /\((JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+(\d{1,2}),?\s+(\d{4})/,
  );
  if (!m) return null;
  return new Date(Number(m[3]), MONTHS[m[1]], Number(m[2]));
}

function parsePostedDate(text: string | null): Date | null {
  if (!text) return null;
  const d = new Date(text.trim());
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Local yyyy-mm-dd (toISOString would shift UTC+8 midnights back a day). */
function isoLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function normForMatch(s: string): string {
  return s
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Listing-surface check only: does an award's project title (or its
 * reference-style code token) appear in any QC listing title/URL in the
 * snapshot? QC listings are batch posts with generic titles, so a
 * non-match is NOT proof the notice was never posted — it means the title
 * is not verifiable from the checked listings surface.
 */
function awardTitleInListings(
  candidates: Array<string | undefined>,
  corpusNorm: string[],
): boolean {
  const normCands = candidates
    .map((c) => (c ? normForMatch(c) : ''))
    .filter((c) => c.length >= 12);
  if (normCands.length === 0) return false;
  return normCands.some((c) => corpusNorm.some((entry) => entry.includes(c) || (c.length >= 24 && c.includes(entry) && entry.length >= 24)));
}

function extractNotices(html: string, category: NoticeCategory): NoticeRow[] {
  if (typeof document === 'undefined') return [];
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rows: NoticeRow[] = [];
  doc.querySelectorAll('a[href*="/public-notice/"]').forEach((a) => {
    const url = a.getAttribute('href') ?? '';
    const title = (a.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!title || !url) return;
    const tr = a.closest('tr');
    const cells = tr ? [...tr.querySelectorAll('td')] : [];
    const postedText = cells[1]?.textContent?.trim() ?? null;
    rows.push({
      key: `${category}|${url}`,
      title,
      url,
      category,
      posted: postedText,
      deadline: null,
    });
  });
  return rows;
}

const ISSUANCE_TYPES: Array<'All' | QcIssuanceRow['type']> = [
  'All',
  'Executive Order',
  'Memorandum Circular',
  'Ordinance',
  'Resolution',
  'Annual Report',
  'Transparency Report',
];

function termLabel(term: string): string {
  return term
    .replace(/^res-/, '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseIssuanceNumber(title: string, type: QcIssuanceRow['type']): { num: string; year: string } | null {
  const patterns: RegExp[] =
    type === 'Executive Order'
      ? [/Executive Order No\.?\s*(\d+)[,:]?\s*(?:Series of|S-?)\s*(\d{4})/i]
      : type === 'Memorandum Circular'
        ? [/MC No\.?\s*(\d+)[,:]?\s*S-(\d{4})/i]
        : type === 'Ordinance' || type === 'Resolution'
          ? [/SP-(\d+)\s*,?\s*S-(\d{4})/i, /Resolution No\.?\s*(\d+)\s*,?\s*S-(\d{4})/i]
          : [];
  for (const re of patterns) {
    const m = title.match(re);
    if (m) return { num: m[1], year: m[2] };
  }
  return null;
}

function spKey(num: string, year: string): string {
  return `SP${num}-${year}`;
}

function IssuancesSection() {
  const issuances = useAsync(loadIssuancesPayload);
  const council = useAsync(loadCouncilPayload);
  const [type, setType] = useState<(typeof ISSUANCE_TYPES)[number]>('All');
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(100);
  useEffect(() => {
    setShown(100);
  }, [type, term, query]);

  const items = issuances.data?.items ?? [];
  const termsForType = useMemo(() => {
    const set = new Set<string>();
    for (const it of items) {
      if (type === 'All' || it.type === type) set.add(it.term);
    }
    return [...set].sort();
  }, [items, type]);

  const councilSpKeys = useMemo(() => {
    const set = new Set<string>();
    for (const c of council.data?.councilors ?? []) {
      for (const m of [...c.ordinances, ...c.resolutions]) {
        const mm = m.number.toUpperCase().match(/SP-(\d+)\s*,?\s*S-(\d{4})/);
        if (mm) set.add(spKey(mm[1], mm[2]));
      }
    }
    return set;
  }, [council.data]);

  const enriched = useMemo(() => {
    const today = startOfDay(new Date());
    const keyCounts = new Map<string, number>();
    for (const it of items) {
      const parsed = parseIssuanceNumber(it.title, it.type);
      if (parsed) {
        const k = `${it.type}|${parsed.num}|${parsed.year}`;
        keyCounts.set(k, (keyCounts.get(k) ?? 0) + 1);
      }
    }
    return items.map((it) => {
      const parsed = parseIssuanceNumber(it.title, it.type);
      const dateObj = it.date ? parsePostedDate(it.date) : null;
      const flags: string[] = [];
      if (parsed && dateObj && Number(parsed.year) !== dateObj.getFullYear()) {
        flags.push(`Series year (${parsed.year}) differs from posted date — verify on LGU post`);
      }
      if (parsed && (keyCounts.get(`${it.type}|${parsed.num}|${parsed.year}`) ?? 0) > 1) {
        flags.push('Duplicate number in listings');
      }
      if (dateObj && startOfDay(dateObj) > today) {
        flags.push('Future-dated — verify on LGU post');
      }
      const inCouncilListing =
        (it.type === 'Ordinance' || it.type === 'Resolution') &&
        parsed != null &&
        councilSpKeys.has(spKey(parsed.num, parsed.year));
      return { ...it, parsed, flags, inCouncilListing };
    });
  }, [items, councilSpKeys]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter(
      (it) =>
        (type === 'All' || it.type === type) &&
        (!term || it.term === term) &&
        (!q || it.title.toLowerCase().includes(q)),
    );
  }, [enriched, type, term, query]);
  const visible = filtered.slice(0, shown);

  return (
    <section aria-labelledby="issuances-heading">
      <h2 id="issuances-heading" className="page-h2">
        Legislative issuances — executive orders, ordinances, resolutions, circulars
      </h2>
      <p className="page-lede">
        Legislative issuances from the official QC listing endpoint, with number/date
        consistency checks and council-directory cross-references. Official PDFs and full
        texts are on the linked LGU post pages.
      </p>
      <p className="stat-note">
        Checks: series year in the title compared with the posted date; duplicate numbers
        flagged; SP numbers matched against the council authored listings in this portal. A
        non-match is neutral — older council terms are outside the current council sync.
        Snapshot synced {issuances.data ? formatDate(issuances.data.fetchedAt) : '…'} ·{' '}
        {items.length.toLocaleString('en-PH')} issuances.
      </p>

      {issuances.loading && <p aria-busy="true">Loading legislative issuances…</p>}
      {issuances.error && (
        <p className="stat-note" role="alert">
          Issuances unavailable right now ({issuances.error}).{' '}
          <button type="button" className="linklike" onClick={issuances.retry}>
            Try again
          </button>
        </p>
      )}

      {issuances.data && (
        <>
          <div className="chip-row" role="group" aria-label="Filter issuances by type">
            {ISSUANCE_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                className="chip-btn"
                aria-pressed={type === t}
                onClick={() => {
                  setType(t);
                  setTerm('');
                }}
              >
                {t === 'All' ? 'All types' : `${t}s`}
              </button>
            ))}
          </div>
          <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
            <label className="visually-hidden" htmlFor="issuance-search">
              Search issuances
            </label>
            <span className="finder-icon finder-icon-dark" aria-hidden="true">
              <IconSearch size={20} />
            </span>
            <input
              id="issuance-search"
              className="input toolbar-input"
              type="search"
              placeholder="Search — try “SP-3515”, “Executive Order No. 42”, “suspension”…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          {termsForType.length > 1 && (
            <div className="bir-field" style={{ maxWidth: '18rem' }}>
              <label htmlFor="issuance-term">Council / term</label>
              <select
                id="issuance-term"
                className="input"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              >
                <option value="">All terms</option>
                {termsForType.map((t) => (
                  <option key={t} value={t}>
                    {termLabel(t)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <p className="result-count" aria-live="polite">
            {filtered.length.toLocaleString('en-PH')} issuances · showing {visible.length}
          </p>

          {visible.length > 0 ? (
            <div className="table-wrap">
              <table className="data-table">
                <caption>QC legislative issuances with number/date checks and council cross-reference</caption>
                <thead>
                  <tr>
                    <th scope="col">Issuance (LGU post)</th>
                    <th scope="col">Type / term</th>
                    <th scope="col">Date</th>
                    <th scope="col">Checks</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((it) => (
                    <tr key={`${it.type}|${it.term}|${it.url ?? it.title}`}>
                      <th scope="row">
                        {it.url ? (
                          <a href={it.url} target="_blank" rel="noreferrer">
                            {it.title} <IconExternal size={14} />
                          </a>
                        ) : (
                          it.title
                        )}
                      </th>
                      <td>
                        {it.type}
                        <br />
                        <span className="stat-note">{termLabel(it.term)}</span>
                      </td>
                      <td>{formatDate(it.date)}</td>
                      <td>
                        {it.inCouncilListing && (
                          <span>
                            <strong>In council directory</strong> (authored listing)
                            <br />
                          </span>
                        )}
                        {it.flags.length === 0 && !it.inCouncilListing && (
                          <span className="stat-note">Number/date consistent</span>
                        )}
                        {it.flags.map((f) => (
                          <span key={f}>
                            <span className="stat-note">⚠ {f}</span>
                            <br />
                          </span>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <h2>Walang issuances na tumugma</h2>
              <p>Try a different search, type, or term.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuery('');
                  setType('All');
                  setTerm('');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          {filtered.length > shown && (
            <p style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShown((s) => s + 100)}>
                Show more issuances ({(filtered.length - shown).toLocaleString('en-PH')} more)
              </button>
            </p>
          )}
          <p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadCsv(
                  'qc-legislative-issuances-checked.csv',
                  ['type', 'term', 'title', 'date', 'number', 'series_year', 'in_council_directory', 'check_flags', 'lgu_url'],
                  filtered.map((it) => [
                    it.type,
                    it.term,
                    it.title,
                    it.date ?? '',
                    it.parsed?.num ?? '',
                    it.parsed?.year ?? '',
                    it.inCouncilListing ? 'yes' : '',
                    it.flags.join('; '),
                    it.url ?? '',
                  ]),
                )
              }
            >
              Download issuances (CSV)
            </button>
          </p>
        </>
      )}
    </section>
  );
}

export function PublicNoticesPage() {
  const pages = useAsync(loadPagesPayload);
  const philgeps = useAsync(() => searchProcurement({ sort: 'date-desc', limit: 15 }));
  const [category, setCategory] = useState<'All' | NoticeCategory>('All');
  const [status, setStatus] = useState<'All' | 'Open' | 'Closed' | 'No deadline'>('All');
  const [query, setQuery] = useState('');

  const notices = useMemo<NoticeRow[]>(() => {
    if (!pages.data) return [];
    const byPath = new Map(pages.data.items.map((p) => [p.path, p]));
    const all: NoticeRow[] = [];
    for (const src of CATEGORY_SOURCES) {
      const page = byPath.get(src.path);
      if (page?.html) all.push(...extractNotices(page.html, src.label));
    }
    // De-duplicate by URL (listings overlap across categories rarely).
    const seen = new Set<string>();
    return all.filter((n) => {
      if (seen.has(n.url)) return false;
      seen.add(n.url);
      return true;
    });
  }, [pages.data]);

  const enriched = useMemo(() => {
    const today = startOfDay(new Date());
    const titleCounts = new Map<string, number>();
    for (const n of notices) {
      const k = n.title.toUpperCase();
      titleCounts.set(k, (titleCounts.get(k) ?? 0) + 1);
    }
    // Bid-bulletin opening dates, for cross-referencing ITB deadlines.
    const bulletinDates = new Set<number>();
    for (const n of notices) {
      if (n.category === 'Bid Bulletins') {
        const d = parseTitleDeadline(n.title);
        if (d) bulletinDates.add(startOfDay(d));
      }
    }
    return notices.map((n) => {
      const postedDate = parsePostedDate(n.posted);
      const deadlineDate = parseTitleDeadline(n.title);
      const flags: string[] = [];
      if (postedDate && deadlineDate && startOfDay(deadlineDate) < startOfDay(postedDate)) {
        flags.push('Deadline is before the posting date — verify on the LGU post');
      }
      if ((titleCounts.get(n.title.toUpperCase()) ?? 0) > 1) {
        flags.push('Duplicate title in listings');
      }
      const hasBulletin =
        n.category !== 'Bid Bulletins' &&
        deadlineDate != null &&
        bulletinDates.has(startOfDay(deadlineDate));
      const st: 'Open' | 'Closed' | 'No deadline' = !deadlineDate
        ? 'No deadline'
        : startOfDay(deadlineDate) >= today
          ? 'Open'
          : 'Closed';
      return { ...n, postedDate, deadlineDate, flags, hasBulletin, status: st };
    });
  }, [notices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.filter(
      (n) =>
        (category === 'All' || n.category === category) &&
        (status === 'All' || n.status === status) &&
        (!q || n.title.toLowerCase().includes(q)),
    );
  }, [enriched, category, status, query]);

  const counts = useMemo(() => {
    const c = { total: enriched.length, open: 0, closed: 0, noDeadline: 0 };
    for (const n of enriched) {
      if (n.status === 'Open') c.open += 1;
      else if (n.status === 'Closed') c.closed += 1;
      else c.noDeadline += 1;
    }
    return c;
  }, [enriched]);

  const awardRows = useMemo(() => {
    if (!philgeps.data) return [];
    const corpus = notices.map((n) => normForMatch(`${n.title} ${n.url}`));
    return philgeps.data.hits.map((h) => ({
      ...h,
      inListings: awardTitleInListings([h.noticeTitle, h.awardTitle], corpus),
    }));
  }, [philgeps.data, notices]);
  const awardGapCount = awardRows.filter((h) => !h.inListings).length;

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Transparency · Public Notices</p>
        <h1>Public Notices</h1>
        <p className="page-lede">
          Procurement notices and bid bulletins from official QC listings, with computed
          deadline status, date-consistency flags, bid-bulletin cross-references, and a
          PhilGEPS latest-awards cross-check. Official texts and downloadable bidding
          documents remain on the linked LGU post pages.
        </p>
        <p className="stat-note">
          Verification basis: deadline/opening dates are read from listing titles and status
          is computed against the current date. Date inconsistencies and duplicate titles are
          flagged. Bid bulletins are cross-referenced by opening date. PhilGEPS awards are
          published after bid opening; award titles are checked against the QC listing titles
          in this snapshot — QC listings use batch titles, so a non-match only means the project
          title does not appear in the checked listing titles (project names inside the linked
          LGU posts are outside this snapshot); verify in PhilGEPS. Listing snapshot synced{' '}
          {pages.data ? formatDate(pages.data.fetchedAt) : '…'}.
        </p>

        <div className="stat-grid" aria-label="Notice counts">
          <div className="stat-card">
            <span className="stat-value">{counts.total}</span>
            <span className="stat-label">Notices in snapshot</span>
            <span className="stat-note">latest listing page per category</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.open}</span>
            <span className="stat-label">Open (deadline not passed)</span>
            <span className="stat-note">based on title date</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.closed}</span>
            <span className="stat-label">Closed</span>
            <span className="stat-note">deadline in the past</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.noDeadline}</span>
            <span className="stat-label">No deadline in title</span>
            <span className="stat-note">no date in listing title</span>
          </div>
        </div>

        {pages.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading public notices">
            <span className="visually-hidden">Loading public notices…</span>
          </div>
        )}
        {pages.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Public notices unavailable right now.</strong> {pages.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={pages.retry}>
              Try again
            </button>
          </div>
        )}

        {pages.data && (
          <>
            <div className="chip-row" role="group" aria-label="Filter by category">
              {(['All', 'Goods & Services', 'Infrastructure', 'Consultancy', 'Bid Bulletins'] as const).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    className="chip-btn"
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ),
              )}
            </div>
            <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
              <label className="visually-hidden" htmlFor="notice-search">
                Search notices
              </label>
              <span className="finder-icon finder-icon-dark" aria-hidden="true">
                <IconSearch size={20} />
              </span>
              <input
                id="notice-search"
                className="input toolbar-input"
                type="search"
                placeholder="Search notices — try “invitation to bid”, “quotation”, “bulletin”…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
            <div className="bir-field" style={{ maxWidth: '16rem' }}>
              <label htmlFor="notice-status">Status</label>
              <select
                id="notice-status"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="All">All statuses</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="No deadline">No deadline in title</option>
              </select>
            </div>
            <p className="result-count" aria-live="polite">
              {filtered.length} notices shown
            </p>

            {filtered.length > 0 ? (
              <div className="table-wrap">
                <table className="data-table">
                  <caption>QC procurement notices with computed deadline status and check flags</caption>
                  <thead>
                    <tr>
                      <th scope="col">Notice (LGU post)</th>
                      <th scope="col">Category</th>
                      <th scope="col">Posted</th>
                      <th scope="col">Deadline / opening</th>
                      <th scope="col">Status &amp; checks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((n) => (
                      <tr key={n.key}>
                        <th scope="row">
                          <a href={n.url} target="_blank" rel="noreferrer">
                            {n.title} <IconExternal size={14} />
                          </a>
                        </th>
                        <td>{n.category}</td>
                        <td>{n.posted ?? '—'}</td>
                        <td>{n.deadlineDate ? formatDate(n.deadlineDate.toISOString()) : '—'}</td>
                        <td>
                          <strong>
                            {n.status === 'Open' ? 'Open' : n.status === 'Closed' ? 'Closed' : 'No deadline'}
                          </strong>
                          {n.hasBulletin && (
                            <>
                              <br />
                              <span className="stat-note">Has bid bulletin/rescheduling for this opening date in listings</span>
                            </>
                          )}
                          {n.flags.map((f) => (
                            <span key={f}>
                              <br />
                              <span className="stat-note">⚠ {f}</span>
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <h2>Walang notices na tumugma</h2>
                <p>Try a different search, category, or status.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setStatus('All');
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}

            <p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  downloadCsv(
                    'qc-public-notices-checked.csv',
                    ['title', 'lgu_url', 'category', 'posted', 'deadline', 'status', 'check_flags'],
                    filtered.map((n) => [
                      n.title,
                      n.url,
                      n.category,
                      n.posted ?? '',
                      n.deadlineDate ? isoLocal(n.deadlineDate) : '',
                      n.status,
                      [
                        ...n.flags,
                        n.hasBulletin ? 'Has bid bulletin/rescheduling for this opening date' : '',
                      ]
                        .filter(Boolean)
                        .join('; '),
                    ]),
                  )
                }
              >
                Download notices (CSV)
              </button>
            </p>
          </>
        )}

        <h2 className="page-h2">Cross-check: latest PhilGEPS awards (CITY OF QUEZON)</h2>
        <p className="page-lede">
          Latest PhilGEPS awards for CITY OF QUEZON (live via BetterGov transparency search) —
          the national posting system, independent of the QC website. Each award title is
          checked against the QC listing titles in this snapshot.
        </p>
        {philgeps.data && (
          <p className="stat-note">
            {awardGapCount} of {awardRows.length} latest awards have no matching project title
            in the QC listings checked (first listing page per category, snapshot synced{' '}
            {pages.data ? formatDate(pages.data.fetchedAt) : '…'}). QC listing titles are batch
            titles (“Invitation to Bid as of …”); project names are inside the linked LGU posts,
            which this snapshot does not include — so “no match” means not verifiable from the
            listing titles checked, not proof of non-posting. Check the PhilGEPS record.
          </p>
        )}
        {philgeps.loading && <p aria-busy="true">Loading latest PhilGEPS awards…</p>}
        {philgeps.error && (
          <p className="stat-note" role="alert">
            PhilGEPS check unavailable right now ({philgeps.error}).{' '}
            <Link to="/procurement">Open the Procurement page</Link> to retry/search.
          </p>
        )}
        {philgeps.data && (
          <div className="table-wrap">
            <table className="data-table">
              <caption>Most recent PhilGEPS awards for CITY OF QUEZON</caption>
              <thead>
                <tr>
                  <th scope="col">Award</th>
                  <th scope="col">Awardee</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Award date</th>
                  <th scope="col">In QC listings snapshot?</th>
                </tr>
              </thead>
              <tbody>
                {awardRows.map((h) => (
                  <tr key={h.id}>
                    <th scope="row">{h.awardTitle || h.noticeTitle || '—'}</th>
                    <td>{h.awardee || '—'}</td>
                    <td>{h.amount != null ? `₱${h.amount.toLocaleString('en-PH')}` : '—'}</td>
                    <td>{formatDate(h.date)}</td>
                    <td>
                      {h.inListings ? 'Title match found' : 'No title match in checked listings'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p>
          <Link to="/procurement" className="btn btn-outline">
            Search all QC contracts on the Procurement page
          </Link>
        </p>

        <h2 className="page-h2">Other official posting sources</h2>
        <p className="page-lede">
          Notices for Quezon City are not posted only on quezoncity.gov.ph. Posting in these
          national systems is required regardless of what the city website shows — a notice
          missing from the listings above may still be on record in one of these sources.
        </p>
        <div className="cards">
          <article className="card">
            <p className="card-office">PhilGEPS</p>
            <h3>Philippine Government Electronic Procurement System</h3>
            <p className="card-desc">
              The national posting system for bid opportunities and awards (RA 12009). Search
              CITY OF QUEZON records via BetterGov Transparency or the official PhilGEPS site.
            </p>
            <a
              className="card-link"
              href="https://transparency.bettergov.ph/organizations/CITY%20OF%20QUEZON"
              target="_blank"
              rel="noreferrer"
            >
              QC records on BetterGov Transparency <IconExternal size={16} />
            </a>
          </article>
          <article className="card">
            <p className="card-office">DILG FDPP</p>
            <h3>Full Disclosure Policy Portal</h3>
            <p className="card-desc">
              Monthly LGU postings hosted by the Department of the Interior and Local Government
              — budget utilization, procurement awards, and other required disclosures for
              Quezon City.
            </p>
            <a
              className="card-link"
              href="https://fdpp.dilg.gov.ph/"
              target="_blank"
              rel="noreferrer"
            >
              fdpp.dilg.gov.ph <IconExternal size={16} />
            </a>
          </article>
          <article className="card">
            <p className="card-office">Official Gazette</p>
            <h3>Official Gazette of the Republic</h3>
            <p className="card-desc">
              National laws, proclamations, and issuances affecting local governments, published
              through the Official Gazette.
            </p>
            <a
              className="card-link"
              href="https://www.officialgazette.gov.ph/"
              target="_blank"
              rel="noreferrer"
            >
              officialgazette.gov.ph <IconExternal size={16} />
            </a>
          </article>
        </div>

        <IssuancesSection />

        <p className="stat-note">
          Listings source: Quezon City Government public notices (snapshot synced{' '}
          {pages.data ? formatDate(pages.data.fetchedAt) : '…'}). Notice PDFs are not
          republished here; deadlines, requirements, and project details are on the LGU post
          and in PhilGEPS/BAC notices.
        </p>
      </div>
    </div>
  );
}
