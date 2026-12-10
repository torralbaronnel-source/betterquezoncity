import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconPhone, IconPin, IconSearch } from '../components/icons';
import { formatDate, loadHealthCentersPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

function mapsUrl(name: string, address: string | null): string {
  const q = encodeURIComponent(`${name} ${address ?? ''} Quezon City`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function HealthCentersPage() {
  const data = useAsync(loadHealthCentersPayload);
  const [query, setQuery] = useState('');
  const items = data.data?.items ?? [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.address ?? '').toLowerCase().includes(q) ||
        c.text.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services · Health</p>
        <h1>Health Centers Directory</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{items.length > 0 ? `${items.length} ` : ''}</span>
          city health centers synced from quezoncity.gov.ph (snapshot synced{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{data.data ? formatDate(data.data.fetchedAt) : '…'}</span>) —
          an LGU-published directory; cross-check facility licensing in the DOH{' '}
          <a href="https://nhfr.doh.gov.ph/" target="_blank" rel="noreferrer">
            National Health Facility Registry <IconExternal size={14} />
          </a>
          . See also the{' '}
          <Link to="/services/government-owned-hospitals-in-quezon-city">
            government-owned hospitals guide
          </Link>{' '}
          and <Link to="/services?category=Health">all health guides</Link>.
        </p>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="health-center-search">
            Search health centers
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="health-center-search"
            className="input toolbar-input"
            type="search"
            placeholder="Search by center or barangay — try “Socorro”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {data.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading health centers">
            <span className="visually-hidden">Loading health centers…</span>
          </div>
        )}
        {data.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Health centers directory unavailable right now.</strong> {data.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={data.retry}>
              Try again
            </button>
          </div>
        )}

        {data.data && (
          <>
            <p className="result-count" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'center' : 'centers'} found
              {query.trim() ? ` for “${query.trim()}”` : ''}
            </p>
            {filtered.length > 0 ? (
              <div className="cards">
                {filtered.map((c) => (
                  <article key={c.slug} className="card">
                    <p className="card-office">Health Center</p>
                    <h3>{c.name}</h3>
                    <p className="card-desc">
                      {c.address ?? c.text}
                      {c.phone && (
                        <>
                          <br />
                          <a href={telHref(c.phone)}>
                            <IconPhone size={16} /> {c.phone}
                          </a>
                        </>
                      )}
                    </p>
                    <div className="btn-row" style={{ marginTop: 'auto' }}>
                      <a
                        className="card-link"
                        href={mapsUrl(c.name, c.address)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <IconPin size={16} /> Get directions
                      </a>
                      <a className="card-link" href={c.url} target="_blank" rel="noreferrer">
                        Official page <IconExternal size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>Walang health centers na tumugma sa search</h2>
                <p>Try a barangay name or a shorter keyword.</p>
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  Clear search
                </button>
              </div>
            )}
          </>
        )}

        <p className="stat-note">
          Addresses and numbers are as published by the city. For emergencies call <strong>911</strong>{' '}
          or QC Helpline <strong>122</strong>.
        </p>
      </div>
    </div>
  );
}
