import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import { IconExternal, IconSearch } from '../components/icons';
import { OFFICIAL_LINKS } from '../data/qc';
import {
  GUIDES,
  GUIDES_SYNCED_AT,
  GUIDE_CATEGORIES,
  primaryCategory,
} from '../lib/qcContent';

export function Services() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = GUIDES.filter((g) => {
      const inCategory = category === 'All' || primaryCategory(g) === category;
      const inQuery =
        q.length === 0 ||
        g.title.toLowerCase().includes(q) ||
        g.text.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
    if (!q) return matches;
    return matches.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bTitle = b.title.toLowerCase().includes(q) ? 0 : 1;
      return aTitle - bTitle || a.title.localeCompare(b.title);
    });
  }, [query, category]);

  const syncedDate = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(
    new Date(GUIDES_SYNCED_AT),
  );

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services</p>
        <h1>City Services &amp; Guides</h1>
        <p className="page-lede">
          {GUIDES.length} official Quezon City guides live right here — requirements, steps, and
          offices synced from quezoncity.gov.ph (snapshot synced {syncedDate}). Read the full guide
          without leaving the portal; the official source is linked on every guide.
        </p>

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
            placeholder="Search guides — try “medical assistance”, “tax”, or “QCitizen ID”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="chip-row" role="group" aria-label="Filter by category">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={category === 'All'}
            onClick={() => setCategory('All')}
          >
            All ({GUIDES.length})
          </button>
          {GUIDE_CATEGORIES.map((c) => (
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
          {filtered.length} {filtered.length === 1 ? 'guide' : 'guides'} found
          {category !== 'All' ? ` in ${category}` : ''}
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </p>

        {filtered.length > 0 ? (
          <div className="cards">
            {filtered.map((g) => (
              <ServiceCard key={g.slug} guide={g} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>No guides match that search</h2>
            <p>Try a shorter keyword or a different category above.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              Clear filters
            </button>
            <p className="section-foot">
              Still can&apos;t find it?{' '}
              <a href={OFFICIAL_LINKS.guides} target="_blank" rel="noreferrer">
                Browse the official QCitizen Guides <IconExternal size={14} />
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
