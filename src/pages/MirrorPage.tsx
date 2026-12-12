import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { IconArrowRight, IconExternal } from '../components/icons';
import {
  formatDate,
  mirrorLoaderFor,
  pageSectionLabel,
  rewriteQcHtmlLinks,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { applySeo, setMirrorSeo } from '../lib/seo';

/**
 * Mirrored quezoncity.gov.ph page (programs, departments, notices, …),
 * synced into this portal so readers stay inside the site.
 * Route: /inside/<original-path>/
 */
function mirrorBack(path: string): { to: string; label: string } {
  const seg = path.split('/').filter(Boolean)[0] ?? '';
  if (seg === 'departments') return { to: '/departments', label: 'Department Directory' };
  if (seg === 'program') return { to: '/inside/programs/', label: 'All programs' };
  if (seg.startsWith('public-notice')) return { to: '/public-notices', label: 'Public Notices' };
  return { to: '/services', label: 'All service guides' };
}

export function MirrorPage() {
  const { pathname } = useLocation();
  const key = pathname.replace(/^\/inside/, '') || '/';
  const normalized = key.endsWith('/') ? key : `${key}/`;
  const loader = mirrorLoaderFor(normalized);
  const state = useAsync(loader, [loader]);
  const page = state.data?.items.find((p) => p.path === normalized);

  // Duplicate-content hygiene: a mirror republishes the LGU page, so the
  // canonical URL points at the original (quezoncity.gov.ph) and search
  // engines consolidate ranking there instead of competing with this copy.
  // (Prerendered shells carry the same canonical in static HTML.)
  // The search/social title must also read as a mirror of that page (not as
  // an official page of this portal), with the source page's own title.
  useEffect(() => {
    if (!page) return;
    const shortTitle = page.title.length > 70 ? `${page.title.slice(0, 67)}…` : page.title;
    setMirrorSeo(
      pathname,
      `${page.title} (Mirror) | Better Quezon City`,
      `Mirror on BetterQuezonCity.org (independent portal — not the official site) of QC Government page “${shortTitle}” — LGU-published; verify at quezoncity.gov.ph.`,
    );
    applySeo(pathname);
    // Canonical last: applySeo resets it to this portal's URL, so point it
    // back at the original quezoncity.gov.ph page afterwards.
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link) link.href = page.url;
  }, [page, pathname]);

  // The departments index is this portal's own searchable directory now;
  // send old mirror links there instead of the unstyled LGU tab dump.
  // (After hooks — never return before them.)
  if (normalized === '/departments/') return <Navigate to="/departments" replace />;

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
          <Link to={mirrorBack(page.path).to} className="back-link">
            ← {mirrorBack(page.path).label}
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
          <strong>Mirrored copy (LGU-published page).</strong> Department and program descriptions — including any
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
