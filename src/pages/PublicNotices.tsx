import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconSearch } from '../components/icons';
import { downloadCsv } from '../lib/csv';
import { searchProcurement } from '../lib/api';
import { formatDate, loadPagesPayload } from '../lib/qcContent';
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

export function PublicNoticesPage() {
  const pages = useAsync(loadPagesPayload);
  const council = useAsync(loadCouncilPayload);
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

  const councilCounts = useMemo(() => {
    const cs = council.data?.councilors ?? [];
    return {
      ordinances: cs.reduce((a, c) => a + c.ordinances.length, 0),
      resolutions: cs.reduce((a, c) => a + c.resolutions.length, 0),
    };
  }, [council.data]);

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

        <h2 className="page-h2">Legislative issuances (ordinances, resolutions, executive orders)</h2>
        <p className="page-lede">
          Ang LGU listing pages para sa ordinances/resolutions/executive orders ay naglo-load
          sa pamamagitan ng JavaScript sa LGU site at wala sa snapshot namin — kaya hindi namin
          sila mine-mirror dito. Basahin ang opisyal na listings sa links sa ibaba. Bilang
          cross-reference, ang council directory ng portal na ito ay naglilista ng{' '}
          <strong>{councilCounts.ordinances} authored ordinances</strong> at{' '}
          <strong>{councilCounts.resolutions} resolutions</strong> mula sa synced council
          records (tingnan ang councilor profiles sa Government page).
        </p>
        <ul className="rules-list">
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/ordinance/" target="_blank" rel="noreferrer">
              Ordinances — LGU listings by council term <IconExternal size={14} />
            </a>
          </li>
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/resolutions/" target="_blank" rel="noreferrer">
              Resolutions — LGU listings by council term <IconExternal size={14} />
            </a>
          </li>
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/executive-orders/" target="_blank" rel="noreferrer">
              Executive Orders — LGU listings <IconExternal size={14} />
            </a>
          </li>
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/memorandum-circulars/" target="_blank" rel="noreferrer">
              Memorandum Circulars — LGU listings <IconExternal size={14} />
            </a>
          </li>
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/annual-reports/" target="_blank" rel="noreferrer">
              Annual Reports — LGU listings <IconExternal size={14} />
            </a>
          </li>
          <li>
            <a href="https://quezoncity.gov.ph/public-notices/transparency-report/" target="_blank" rel="noreferrer">
              Transparency Reports — LGU listings <IconExternal size={14} />
            </a>
          </li>
        </ul>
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
