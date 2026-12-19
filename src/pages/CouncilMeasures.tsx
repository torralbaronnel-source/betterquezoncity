import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconSearch } from '../components/icons';
import { loadCouncilPayload, type CouncilorMeasure } from '../lib/qcCouncil';
import { downloadCsv } from '../lib/csv';
import { useAsync } from '../lib/useAsync';

/**
 * Searchable index of the measures (ordinances + resolutions) the council
 * listing publishes for each councilor. Flattened from qc-council.json so a
 * resident can look up a measure number or keyword across the whole council,
 * filter by author, and open the official PDF.
 */

type MeasureType = 'Ordinance' | 'Resolution';

interface Row extends CouncilorMeasure {
  type: MeasureType;
  councilor: string;
  district: string;
}

export function CouncilMeasuresPage() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'All' | MeasureType>('All');
  const [author, setAuthor] = useState('All');

  const state = useAsync(async () => {
    const payload = await loadCouncilPayload();
    const rows: Row[] = [];
    for (const c of payload.councilors) {
      for (const m of c.ordinances) rows.push({ ...m, type: 'Ordinance', councilor: c.name, district: c.district });
      for (const m of c.resolutions) rows.push({ ...m, type: 'Resolution', councilor: c.name, district: c.district });
    }
    rows.sort(
      (a, b) =>
        a.type.localeCompare(b.type) ||
        b.number.localeCompare(a.number, 'en', { numeric: true }),
    );
    return {
      rows,
      councilors: [...payload.councilors].map((c) => c.name).sort((a, b) => a.localeCompare(b)),
      syncedAt: payload.fetchedAt,
      source: payload.source,
    };
  }, []);

  const filtered = useMemo(() => {
    const rows = state.data?.rows ?? [];
    const parts = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter(
      (r) =>
        (type === 'All' || r.type === type) &&
        (author === 'All' || r.councilor === author) &&
        (!parts.length ||
          parts.every((p) =>
            `${r.number} ${r.title} ${r.councilor} ${r.type} ${r.district}`.toLowerCase().includes(p),
          )),
    );
  }, [state.data, query, type, author]);

  const ordinanceCount = state.data?.rows.filter((r) => r.type === 'Ordinance').length ?? 0;
  const resolutionCount = state.data?.rows.filter((r) => r.type === 'Resolution').length ?? 0;

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government · City Council</p>
        <h1>Council Measures</h1>
        <p className="page-lede">
          Hanapin ang mga ordinance at resolution na nakalista sa ilalim ng bawat QC councilor —
          ayon sa numero, paksa, o may-akda. Galling lahat sa official council listing
          (qccouncil.quezoncity.gov.ph); bubukas ang source PDF sa council site.
        </p>

        {state.loading && (
          <div aria-busy="true" aria-label="Loading council measures">
            <div className="chip-row chip-row-reserve" aria-hidden="true">
              <span className="chip-btn">All</span>
              <span className="chip-btn">Ordinances</span>
              <span className="chip-btn">Resolutions</span>
            </div>
            <p className="result-count">&nbsp;</p>
            <div className="skeleton" style={{ minHeight: '24rem' }}>
              <span className="visually-hidden">Loading council measures…</span>
            </div>
          </div>
        )}

        {state.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Council measures unavailable right now.</strong> {state.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={state.retry}>
              Try again
            </button>
          </div>
        )}

        {state.data && (
          <>
            <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
              <label className="visually-hidden" htmlFor="measures-filter">
                Search council measures
              </label>
              <span className="finder-icon finder-icon-dark" aria-hidden="true">
                <IconSearch size={20} />
              </span>
              <input
                id="measures-filter"
                className="input toolbar-input"
                type="search"
                placeholder="Search measures — try “SP-10817”, “housing”, or a councilor's name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>

            <div className="chip-row" role="group" aria-label="Filter by measure type">
              {(['All', 'Ordinance', 'Resolution'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  className="chip-btn"
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                >
                  {t === 'All' ? 'All' : `${t}s`} ({t === 'All' ? ordinanceCount + resolutionCount : t === 'Ordinance' ? ordinanceCount : resolutionCount})
                </button>
              ))}
            </div>

            <div className="proc-controls">
              <label className="proc-field">
                Councilor
                <select value={author} onChange={(e) => setAuthor(e.target.value)}>
                  <option value="All">All councilors</option>
                  {state.data.councilors.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <p className="result-count" aria-live="polite">
              {filtered.length} measure{filtered.length === 1 ? '' : 's'} shown
            </p>

            {filtered.length === 0 ? (
              <p className="empty-state" role="status">
                Walang measure na tugma sa “{query}”. Subukan ang mas maikling salita o numero
                (hal. “SP-1081”).
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Number</th>
                      <th scope="col">Type</th>
                      <th scope="col">Title</th>
                      <th scope="col">Councilor</th>
                      <th scope="col">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={`${r.type}-${r.url}-${r.councilor}`}>
                        <td>{r.number}</td>
                        <td>{r.type}</td>
                        <td>{r.title}</td>
                        <td>
                          {r.councilor}
                          <span className="table-sub">{r.district}</span>
                        </td>
                        <td>
                          <a href={r.url} target="_blank" rel="noreferrer">
                            PDF <IconExternal size={14} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  downloadCsv(
                    'qc-council-measures.csv',
                    ['number', 'type', 'title', 'councilor', 'district', 'url'],
                    filtered.map((r) => [r.number, r.type, r.title, r.councilor, r.district, r.url]),
                  )
                }
              >
                Download the shown measures (CSV) — free for public reuse with attribution
              </button>
            </p>
            <p className="stat-note">
              Snapshot of the council listing synced from qccouncil.quezoncity.gov.ph. The listing
              shows only measures the council site publishes per councilor (not every measure of the
              city), and PDF titles are as the site prints them.
            </p>
          </>
        )}

        <p>
          <Link to="/government" className="back-link">← Government directory</Link>
          {' · '}
          <Link to="/government/barangays" className="back-link">Barangay Directory</Link>
        </p>
      </div>
    </div>
  );
}
