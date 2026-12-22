import { Suspense, lazy, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import {
  IconArrowRight,
  IconExternal,
  IconPhone,
  IconPin,
  IconSearch,
} from '../components/icons';
import {
  HOTLINES,
  OFFICIAL_LINKS,
} from '../data/qc';
import {
  formatDate,
  loadGuidesSlimPayload,
  loadNewsSlimPayload,
  type QcGuideCard,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { useLang } from '../lib/lang';

const POPULAR_CHIPS = [
  { label: 'QCitizen ID', q: 'QCitizen ID' },
  { label: 'Medical Assistance', q: 'Medical Assistance' },
  { label: 'Business Permit', q: 'Permit' },
  { label: 'Real Property Tax', q: 'Tax' },
  { label: 'Complaints', q: 'Complaint' },
];

const HERO_STATS = [
  { label: 'Population', value: '2,960,048', accent: 'gold' },
  { label: 'Barangays', value: '142', accent: 'green' },
  { label: 'Land area', value: '171.71 km²', accent: 'orange' },
  { label: 'Established', value: '1939', accent: 'sky' },
];

const FEATURED_SLUGS = [
  'how-to-apply-for-a-qcitizen-id',
  'how-do-i-get-medical-assistance-non-covid',
  'payment-centers',
  'how-to-file-a-complaint-in-qc-ireport',
  'qc-scholars-guide',
  'how-to-avail-of-the-pangkabuhayang-qc-program',
];

// Below-fold Home sections load as separate chunks only when they approach
// the viewport; the placeholder reserves height so nothing jumps (CLS) and
// mobile CPUs skip parsing/executing their code during first paint (LCP/TBT).
// Reserve heights are CSS classes (styles.css .reserve-*) tuned per
// breakpoint from measured rendered section heights — a single px guess was
// 400-680px short on mobile, so every section expanded into the reader (CLS).
const BudgetSnapshot = lazy(() => import('../components/home/BudgetSnapshot'));
const HistorySection = lazy(() => import('../components/home/HistorySection'));
const WeatherMap = lazy(() => import('../components/home/WeatherMap'));
const LeadershipSection = lazy(() => import('../components/home/LeadershipSection'));

function BelowFold({ reserveClass, children }: { reserveClass: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '800px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  if (!near) return <div ref={ref} className={reserveClass} aria-hidden="true" />;
  return (
    <div ref={ref}>
      <Suspense fallback={<div className={reserveClass} aria-hidden="true" />}>{children}</Suspense>
    </div>
  );
}

/** Card-shaped placeholders in the same grid as the real cards, so the grid
 * keeps (approximately) its final height while data is in flight — the old
 * single 10rem skeleton let the section grow by ~2,300px on mobile. */
function SkeletonCards({ count, withThumb = false }: { count: number; withThumb?: boolean }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <article key={i} className={withThumb ? 'card skeleton-card skeleton-card-tall' : 'card skeleton-card'} aria-hidden="true">
          {withThumb && <span className="card-thumb skeleton-block" />}
          <span className="card-icon skeleton-block" />
          <span className="skeleton-line" style={{ width: '45%' }} />
          <span className="skeleton-line" />
          <span className="skeleton-line" style={{ width: '80%' }} />
          <span className="skeleton-line" style={{ width: '62%' }} />
        </article>
      ))}
    </>
  );
}

const STAT_LABELS_TL: Record<string, string> = {
  Population: 'Populasyon',
  Barangays: 'Barangay',
  'Land area': 'Lawak ng lupa',
  Established: 'Itinatag',
};

export function Home() {
  const navigate = useNavigate();
  const { t } = useLang();
  const [query, setQuery] = useState('');
  // Guides/news fetch immediately at mount from the slim listing payloads
  // (~21KB gzipped combined vs ~229KB before): on a slow connection they now
  // land before most readers scroll to them, and the shaped skeleton cards
  // hold the sections' heights meanwhile. (Was IO-gated, which reliably
  // delivered the cards into the reader's viewport mid-scroll.)
  const homeData = useAsync(async () => {
    const [g, n] = await Promise.all([loadGuidesSlimPayload(), loadNewsSlimPayload()]);
    return { guides: g.items, news: n.items };
  }, []);
  const allGuides = homeData.data?.guides ?? [];
  const foundFeatured = FEATURED_SLUGS.map((slug) =>
    allGuides.find((g) => g.slug === slug),
  ).filter((g): g is QcGuideCard => g !== undefined);
  const featured =
    foundFeatured.length >= 6
      ? foundFeatured.slice(0, 6)
      : [...foundFeatured, ...allGuides.filter((g) => !foundFeatured.includes(g))].slice(0, 6);
  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigate(query.trim() ? `/services?q=${encodeURIComponent(query.trim())}` : '/services');
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Quezon City · Metro Manila · NCR</p>
          <h1>{t('Quezon City services, records, and budget in one place', 'Mga serbisyo, rekord, at budget ng Quezon City sa isang lugar')}</h1>
          <p className="hero-sub">
            {t(
              'Find city services, all 142 barangays, officials, public records, and budget data for Quezon City — the most populous city in Metro Manila — with the official source linked on every page.',
              'Hanapin ang mga serbisyo ng lungsod, lahat ng 142 barangay, opisyal, pampublikong rekord, at budget ng Quezon City — ang pinakamalaking lungsod sa Metro Manila sa dami ng tao — may link sa opisyal na source sa bawat pahina.',
            )}
          </p>
          <div className="hero-stats">
            {HERO_STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <span className="hero-stat-label">{t(s.label, STAT_LABELS_TL[s.label] ?? s.label)}</span>
                <span className={`hero-stat-value ${s.accent}`}>{s.value}</span>
              </div>
            ))}
          </div>
          <p className="hero-source">
            {t('Source: PSA 2020 Census · QC Government →', 'Pinagmulan: PSA 2020 Census · QC Government →')}{' '}
            <Link to="/statistics">
              {t('About Quezon City', 'Tungkol sa Quezon City')} <IconArrowRight size={14} />
            </Link>
          </p>
          <form className="finder" onSubmit={onSearch} role="search">
            <label className="visually-hidden" htmlFor="service-search">
              {t('Find a service', 'Maghanap ng serbisyo')}
            </label>
            <span className="finder-icon" aria-hidden="true">
              <IconSearch size={20} />
            </span>
            <input
              id="service-search"
              type="search"
              placeholder={t(
                'Find a service — try “QCitizen ID” or “medical assistance”',
                'Maghanap ng serbisyo — subukan ang “QCitizen ID” o “medical assistance”',
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              {t('Search services', 'Maghanap ng serbisyo')}
            </button>
          </form>
          <p className="chips-label">{t('Popular:', 'Sikat:')}</p>
          <ul className="chips">
            {POPULAR_CHIPS.map((chip) => (
              <li key={chip.label}>
                <Link className="chip" to={`/services?q=${encodeURIComponent(chip.q)}`}>
                  {chip.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="trust-strip">
        <div className="container trust-inner">
          <p>
            <strong>{t('Independent community portal.', 'Malayang community portal.')}</strong>{' '}
            {t(
              'Better Quezon City is not an official government website — for official transactions, use',
              'Hindi opisyal na website ng pamahalaan ang Better Quezon City — para sa opisyal na transaksyon, gamitin ang',
            )}{' '}
            <a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">
              QC E-Services
            </a>{' '}
            {t('or', 'o')} <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a>.
          </p>
        </div>
      </div>

      <section className="section" aria-labelledby="popular-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="popular-heading">{t('Popular Services', 'Sikat na Serbisyo')}</h2>
              <p className="section-sub">
                {t(
                  'Official city guides, readable right here — synced from quezoncity.gov.ph.',
                  'Opisyal na gabay ng lungsod, mababasa mismo dito — naka-sync mula sa quezoncity.gov.ph.',
                )}
              </p>
            </div>
            <Link to="/services" className="btn btn-outline">
              {t('View all services', 'Tingnan lahat ng serbisyo')} <IconArrowRight size={18} />
            </Link>
          </div>
          {homeData.loading ? (
            <div className="cards" aria-busy="true" aria-label="Loading service guides">
              <SkeletonCards count={6} />
              <span className="visually-hidden">Loading service guides…</span>
            </div>
          ) : homeData.error ? (
            <div className="alert-error" role="alert">
              <p>
                <strong>Service guides unavailable right now.</strong> {homeData.error}
              </p>
              <button type="button" className="btn btn-primary" onClick={homeData.retry}>
                Try again
              </button>
            </div>
          ) : (
            <div className="cards">
              {featured.map((g) => (
                <ServiceCard key={g.slug} guide={g} />
              ))}
            </div>
          )}
        </div>
      </section>

      <BelowFold reserveClass="reserve-budget"><BudgetSnapshot /></BelowFold>

      <BelowFold reserveClass="reserve-history"><HistorySection /></BelowFold>

      <BelowFold reserveClass="reserve-weather"><WeatherMap /></BelowFold>

      <BelowFold reserveClass="reserve-leadership"><LeadershipSection /></BelowFold>

      <section className="section" aria-labelledby="updates-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="updates-heading">{t('Latest Updates', 'Mga Pinakabago')}</h2>
              <p className="section-sub">
                {t(
                  'Announcements and stories from the official city website — readable here.',
                  'Mga anunsyo at kuwento mula sa opisyal na website ng lungsod — mababasa dito.',
                )}
              </p>
            </div>
            <Link to="/news" className="btn btn-outline">
              {t('View all news', 'Tingnan lahat ng balita')} <IconArrowRight size={18} />
            </Link>
          </div>
          <div className="cards" aria-busy={homeData.loading || undefined}>
            {homeData.loading ? (
              <SkeletonCards count={3} withThumb />
            ) : (
              <>
                {(homeData.data?.news ?? []).slice(0, 3).map((n) => (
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
              </>
            )}
            <a className="card link-card" href={OFFICIAL_LINKS.facebook} target="_blank" rel="noreferrer">
              <span className="card-office">Facebook</span>
              <h3>@QCGov</h3>
              <p className="card-desc">
                {t('Real-time updates, straight from the official city page.', 'Real-time na update mula sa opisyal na page ng lungsod.')}
              </p>
              <span className="card-link">
                {t('Visit page', 'Bisitahin ang page')} <IconExternal size={16} />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="section section-dark" aria-labelledby="contact-strip-heading">
        <div className="container contact-strip">
          <div>
            <h2 id="contact-strip-heading">{t('Need help?', 'Kailangan ng tulong?')}</h2>
            <p>
              {t('In an emergency, dial', 'Sa emergency, tumawag sa')} <strong>QC Helpline 122</strong>{' '}
              {t('(24/7). For city services, visit Quezon City Hall or browse the directory.', '(24/7). Para sa serbisyo ng lungsod, bisitahin ang Quezon City Hall o tingnan ang direktoryo.')}
            </p>
          </div>
          <div className="contact-strip-actions">
            <a className="btn btn-white" href="tel:122">
              <IconPhone size={16} /> {t('Call 122', 'Tumawag sa 122')}
            </a>
            <Link className="btn btn-outline-light" to="/contact">
              <IconPin size={18} /> {t('Contact information', 'Impormasyon sa kontak')}
            </Link>
          </div>
        </div>
      </section>

      <span className="visually-hidden">
        City Hall trunkline {HOTLINES[1]?.display}, email ContactUs@quezoncity.gov.ph
      </span>
    </>
  );
}
