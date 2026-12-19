import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { formatDate, loadNewsPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

export function NewsPage() {
  const state = useAsync(loadNewsPayload);
  const items = state.data?.items ?? [];

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">City News</p>
        <h1>Latest from Quezon City</h1>
        <p className="page-lede">
          Announcements and stories synced from the official Quezon City Government website — read
          them here, with the source linked on every article. These are the city government&apos;s
          own announcements (LGU source), not independent reporting; for audited, electoral, and
          statistical records, see the Budget, Elections, and Statistics pages.
          {state.data ? ` Snapshot synced ${formatDate(state.data.fetchedAt)}.` : ''}
        </p>

        {state.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading city news">
            <span className="visually-hidden">Loading city news…</span>
          </div>
        )}

        {state.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>City news unavailable right now.</strong> {state.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={state.retry}>
              Try again
            </button>
          </div>
        )}

        {!state.loading && !state.error && (
          <div className="cards">
            {items.map((n) => (
              <Link key={n.slug} className="card link-card" to={`/news/${n.slug}`}>
                {n.image && (
                  <img
                    className="card-thumb"
                    src={n.image}
                    alt={n.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <span className="card-office">{formatDate(n.date ?? n.published ?? n.modified)}</span>
                <h3>{n.title}</h3>
                <p className="card-desc">{n.excerpt}</p>
                <span className="card-link">Read here</span>
              </Link>
            ))}
          </div>
        )}

        <p className="section-foot">
          More updates on the official channels:{' '}
          <a href="https://quezoncity.gov.ph/news-and-media/" target="_blank" rel="noreferrer">
            quezoncity.gov.ph/news-and-media <IconExternal size={14} />
          </a>{' '}
          ·{' '}
          <a href="https://www.facebook.com/QCGov" target="_blank" rel="noreferrer">
            @QCGov on Facebook <IconExternal size={14} />
          </a>
        </p>
      </div>
    </div>
  );
}
