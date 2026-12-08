import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import { IconSearch } from '../components/icons';
import { SERVICE_CATEGORIES, SERVICES } from '../data/qc';

export function Services() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES.filter((s) => {
      const inCategory = category === 'All' || s.category === category;
      const inQuery =
        q.length === 0 ||
        `${s.name} ${s.office} ${s.description} ${s.category}`.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [query, category]);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services</p>
        <h1>City Services</h1>
        <p className="page-lede">
          Find a Quezon City service and open its official guide. Requirements, fees, and processing
          times always come from the guide itself — this portal links, it does not collect applications.
        </p>

        <form
          className="toolbar"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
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
            placeholder="Search services, offices, topics…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="chip-row" role="group" aria-label="Filter by category">
          {['All', ...SERVICE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className="chip-btn"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <p className="result-count" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'service' : 'services'} found
          {category !== 'All' ? ` in ${category}` : ''}
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </p>

        {filtered.length > 0 ? (
          <div className="cards">
            {filtered.map((s) => (
              <ServiceCard key={s.name} service={s} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>No services match that search</h2>
            <p>Try a shorter keyword, pick a category above, or continue on the official QC E-Services portal.</p>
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
          </div>
        )}
      </div>
    </div>
  );
}
