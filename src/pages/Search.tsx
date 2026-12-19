import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IconSearch } from '../components/icons';
import { useAsync } from '../lib/useAsync';

/**
 * Global site search over public/search-index.json (generated at build time
 * from the synced snapshots and the portal's own sections by
 * scripts/generate-search-index.mjs). Query lives in ?q= so results are
 * shareable. Matching is accent- and case-insensitive; no backend.
 */

interface IndexRow {
  t: string;
  k: string;
  p: string;
  x?: string;
}

interface SearchIndex {
  generatedAt: string;
  rows: IndexRow[];
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const PER_GROUP = 12;

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);

  useEffect(() => {
    setDraft(q);
  }, [q]);

  const index = useAsync<SearchIndex>(async () => {
    const res = await fetch('/search-index.json', {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Failed to load the search index (${res.status})`);
    return (await res.json()) as SearchIndex;
  }, []);

  const results = useMemo(() => {
    const nq = norm(q).trim();
    const parts = nq.split(/\s+/).filter(Boolean);
    if (!parts.length || !index.data) return [];
    const scored: Array<IndexRow & { score: number }> = [];
    for (const r of index.data.rows) {
      const t = norm(r.t);
      const hay = `${t} ${norm(r.k)} ${norm(r.x ?? '')}`;
      // Every word must appear somewhere (title, kind or extra), in any order.
      if (!parts.every((p) => hay.includes(p))) continue;
      let score = 0;
      if (t === nq) score = 6;
      else if (t.startsWith(nq)) score = 5;
      else if (t.includes(nq)) score = 4;
      for (const p of parts) {
        if (t.includes(p)) score += 2;
        else score += 1;
      }
      scored.push({ ...r, score });
    }
    scored.sort((a, b) => b.score - a.score || a.t.localeCompare(b.t));
    return scored;
  }, [q, index.data]);

  const groups = useMemo(() => {
    const m = new Map<string, Array<IndexRow & { score: number }>>();
    for (const r of results) {
      const list = m.get(r.k) ?? [];
      list.push(r);
      m.set(r.k, list);
    }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [results]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setParams(draft.trim() ? { q: draft.trim() } : {});
  };

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Search</p>
        <h1>Search the Portal</h1>
        <p className="page-lede">
          Hanapin ang services, news, departments, barangay, officials at council measures sa
          buong portal. Ang mga resulta ay galing sa static index — walang tracking, walang
          account.
        </p>

        <form className="toolbar" role="search" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="global-search">
            Search the portal
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="global-search"
            className="input toolbar-input"
            type="search"
            placeholder="Search anything — e.g. “medical assistance”, “barangay commonwealth”, “SP-10817”"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {index.loading && (
          <p aria-busy="true" className="stat-note">
            Kinukuha ang search index…
          </p>
        )}
        {index.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Search is unavailable right now.</strong> {index.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={index.retry}>
              Try again
            </button>
          </div>
        )}

        {index.data && (
          <p className="result-count" aria-live="polite">
            {q.trim()
              ? `${results.length} result${results.length === 1 ? '' : 's'} for “${q.trim()}”`
              : `Search ${index.data.rows.length} indexed entries.`}
          </p>
        )}

        {q.trim() && !index.loading && !index.error && results.length === 0 && (
          <p className="empty-state" role="status">
            Walang resulta para sa “{q.trim()}”. Subukan ang mas maikling salita, ibang spelling, o
            ang <Link to="/services">Services</Link> directory.
          </p>
        )}

        {groups.map(([kind, rows]) => (
          <section key={kind} aria-labelledby={`search-${kind.replace(/\s+/g, '-')}`}>
            <h2 id={`search-${kind.replace(/\s+/g, '-')}`} className="page-h2">
              {kind} <span className="stat-note">({rows.length})</span>
            </h2>
            <ul className="rules-list">
              {rows.slice(0, PER_GROUP).map((r, i) => (
                <li key={`${r.p}-${r.t}-${i}`}>
                  <Link to={r.p}>{r.t}</Link>
                  {r.x && <span className="table-sub">{r.x}</span>}
                </li>
              ))}
            </ul>
            {rows.length > PER_GROUP && (
              <p className="stat-note">
                Showing {PER_GROUP} of {rows.length} {kind.toLowerCase()} matches — refine your
                search to narrow it.
              </p>
            )}
          </section>
        ))}

        <p className="stat-note">
          Index generated at build time from the portal's own pages and synced snapshots — see{' '}
          <Link to="/data-sources">Data Sources &amp; Freshness</Link>. Kung may mali o kulang,
          i-report sa <Link to="/feedback">Send a correction</Link>.
        </p>
      </div>
    </div>
  );
}
