import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { formatDate, loadNewsPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { useLang } from '../lib/lang';

export function NewsPage() {
  const { t } = useLang();
  const state = useAsync(loadNewsPayload);
  const items = state.data?.items ?? [];

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">{t('City News', 'Balita ng Lungsod')}</p>
        <h1>{t('Latest from Quezon City', 'Mga Pinakabago mula sa Quezon City')}</h1>
        <p className="page-lede">
          {t(
            "Announcements and stories synced from the official Quezon City Government website — read them here, with the source linked on every article. These are the city government's own announcements (LGU source), not independent reporting; for audited, electoral, and statistical records, see the Budget, Elections, and Statistics pages.",
            'Mga anunsyo at kuwento mula sa opisyal na website ng Quezon City Government — basahin dito, may link sa source sa bawat artikulo. Sariling anunsyo ito ng pamahalaang lungsod (LGU source), hindi independiyenteng pag-uulat; para sa audited, electoral, at statistical na rekord, tingnan ang Budget, Elections, at Statistics pages.',
          )}
          {state.data ? t(` Snapshot synced ${formatDate(state.data.fetchedAt)}.`, ` Huling sync ng snapshot: ${formatDate(state.data.fetchedAt)}.`) : ''}
        </p>

        {state.loading && (
          <div className="skeleton" aria-busy="true" aria-label={t('Loading city news', 'Naglo-load ng balita ng lungsod')}>
            <span className="visually-hidden">{t('Loading city news…', 'Naglo-load ng balita ng lungsod…')}</span>
          </div>
        )}

        {state.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>{t('City news unavailable right now.', 'Pansamantalang hindi available ang balita ng lungsod.')}</strong> {state.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={state.retry}>
              {t('Try again', 'Subukan muli')}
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
                <span className="card-link">{t('Read here', 'Basahin dito')}</span>
              </Link>
            ))}
          </div>
        )}

        <p className="section-foot">
          {t('More updates on the official channels:', 'Higit pang update sa opisyal na channel:')}{' '}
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
