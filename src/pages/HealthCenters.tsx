import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconPhone, IconPin, IconSearch } from '../components/icons';
import { formatDate, loadHealthCentersPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { telHref } from '../lib/url';
import { useLang } from '../lib/lang';

function mapsUrl(name: string, address: string | null): string {
  const q = encodeURIComponent(`${name} ${address ?? ''} Quezon City`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function HealthCentersPage() {
  const { t } = useLang();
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
        <p className="eyebrow eyebrow-dark">{t('Services · Health', 'Serbisyo · Kalusugan')}</p>
        <h1>{t('Health Centers Directory', 'Direktoryo ng Health Center')}</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{items.length > 0 ? `${items.length} ` : ''}</span>
          {t(
            'city health centers synced from quezoncity.gov.ph (snapshot synced',
            'health center ng lungsod, naka-sync mula sa quezoncity.gov.ph (huling sync',
          )}{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{data.data ? formatDate(data.data.fetchedAt) : '…'}</span>
          {t(
            ') — an LGU-published directory; cross-check facility licensing in the DOH',
            ') — direktoryong inilathala ng LGU; i-cross-check ang lisensya ng pasilidad sa DOH',
          )}{' '}
          <a href="https://nhfr.doh.gov.ph/" target="_blank" rel="noreferrer">
            National Health Facility Registry <IconExternal size={14} />
          </a>
          . {t('See also the', 'Tingnan din ang')}{' '}
          <Link to="/services/government-owned-hospitals-in-quezon-city">
            {t('government-owned hospitals guide', 'gabay sa mga ospital ng pamahalaan')}
          </Link>{' '}
          {t('and', 'at')} <Link to="/services?category=Health">{t('all health guides', 'lahat ng gabay sa kalusugan')}</Link>.
        </p>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="health-center-search">
            {t('Search health centers', 'Maghanap ng health center')}
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="health-center-search"
            className="input toolbar-input"
            type="search"
            placeholder={t('Search by center or barangay — try “Socorro”', 'Maghanap ayon sa center o barangay — subukan ang “Socorro”')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {data.loading && (
          <div className="skeleton" aria-busy="true" aria-label={t('Loading health centers', 'Naglo-load ng health center')}>
            <span className="visually-hidden">{t('Loading health centers…', 'Naglo-load ng health center…')}</span>
          </div>
        )}
        {data.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>{t('Health centers directory unavailable right now.', 'Pansamantalang hindi available ang direktoryo ng health center.')}</strong> {data.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={data.retry}>
              {t('Try again', 'Subukan muli')}
            </button>
          </div>
        )}

        {data.data && (
          <>
            <p className="result-count" aria-live="polite">
              {t(`${filtered.length} ${filtered.length === 1 ? 'center' : 'centers'} found`, `${filtered.length} center ang nakita`)}
              {query.trim() ? t(` for “${query.trim()}”`, ` para sa “${query.trim()}”`) : ''}
            </p>
            {filtered.length > 0 ? (
              <div className="cards">
                {filtered.map((c) => (
                  <article key={c.slug} className="card">
                    <p className="card-office">{t('Health Center', 'Health Center')}</p>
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
                        <IconPin size={16} /> {t('Get directions', 'Hanapin ang daan')}
                      </a>
                      <a className="card-link" href={c.url} target="_blank" rel="noreferrer">
                        {t('Official page', 'Opisyal na page')} <IconExternal size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>{t('No health centers matched your search', 'Walang health center na tumugma sa search')}</h2>
                <p>{t('Try a barangay name or a shorter keyword.', 'Subukan ang pangalan ng barangay o mas maikling salita.')}</p>
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  {t('Clear search', 'Alisin ang search')}
                </button>
              </div>
            )}
          </>
        )}

        <p className="stat-note">
          {t('Addresses and numbers are as published by the city. For emergencies call', 'Ang mga address at numero ay ayon sa inilathala ng lungsod. Sa emergency tumawag sa')}{' '}
          <strong>911</strong> {t('or QC Helpline', 'o QC Helpline')} <strong>122</strong>.
        </p>
      </div>
    </div>
  );
}
