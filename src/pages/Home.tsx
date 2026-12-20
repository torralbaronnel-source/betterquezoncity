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

export function Home() {
  const navigate = useNavigate();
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
          <h1>Quezon City services, records, and budget in one place</h1>
          <p className="hero-sub">
            Find city services, all 142 barangays, officials, public records, and budget data for Quezon
            City — the most populous city in Metro Manila — with the official source linked on every page.
          </p>
          <div className="hero-stats">
            {HERO_STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <span className="hero-stat-label">{s.label}</span>
                <span className={`hero-stat-value ${s.accent}`}>{s.value}</span>
              </div>
            ))}
          </div>
          <p className="hero-source">
            Source: PSA 2020 Census · QC Government →{' '}
            <Link to="/statistics">
              About Quezon City <IconArrowRight size={14} />
            </Link>
          </p>
          <form className="finder" onSubmit={onSearch} role="search">
            <label className="visually-hidden" htmlFor="service-search">
              Find a service
            </label>
            <span className="finder-icon" aria-hidden="true">
              <IconSearch size={20} />
            </span>
            <input
              id="service-search"
              type="search"
              placeholder="Find a service — try “QCitizen ID” or “medical assistance”"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search services
            </button>
          </form>
          <p className="chips-label">Popular:</p>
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
            <strong>Independent community portal.</strong> Better Quezon City is not an official
            government website — for official transactions, use{' '}
            <a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">
              QC E-Services
            </a>{' '}
            or <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a>.
          </p>
        </div>
      </div>

      <section className="section" aria-labelledby="popular-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="popular-heading">Popular Services</h2>
              <p className="section-sub">Official city guides, readable right here — synced from quezoncity.gov.ph.</p>
            </div>
            <Link to="/services" className="btn btn-outline">
              View all services <IconArrowRight size={18} />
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
              <h2 id="updates-heading">Latest Updates</h2>
              <p className="section-sub">Announcements and stories from the official city website — readable here.</p>
            </div>
            <Link to="/news" className="btn btn-outline">
              View all news <IconArrowRight size={18} />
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
                  <span className="card-link">Read here</span>
                </Link>
                ))}
              </>
            )}
            <a className="card link-card" href={OFFICIAL_LINKS.facebook} target="_blank" rel="noreferrer">
              <span className="card-office">Facebook</span>
              <h3>@QCGov</h3>
              <p className="card-desc">Real-time updates, straight from the official city page.</p>
              <span className="card-link">
                Visit page <IconExternal size={16} />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="section section-dark" aria-labelledby="contact-strip-heading">
        <div className="container contact-strip">
          <div>
            <h2 id="contact-strip-heading">Need help?</h2>
            <p>
              In an emergency, dial <strong>QC Helpline 122</strong> (24/7). For city services, visit Quezon City
              Hall or browse the directory.
            </p>
          </div>
          <div className="contact-strip-actions">
            <a className="btn btn-white" href="tel:122">
              <IconPhone size={16} /> Call 122
            </a>
            <Link className="btn btn-outline-light" to="/contact">
              <IconPin size={18} /> Contact information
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
