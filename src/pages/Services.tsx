import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import { ServiceWizard } from '../components/ServiceWizard';
import { IconExternal, IconSearch } from '../components/icons';
import { OFFICIAL_LINKS } from '../data/qc';
import {
  categoryLabel,
  formatDate,
  loadGuidesPayload,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { useLang } from '../lib/lang';

export function Services() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState<string>(params.get('category') ?? 'All');
  // Re-sync when the URL params change while this page stays mounted
  // (e.g. clicking a category in the top-nav dropdown from /services).
  const categoryParam = params.get('category');
  const qParam = params.get('q');
  useEffect(() => {
    setCategory(categoryParam ?? 'All');
    setQuery(qParam ?? '');
  }, [categoryParam, qParam]);
  const guidesData = useAsync(loadGuidesPayload);
  const guides = guidesData.data?.items ?? [];

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of guides) {
      // Count a guide under every category it carries (not just its primary),
      // so multi-category guides (e.g. Health + Assistance) appear under both.
      for (const label of new Set(g.categories.map(categoryLabel))) {
        counts.set(label, (counts.get(label) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [guides]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = guides.filter((g) => {
      const inCategory =
        category === 'All' || g.categories.some((c) => categoryLabel(c) === category);
      const inQuery =
        q.length === 0 ||
        g.title.toLowerCase().includes(q) ||
        g.text.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
    if (!q) return matches;
    return [...matches].sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
      return aTitle - bTitle || a.title.localeCompare(b.title);
    });
  }, [guides, query, category]);

  const syncedDate = guidesData.data ? formatDate(guidesData.data.fetchedAt) : '—';

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services</p>
        <h1>{t('City Services & Guides', 'Mga Serbisyo at Gabay ng Lungsod')}</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{guidesData.data ? `${guides.length} ` : ''}</span>
          {t(
            'official Quezon City guides live right here — requirements, steps, and offices synced from quezoncity.gov.ph (snapshot synced',
            'opisyal na gabay ng Quezon City, nasa iisang lugar — mga requirement, hakbang, at opisina, naka-sync mula sa quezoncity.gov.ph (huling sync',
          )}{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{syncedDate}</span>
          {t(
            '). These are LGU-published instructions mirrored for readability (not independently verified — confirm on the source page before transacting). Read the full guide without leaving the portal; the official source is linked on every guide.',
            '). Mga instruksyong inilathala ng LGU, naka-mirror para mas madaling basahin (hindi independiyenteng na-verify — kumpirmahin sa source page bago mag-transaksyon). Mababasa ang buong gabay nang hindi lumalabas ng portal; may link sa opisyal na source ang bawat gabay.',
          )}
        </p>

        {guides.length > 0 && <ServiceWizard guides={guides} />}

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="services-filter">
            Search services
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="services-filter"
            className="input toolbar-input"
            type="search"
            placeholder={t(
              'Search guides — try “medical assistance”, “tax”, or “QCitizen ID”',
              'Maghanap ng gabay — subukan ang “medical assistance”, “tax”, o “QCitizen ID”',
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {guidesData.loading && (
          <div aria-busy="true" aria-label="Loading service guides">
            {/* Reserved space for the filter chips + count so their arrival
                does not shift the cards below (CLS). */}
            <div className="chip-row chip-row-reserve" aria-hidden="true">
              <span className="chip-btn">All</span>
              <span className="chip-btn">Category</span>
              <span className="chip-btn">Category</span>
            </div>
            <p className="result-count">&nbsp;</p>
            <div className="skeleton" style={{ minHeight: '24rem' }}>
              <span className="visually-hidden">Loading service guides…</span>
            </div>
          </div>
        )}

        {guidesData.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Service guides unavailable right now.</strong> {guidesData.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={guidesData.retry}>
              Try again
            </button>
          </div>
        )}

        {!guidesData.loading && !guidesData.error && (
          <>
            <div className="chip-row" role="group" aria-label="Filter by category">
              <button
                type="button"
                className="chip-btn"
                aria-pressed={category === 'All'}
                onClick={() => setCategory('All')}
              >
                {t('All', 'Lahat')} ({guides.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  className="chip-btn"
                  aria-pressed={category === c.label}
                  onClick={() => setCategory(c.label)}
                >
                  {c.label} ({c.count})
                </button>
              ))}
            </div>

            <p className="result-count" aria-live="polite">
              {t(`${filtered.length} ${filtered.length === 1 ? 'guide' : 'guides'} found`, `${filtered.length} gabay ang nakita`)}
              {category !== 'All' ? t(` in ${category}`, ` sa ${category}`) : ''}
              {query.trim() ? t(` for “${query.trim()}”`, ` para sa “${query.trim()}”`) : ''}
            </p>

            {filtered.length > 0 ? (
              <div className="cards">
                {filtered.map((g) => (
                  <ServiceCard key={g.slug} guide={g} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>{t('No guides matched your search', 'Walang gabay na tumugma sa search')}</h2>
                <p>{t('Try a shorter keyword or a different category above.', 'Subukan ang mas maikling salita o ibang category sa itaas.')}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                >
                  {t('Clear filters', 'Alisin ang filter')}
                </button>
                <p className="section-foot">
                  {t("Still can't find it?", 'Wala pa rin?')}{' '}
                  <a href={OFFICIAL_LINKS.guides} target="_blank" rel="noreferrer">
                    {t('Browse the official QCitizen Guides', 'Tingnan ang opisyal na QCitizen Guides')} <IconExternal size={14} />
                  </a>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
