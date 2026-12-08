import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { formatDate, NEWS, NEWS_SYNCED_AT } from '../lib/qcContent';

export function NewsPage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">City News</p>
        <h1>Latest from Quezon City</h1>
        <p className="page-lede">
          Announcements and stories synced from the official Quezon City Government website — read
          them here, with the source linked on every article. Snapshot synced{' '}
          {formatDate(NEWS_SYNCED_AT)}.
        </p>
        <div className="cards">
          {NEWS.map((n) => (
            <Link key={n.slug} className="card link-card" to={`/news/${n.slug}`}>
              {n.image && (
                <img
                  className="card-thumb"
                  src={n.image}
                  alt=""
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
              <span className="card-link">
                Read here
              </span>
            </Link>
          ))}
        </div>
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
