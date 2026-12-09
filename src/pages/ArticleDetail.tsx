import { Link, useParams } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import { IconArrowRight, IconExternal } from '../components/icons';
import {
  formatDate,
  loadGuidesPayload,
  loadNewsPayload,
  primaryCategory,
  rewriteQcHtmlLinks,
  type QcGuide,
  type QcNewsItem,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

type ArticleItem = QcGuide | QcNewsItem;

interface LoadedArticle {
  item: ArticleItem | null;
  relatedGuides: QcGuide[];
  relatedNews: QcNewsItem[];
}

async function loadArticle(kind: 'guide' | 'news', slug: string): Promise<LoadedArticle> {
  if (kind === 'guide') {
    const payload = await loadGuidesPayload();
    const item = payload.items.find((g) => g.slug === slug) ?? null;
    const relatedGuides = item
      ? payload.items
          .filter((g) => g.slug !== slug && primaryCategory(g) === primaryCategory(item))
          .slice(0, 3)
      : [];
    return { item, relatedGuides, relatedNews: [] };
  }
  const payload = await loadNewsPayload();
  const item = payload.items.find((n) => n.slug === slug) ?? null;
  return {
    item,
    relatedGuides: [],
    relatedNews: payload.items.filter((n) => n.slug !== slug).slice(0, 3),
  };
}

const BG_LABELS = ['Education:', 'Achievements & Recognitions:', 'Organizations & Affiliations:'];

function BackgroundSections({ text }: { text: string }) {
  const pattern = new RegExp(`(${BG_LABELS.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  const parts = text.split(pattern).filter((p) => p.trim().length > 0);
  if (parts.length <= 1) return <p>{text}</p>;
  const blocks: { label: string | null; body: string }[] = [];
  let label: string | null = null;
  let body = '';
  for (const part of parts) {
    if (BG_LABELS.includes(part.trim())) {
      if (label || body) blocks.push({ label, body: body.trim() });
      label = part.trim().replace(/:$/, '');
      body = '';
    } else {
      body += ` ${part}`;
    }
  }
  if (label || body.trim()) blocks.push({ label, body: body.trim() });
  return (
    <>
      {blocks.map((b, i) => (
        <div key={i}>
          {b.label && <h3>{b.label}</h3>}
          {b.body && <p>{b.body}</p>}
        </div>
      ))}
    </>
  );
}

function MeasureList({ title, items }: { title: string; items: { number: string; title: string; url: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={`measures-${title}`}>
      <h2 id={`measures-${title}`} className="page-h2">{title}</h2>
      <ul className="measure-list">
        {items.map((m) => (
          <li key={m.url}>
            <a href={m.url} target="_blank" rel="noreferrer">
              <span className="measure-num">{m.number}</span>{' '}
              <span>{m.title}</span> <IconExternal size={14} />
            </a>
          </li>
        ))}
      </ul>
      <p className="stat-note">PDFs open from the official council site (qccouncil.quezoncity.gov.ph).</p>
    </section>
  );
}

export function ArticleDetail({ kind }: { kind: 'guide' | 'news' }) {
  const { slug = '' } = useParams();
  const state = useAsync(() => loadArticle(kind, slug), [kind, slug]);
  const backTo = kind === 'guide' ? '/services' : '/news';
  const backLabel = kind === 'guide' ? 'All service guides' : 'All city news';

  if (state.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading article">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (state.error || !state.data?.item) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">Not in the snapshot</p>
          <h1>We don&apos;t have this page here yet</h1>
          <p className="page-lede">
            {state.error
              ? `Loading failed: ${state.error}`
              : `This ${kind === 'guide' ? 'guide' : 'article'} is not in the portal's current sync from quezoncity.gov.ph.`}{' '}
            Browse what we have, or check the official site.
          </p>
          <div className="btn-row">
            {state.error && (
              <button type="button" className="btn btn-primary" onClick={state.retry}>
                Try again
              </button>
            )}
            <Link to={backTo} className="btn btn-outline">
              <IconArrowRight size={18} /> {backLabel}
            </Link>
            <a className="btn btn-outline" href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">
              Official QC site <IconExternal size={18} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const item = state.data.item;
  const dateIso =
    kind === 'guide'
      ? item.modified
      : ((item as QcNewsItem).date ?? item.published ?? item.modified);
  const category =
    kind === 'guide' ? primaryCategory(item as QcGuide) : 'City news';

  return (
    <div className="page">
      <article className="container narrow">
        <p>
          <Link to={backTo} className="back-link">
            ← {backLabel}
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">{category}</p>
        <h1>{item.title}</h1>
        <p className="article-meta">
          Updated {formatDate(dateIso)} · Source:{' '}
          <a href={item.url} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>
        </p>
        <p className="stat-note">
          <strong>LGU-published content.</strong>{' '}
          {kind === 'guide'
            ? 'Requirements, fees, schedules, and steps are as published by the Quezon City Government and mirrored here for readability. This independent portal has not verified them — confirm details on the source page or official transaction channel before relying on them.'
            : 'This is the city government\'s own announcement, mirrored here for readability — not independent reporting. For audited, electoral, and statistical records, cross-check the Budget, Elections, and Statistics pages (COA, COMELEC, PSA, and other national sources).'}
        </p>

        {item.image && (
          <figure className="article-hero">
            <img
              src={item.image}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        {item.html ? (
          <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(item.html) }} />
        ) : (
          <p>
            The full text of this {kind === 'guide' ? 'guide' : 'article'} is not available in the
            current snapshot. Read it on the official site:{' '}
            <a href={item.url} target="_blank" rel="noreferrer">
              quezoncity.gov.ph <IconExternal size={14} />
            </a>
          </p>
        )}

        {state.data.relatedGuides.length > 0 && (
          <section aria-labelledby="related-guides-heading">
            <h2 id="related-guides-heading" className="page-h2">Related guides</h2>
            <div className="cards">
              {state.data.relatedGuides.map((g) => (
                <ServiceCard key={g.slug} guide={g} />
              ))}
            </div>
          </section>
        )}

        {state.data.relatedNews.length > 0 && (
          <section aria-labelledby="related-news-heading">
            <h2 id="related-news-heading" className="page-h2">More city news</h2>
            <div className="cards">
              {state.data.relatedNews.map((n) => (
                <Link key={n.slug} className="card link-card" to={`/news/${n.slug}`}>
                  <span className="card-office">{formatDate(n.date ?? n.published ?? n.modified)}</span>
                  <h3>{n.title}</h3>
                  <p className="card-desc">{n.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}

export { MeasureList, BackgroundSections };
