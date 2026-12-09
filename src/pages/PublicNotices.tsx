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
 * pages load via JS on the LGU site and are not in the snapshot). For each
 * notice we add checks the LGU page itself does not make:
 *  - deadline status (open/closed) computed from the date in the title,
 *  - date-consistency flags (deadline before posting, duplicate titles),
 *  - bid-bulletin cross-references (bulletin opening dates vs ITB deadlines),
 *  - a live PhilGEPS latest-awards cross-check panel (awards publish after
 *    bid opening; generic listing titles are never auto-matched to awards).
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
        Hindi ito mirror: ang listings ay kinukuha namin direkta sa LGU DataTables endpoint
        (admin-ajax) at sinisuri — number/series-year consistency, duplicates, future dates —
        at ang ordinances/resolutions ay kina-cross-check sa council directory ng portal na
        ito (authored listings ng ika-23 Konseho). Ang opisyal na PDF/full text ay nasa LGU
        post page ng bawat issuance.
      </p>
      <p className="stat-note">
        <strong>Paano namin fina-fact-check:</strong> (1) Ang “Series of YYYY” sa titulo ay
        inihahambing sa posted date — naka-flag kung hindi magtugma. (2) Duplicate numbers sa
        listings ay naka-flag. (3) SP numbers ng ordinances/resolutions ay hinahanap sa council
        authored listings ng portal; ang match ay badge na “In council directory”, ang hindi
        match ay neutral lang (maraming lumang terms ay hindi sakop ng kasalukuyang council sync).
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
              <h2>No issuances match</h2>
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
              Download checked issuances (CSV) — free for public reuse with attribution to quezoncity.gov.ph
            </button>
          </p>
        </>
      )}
    </section>
  );
}

export function PublicNoticesPage() {
  const pages = useAsync(loadPagesPayload);
  const philgeps = useAsync(() => searchProcurement({ sort: 'date-desc', limit: 5 }));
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

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Transparency · Public Notices</p>
        <h1>Public Notices — Checked, Not Mirrored</h1>
        <p className="page-lede">
          Ito ang board ng mga pampublikong abiso ng Quezon City (procurement notices at bid
          bulletins), pero <strong>hindi ito mirror ng LGU page</strong>: bawat listing ay
          sinuri namin — deadline status (bukas o sarado na), date consistency, duplicates,
          at cross-reference sa bid bulletins — at inihambing sa PhilGEPS awards. Ang opisyal
          na teksto at downloadable bidding documents ay nananatili sa LGU post page; dito
          makikita ang verdict ng checks.
        </p>
        <p className="stat-note">
          <strong>Paano namin fina-fact-check (methodology):</strong> (1) Deadline/opening date
          ay kinukuha sa petsang nakalagay sa titulo ng LGU listing; “Open” kung ang petsa ay
          ngayon o sa hinaharap. (2) Iwinawarningan namin kung ang deadline ay bago pa ang
          posting date, o kung may kaparehong titulo. (3) Ang bid bulletins na may opening
          date na tumutugma sa ITB deadline ay naka-flag bilang cross-reference. (4) Sa
          PhilGEPS, awards ay nalalathala <em>pagkatapos</em> ng opening — hindi namin
          awtomatikong itinutugma ang generic na listing titles sa awards; sa halip ay
          ipinapakita namin ang pinakabagong PhilGEPS awards ng CITY OF QUEZON sa ibaba para
          ikaw ang magsuri. Listing snapshot synced{' '}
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
            <span className="stat-note">mostly bid bulletins — check LGU post</span>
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
                <h2>No notices match</h2>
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
                      n.deadlineDate ? n.deadlineDate.toISOString().slice(0, 10) : '',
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
                Download checked notices (CSV) — free for public reuse with attribution to quezoncity.gov.ph
              </button>
            </p>
          </>
        )}

        <h2 className="page-h2">Cross-check: latest PhilGEPS awards (CITY OF QUEZON)</h2>
        <p className="page-lede">
          Live from PhilGEPS via BetterGov transparency search. Awards are published after bid
          opening, so a closed notice above should eventually have a matching award here —
          match by project name inside the notice&apos;s downloadable bidding documents (on the
          LGU post), not by the generic listing title.
        </p>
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
                </tr>
              </thead>
              <tbody>
                {philgeps.data.hits.map((h) => (
                  <tr key={h.id}>
                    <th scope="row">{h.awardTitle || h.noticeTitle || '—'}</th>
                    <td>{h.awardee || '—'}</td>
                    <td>{h.amount != null ? `₱${h.amount.toLocaleString('en-PH')}` : '—'}</td>
                    <td>{formatDate(h.date)}</td>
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

        <IssuancesSection />

        <p className="stat-note">
          Source ng listings: Quezon City Government public notices (snapshot synced{' '}
          {pages.data ? formatDate(pages.data.fetchedAt) : '…'}). Ang portal na ito ay hindi
          nagre-republish ng notice PDFs — laging i-verify ang deadline, requirements, at
          project details sa LGU post at sa PhilGEPS/BAC notices.
        </p>
      </div>
    </div>
  );
}
