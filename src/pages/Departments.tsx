import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight, IconSearch } from '../components/icons';
import { DEPT_LOGOS } from '../data/deptLogos';
import { formatDate, loadDepartmentsPayload, type QcPage } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

/**
 * Department Directory: this portal's own searchable index of city
 * departments and offices, built from the synced departments snapshot.
 * Category tabs and per-office logos are parsed from the official listing
 * page structure in the snapshot (the listing publishes a logo for only a
 * few offices). For offices linked from their LGU page to an official
 * Facebook page, the page avatar (a published logo/seal, visually verified)
 * is used instead — see data/deptLogos.ts. Remaining offices get an
 * initials tile — no logo is invented.
 * Office descriptions are LGU-published and live on each office page.
 */

interface DeptIndex {
  tabs: string[];
  catsBySlug: Map<string, string[]>;
  logoBySlug: Map<string, string>;
}

function deptSlugFromHref(href: string): string {
  const segs = href.split('/').filter(Boolean);
  return segs[segs.length - 1] ?? '';
}

function parseDeptIndex(html: string | undefined): DeptIndex {
  const tabs: string[] = [];
  const catsBySlug = new Map<string, string[]>();
  const logoBySlug = new Map<string, string>();
  if (typeof document === 'undefined' || !html) return { tabs, catsBySlug, logoBySlug };
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('.advgb-tab-body-container').forEach((container) => {
    const header = container
      .querySelector('.advgb-tab-body-header')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim()
      .replace(/,\s*$/, '');
    if (!header) return;
    if (!tabs.includes(header)) tabs.push(header);
    container.querySelectorAll('a[href*="/departments/"]').forEach((a) => {
      const slug = deptSlugFromHref(a.getAttribute('href') ?? '');
      if (!slug) return;
      const cats = catsBySlug.get(slug) ?? [];
      if (!cats.includes(header)) cats.push(header);
      catsBySlug.set(slug, cats);
      const logo = a.querySelector('img.department-logo')?.getAttribute('src')?.trim();
      if (logo && !logoBySlug.has(slug)) logoBySlug.set(slug, logo);
    });
  });
  return { tabs, catsBySlug, logoBySlug };
}

function deptDesc(item: QcPage): string {
  const text = (item.text || item.excerpt || '').replace(/\s+/g, ' ').trim();
  let s = text;
  const descIdx = text.toLowerCase().indexOf('description');
  if (descIdx >= 0) s = text.slice(descIdx + 'description'.length);
  // Cut at Mission/Vision headings, including fused forms like "MissionTo…".
  const cutMatch = s.match(/\b(mission|vision)(?=[\sA-Z])/i);
  if (cutMatch && typeof cutMatch.index === 'number' && cutMatch.index > 40)
    s = s.slice(0, cutMatch.index);
  s = s.trim().replace(/^[:.\-\s]+/, '');
  if (s.length > 190) {
    s = s.slice(0, 190);
    const sp = s.lastIndexOf(' ');
    if (sp > 120) s = s.slice(0, sp);
    s += '…';
  }
  return s;
}

const TILE_PALETTE: Array<[string, string]> = [
  ['#e8eef7', '#1d4e89'],
  ['#e6f4ea', '#137333'],
  ['#fdf3e3', '#9a5b00'],
  ['#fdecea', '#b3261e'],
  ['#f3e8fd', '#681da8'],
  ['#e0f2f1', '#00695c'],
  ['#e8eaf6', '#283593'],
  ['#fce4ec', '#880e4f'],
  ['#eef7e8', '#33691e'],
  ['#fff3e0', '#e65100'],
];

const STOP_WORDS = new Set(['of', 'the', 'and', 'for', 'de']);

function initialsOf(title: string): string {
  const words = title.replace(/[^a-zA-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const significant = words.filter((w) => !STOP_WORDS.has(w.toLowerCase()));
  const picked = (significant.length ? significant : words).slice(0, 4);
  return picked.map((w) => w[0].toUpperCase()).join('') || '?';
}

function tileColors(slug: string): [string, string] {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return TILE_PALETTE[hash % TILE_PALETTE.length];
}

interface DeptEntry {
  slug: string;
  title: string;
  desc: string;
  categories: string[];
  logo: string | null;
}

export function DepartmentsPage() {
  const state = useAsync(loadDepartmentsPayload);
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState('All');

  const entries: DeptEntry[] = useMemo(() => {
    if (!state.data) return [];
    const indexItem = state.data.items.find((p) => p.path === '/departments/');
    const index = parseDeptIndex(indexItem?.html);
    return state.data.items
      .filter((p) => p.path !== '/departments/')
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        desc: deptDesc(p),
        categories: index.catsBySlug.get(p.slug) ?? [],
        logo: index.logoBySlug.get(p.slug) ?? DEPT_LOGOS[p.slug] ?? null,
      }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [state.data]);

  const tabs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) for (const c of e.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (activeCat !== 'All' && !e.categories.includes(activeCat)) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.desc.toLowerCase().includes(q) ||
        e.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [entries, query, activeCat]);

  const withLogo = entries.filter((e) => e.logo).length;

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government</p>
        <h1>Department Directory</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{entries.length > 0 ? `${entries.length} ` : ''}</span>
          city departments and offices synced from quezoncity.gov.ph (snapshot synced{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{state.data ? formatDate(state.data.fetchedAt) : '…'}</span>).
          Open an office page for its mandate, office hours, and contacts as published by the LGU.
        </p>
        <p className="stat-note">
          Official logo shown where published — LGU listing, or the office&apos;s official
          Facebook page linked from its LGU page ({withLogo} offices); offices without a
          published logo are marked with an initials tile. Office descriptions are
          LGU-published.
        </p>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="dept-search">
            Search departments and offices
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="dept-search"
            className="input toolbar-input"
            type="search"
            placeholder="Search by office name — try “health”, “budget”, or “treasurer”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {tabs.length > 0 && (
          <div className="chip-row" role="group" aria-label="Filter by category">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={activeCat === 'All'}
              onClick={() => setActiveCat('All')}
            >
              All offices ({entries.length})
            </button>
            {tabs.map((t) => (
              <button
                key={t.name}
                type="button"
                className="chip-btn"
                aria-pressed={activeCat === t.name}
                onClick={() => setActiveCat(t.name)}
              >
                {t.name} ({t.count})
              </button>
            ))}
          </div>
        )}

        {state.loading && (
          <>
            {/* Reserved chip-row height so filters arriving with the data
                do not shift the directory below (CLS). */}
            <div className="chip-row" style={{ minHeight: '5.5rem' }} aria-hidden="true">
              <span className="chip-btn">All offices</span>
              <span className="chip-btn">Category</span>
            </div>
            <div className="skeleton" style={{ minHeight: '24rem' }} aria-busy="true" aria-label="Loading department directory">
              <span className="visually-hidden">Loading department directory…</span>
            </div>
          </>
        )}
        {state.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Department directory unavailable right now.</strong> {state.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={state.retry}>
              Try again
            </button>
          </div>
        )}

        {state.data && (
          <>
            <p className="result-count" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'office' : 'offices'} found
              {activeCat !== 'All' ? ` in ${activeCat}` : ''}
              {query.trim() ? ` for “${query.trim()}”` : ''}
            </p>
            {filtered.length > 0 ? (
              <div className="cards">
                {filtered.map((e) => {
                  const [bg, fg] = tileColors(e.slug);
                  const primaryCat =
                    e.categories.find((c) => c !== 'Departments & Offices') ??
                    e.categories[0] ??
                    'City office';
                  return (
                    <article key={e.slug} className="card dept-card">
                      <div
                        className="dept-tile"
                        style={{ background: bg, color: fg }}
                        aria-hidden="true"
                      >
                        <span className="dept-initials">{initialsOf(e.title)}</span>
                        {e.logo && (
                          <img
                            className="dept-logo-img"
                            src={e.logo}
                            alt=""
                            loading="lazy"
                            onError={(ev) => {
                              ev.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                      </div>
                      <p className="card-office">{primaryCat}</p>
                      <h3>
                        <Link to={`/inside/departments/${e.slug}/`}>{e.title}</Link>
                      </h3>
                      {e.desc && <p className="card-desc">{e.desc}</p>}
                      <Link className="card-link" to={`/inside/departments/${e.slug}/`}>
                        Office page <IconArrowRight size={16} />
                      </Link>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <p>
                  <strong>Walang offices na tumugma.</strong> Subukan ang ibang pangalan o category.
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setQuery('');
                    setActiveCat('All');
                  }}
                >
                  Clear search and filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
