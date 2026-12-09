import { Link, Navigate, useLocation } from 'react-router-dom';
import { IconArrowRight, IconExternal } from '../components/icons';
import {
  formatDate,
  mirrorLoaderFor,
  pageSectionLabel,
  rewriteQcHtmlLinks,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

/**
 * Mirrored quezoncity.gov.ph page (programs, departments, notices, …),
 * synced into this portal so readers stay inside the site.
 * Route: /inside/<original-path>/
 */
export function MirrorPage() {
  const { pathname } = useLocation();
  const key = pathname.replace(/^\/inside/, '') || '/';
  const normalized = key.endsWith('/') ? key : `${key}/`;
  // The departments index is this portal's own searchable directory now;
  // send old mirror links there instead of the unstyled LGU tab dump.
  if (normalized === '/departments/') return <Navigate to="/departments" replace />;
  const loader = mirrorLoaderFor(normalized);
  const state = useAsync(loader, [loader]);
  const page = state.data?.items.find((p) => p.path === normalized);

  if (state.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading mirrored page">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (state.error || !page) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">Quezon City Government</p>
          <h1>Page not in the mirror yet</h1>
          <p className="page-lede">
            {state.error
              ? `Loading failed: ${state.error}`
              : 'This city page is not in the portal\'s current sync snapshot. It may appear after the next sync, or you can open the official page directly.'}
          </p>
          <div className="btn-row">
            {state.error && (
              <button type="button" className="btn btn-primary" onClick={state.retry}>
                Try again
              </button>
            )}
            <a
              className="btn btn-outline"
              href={`https://quezoncity.gov.ph${key}`}
              target="_blank"
              rel="noreferrer"
            >
              Open official page <IconExternal size={18} />
            </a>
            <Link to="/services" className="btn btn-outline">
              Browse service guides <IconArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <article className="container narrow">
        <p>
          <Link to="/services" className="back-link">
            ← All service guides
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">{pageSectionLabel(page.path)}</p>
        <h1>{page.title}</h1>
        <p className="article-meta">
          Updated {formatDate(page.modified ?? page.published)} · Mirrored from{' '}
          <a href={page.url} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>{' '}
          (snapshot synced {formatDate(state.data?.fetchedAt)})
        </p>
        <p className="stat-note">
          <strong>LGU-published page.</strong> Department and program descriptions — including any
          achievements or outcome claims — are the Quezon City Government&apos;s own statements,
          mirrored here for readability and not independently verified by this portal. For audited
          records, see the Budget page (Commission on Audit, DILG Full Disclosure Portal).
        </p>

        {page.image && (
          <figure className="article-hero">
            <img
              src={page.image}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        {page.html ? (
          <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(page.html) }} />
        ) : (
          <p>
            The full text of this page is not available in the current snapshot. Read it on the
            official site:{' '}
            <a href={page.url} target="_blank" rel="noreferrer">
              quezoncity.gov.ph <IconExternal size={14} />
            </a>
          </p>
        )}
      </article>
    </div>
  );
}
