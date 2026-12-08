import { Link, useParams } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import { IconArrowRight, IconExternal } from '../components/icons';
import { OFFICIAL_LINKS } from '../data/qc';
import {
  findGuide,
  findNews,
  formatDate,
  GUIDES,
  NEWS,
  primaryCategory,
  type QcGuide,
  type QcNewsItem,
} from '../lib/qcContent';

type ArticleItem = QcGuide | QcNewsItem;

function RelatedGuides({ current }: { current: QcGuide }) {
  const category = primaryCategory(current);
  const related = GUIDES.filter(
    (g) => g.slug !== current.slug && primaryCategory(g) === category,
  ).slice(0, 3);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related-guides-heading">
      <h2 id="related-guides-heading" className="page-h2">Related guides</h2>
      <div className="cards">
        {related.map((g) => (
          <ServiceCard key={g.slug} guide={g} />
        ))}
      </div>
    </section>
  );
}

function RelatedNews({ currentSlug }: { currentSlug: string }) {
  const related = NEWS.filter((n) => n.slug !== currentSlug).slice(0, 3);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related-news-heading">
      <h2 id="related-news-heading" className="page-h2">More city news</h2>
      <div className="cards">
        {related.map((n) => (
          <Link key={n.slug} className="card link-card" to={`/news/${n.slug}`}>
            <span className="card-office">{formatDate(n.date ?? n.published ?? n.modified)}</span>
            <h3>{n.title}</h3>
            <p className="card-desc">{n.excerpt}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ArticleDetail({ kind }: { kind: 'guide' | 'news' }) {
  const { slug = '' } = useParams();
  const guide = kind === 'guide' ? findGuide(slug) : undefined;
  const newsItem = kind === 'news' ? findNews(slug) : undefined;
  const item: ArticleItem | undefined = guide ?? newsItem;
  const backTo = kind === 'guide' ? '/services' : '/news';
  const backLabel = kind === 'guide' ? 'All service guides' : 'All city news';

  if (!item) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">Not in the snapshot</p>
          <h1>We don&apos;t have this page here yet</h1>
          <p className="page-lede">
            This {kind === 'guide' ? 'guide' : 'article'} is not in the portal&apos;s current sync from
            quezoncity.gov.ph. Browse what we have, or check the official site.
          </p>
          <div className="btn-row">
            <Link to={backTo} className="btn btn-primary">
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

  const dateIso =
    kind === 'guide' ? item.modified : (newsItem?.date ?? item.published ?? item.modified);
  const category = kind === 'guide' && guide ? primaryCategory(guide) : 'City news';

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
          {kind === 'guide' && (
            <>
              {' · '}See also{' '}
              <a href={OFFICIAL_LINKS.guides} target="_blank" rel="noreferrer">
                all QCitizen Guides <IconExternal size={14} />
              </a>
            </>
          )}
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
          <div className="qc-content" dangerouslySetInnerHTML={{ __html: item.html }} />
        ) : (
          <p>
            The full text of this {kind === 'guide' ? 'guide' : 'article'} is not available in the
            current snapshot. Read it on the official site:{' '}
            <a href={item.url} target="_blank" rel="noreferrer">
              quezoncity.gov.ph <IconExternal size={14} />
            </a>
          </p>
        )}

        {guide && <RelatedGuides current={guide} />}
        {newsItem && <RelatedNews currentSlug={newsItem.slug} />}
      </article>
    </div>
  );
}
