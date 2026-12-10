import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ServiceCard } from '../components/ServiceCard';
import {
  IconArrowRight,
  IconExternal,
  IconMail,
  IconPhone,
  IconPin,
  IconSearch,
} from '../components/icons';
import {
  BUDGET_PORTAL_URL,
  HISTORY,
  HOTLINES,
  OFFICIAL_LINKS,
} from '../data/qc';
import { MAYOR_SALARY, VICE_MAYOR_SALARY } from '../data/salaries';
import {
  formatCompactPhp,
  formatPhp,
  getQCScope,
  getWeather,
} from '../lib/api';
import {
  formatDate,
  loadGuidesPayload,
  loadNewsPayload,
  type QcGuide,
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

function BudgetSnapshot({ enabled }: { enabled: boolean }) {
  const scope = useAsync(getQCScope, [], enabled);
  return (
    <section className="section section-alt" aria-labelledby="budget-snapshot-heading">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 id="budget-snapshot-heading">FY 2027 budget for Quezon City</h2>
            <p className="section-sub">
              Every national-budget project in scope for the city — from the official DPWH offices and
              project titles, via the BetterGov.ph Budget API.
            </p>
          </div>
          <Link to="/budget" className="btn btn-outline">
            Budget details <IconArrowRight size={18} />
          </Link>
        </div>

        {scope.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading budget figures">
            <span className="visually-hidden">Loading budget figures from the Budget API…</span>
          </div>
        )}

        {scope.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Budget figures unavailable right now.</strong> {scope.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={scope.retry}>
              Try again
            </button>
          </div>
        )}

        {scope.data && (
          <>
            <p className="budget-lede">
              The NEP lists {scope.data.nep.rows} of them for {formatCompactPhp(scope.data.nep.php)};
              the House bill lists {scope.data.house.rows} for {formatCompactPhp(scope.data.house.php)}.
              The two versions are compared, never added — projects found in only one version are
              candidates to check, not confirmed changes.
            </p>
            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-value">{scope.data.total}</span>
                <span className="stat-label">Projects in portal</span>
                <span className="stat-note">DPWH district offices + title-named lines</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{formatCompactPhp(scope.data.nep.php)}</span>
                <span className="stat-label">NEP</span>
                <span className="stat-note">{scope.data.nep.rows} projects · the budget the President submits</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{formatCompactPhp(scope.data.house.php)}</span>
                <span className="stat-label">House bill</span>
                <span className="stat-note">{scope.data.house.rows} projects · compared with the NEP</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{scope.data.groups.house_only.rows}</span>
                <span className="stat-label">In House bill only</span>
                <span className="stat-note">
                  {formatCompactPhp(scope.data.groups.house_only.house_php)} · insertion candidates
                </span>
              </div>
            </div>
          </>
        )}

        <p className="section-foot">
          <a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">
            Open the full Quezon City budget portal <IconExternal size={16} />
          </a>{' '}
          — every project with amounts per version, source PDF page, search, filters, and CSV download.
        </p>
      </div>
    </section>
  );
}

function WeatherAndMap() {
  const weather = useAsync(getWeather);
  return (
    <section className="section" aria-labelledby="weather-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="weather-heading">Weather in Quezon City</h2>
          <span className="section-sub">Live from Open-Meteo · City Hall area, Diliman</span>
        </div>
        <div className="two-col">
          <div className="card weather-card">
            {weather.loading && <p aria-busy="true">Loading weather…</p>}
            {weather.error && (
              <p role="alert">
                Weather is unavailable right now. For official advisories, check{' '}
                <a href={OFFICIAL_LINKS.disasterOffice} target="_blank" rel="noreferrer">
                  QCDRRMO
                </a>
                .
              </p>
            )}
            {weather.data && (
              <>
                <p className="weather-now">
                  <span className="weather-temp">{Math.round(weather.data.tempC)}°C</span>
                  <span>
                    {weather.data.label} · Humidity {weather.data.humidity}% · Wind{' '}
                    {Math.round(weather.data.windKmh)} km/h
                  </span>
                </p>
                <ul className="weather-days">
                  {weather.data.daily.slice(0, 4).map((d) => (
                    <li key={d.date}>
                      <strong>
                        {new Intl.DateTimeFormat('en-PH', { weekday: 'short' }).format(
                          new Date(`${d.date}T00:00:00`),
                        )}
                      </strong>
                      <span>{d.label}</span>
                      <span>
                        {Math.round(d.maxC)}° / {Math.round(d.minC)}°
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="stat-note">Updates from Open-Meteo (Asia/Manila). For flood and storm advisories, rely on QCDRRMO and Helpline 122.</p>
              </>
            )}
          </div>
          <iframe
            className="map-frame"
            title="Map of Quezon City Hall, Diliman"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=121.0100%2C14.6300%2C121.0800%2C14.6800&layer=mapnik&marker=14.6509%2C121.0486"
          />
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  // Below-fold sections (guides/news + budget snapshot) fetch only when their
  // section approaches the viewport, keeping the initial load light. The
  // skeleton placeholders reserve height meanwhile, so no layout shift.
  const belowFoldRef = useRef<HTMLElement | null>(null);
  const [belowFoldNear, setBelowFoldNear] = useState(false);
  useEffect(() => {
    const el = belowFoldRef.current;
    if (!el || belowFoldNear) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBelowFoldNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '800px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [belowFoldNear]);
  const homeData = useAsync(async () => {
    const [g, n] = await Promise.all([loadGuidesPayload(), loadNewsPayload()]);
    return { guides: g.items, news: n.items };
  }, [], belowFoldNear);
  const allGuides = homeData.data?.guides ?? [];
  const foundFeatured = FEATURED_SLUGS.map((slug) =>
    allGuides.find((g) => g.slug === slug),
  ).filter((g): g is QcGuide => g !== undefined);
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
          <h1>Welcome to Better Quezon City</h1>
          <p className="hero-sub">
            Access government services, information, and resources for the people of Quezon City — the
            most populous city in Metro Manila.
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

      <section className="section" aria-labelledby="popular-heading" ref={belowFoldRef}>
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
            <div className="skeleton" aria-busy="true" aria-label="Loading service guides">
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

      <BudgetSnapshot enabled={belowFoldNear} />

      <section className="section" aria-labelledby="history-heading">
        <div className="container">
          <p className="eyebrow eyebrow-dark">Brief history</p>
          <h2 id="history-heading">From dream capital to the country&apos;s largest city</h2>
          <ol className="timeline">
            {HISTORY.map((h) => (
              <li key={`${h.year}-${h.title}`}>
                <span className="timeline-year">{h.year}</span>
                <div>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="section-foot">
            Source:{' '}
            <Link to="/inside/about-the-city-government/history/">
              Quezon City Government — History
            </Link>
          </p>
        </div>
      </section>

      <WeatherAndMap />

      <section className="section section-alt" aria-labelledby="leadership-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="leadership-heading">City Leadership</h2>
            <Link to="/government" className="btn btn-outline">
              Government directory <IconArrowRight size={18} />
            </Link>
          </div>
          <div className="cards two-cards">
            <article className="card leader-card">
              <img className="avatar-img" src="/qc-media/site/mayor-joy-belmonte.webp" alt="Mayor Joy Belmonte" width={56} height={56} loading="lazy" decoding="async" />
              <div>
                <p className="card-office">City Mayor</p>
                <h3>Hon. Ma. Josefina &ldquo;Joy&rdquo; G. Belmonte</h3>
                <p className="stat-note">
                  Monthly salary: SG {MAYOR_SALARY.grade} · {formatPhp(MAYOR_SALARY.step1)}–
                  {formatPhp(MAYOR_SALARY.step8)}
                </p>
                <p className="leader-links">
                  <Link to="/government/official/mayor-joy-belmonte">
                    View profile <IconArrowRight size={16} />
                  </Link>
                  <a href="tel:+63289884242">
                    <IconPhone size={16} /> (02) 8988-4242 loc. 8300
                  </a>
                  <a href="mailto:mayor@quezoncity.gov.ph">
                    <IconMail size={16} /> mayor@quezoncity.gov.ph
                  </a>
                </p>
              </div>
            </article>
            <article className="card leader-card">
              <img className="avatar-img" src="/qc-media/site/vice-mayor-sotto.webp" alt="Vice Mayor Gian Carlo Sotto" width={56} height={56} loading="lazy" decoding="async" />
              <div>
                <p className="card-office">Vice Mayor</p>
                <h3>Hon. Gian Carlo G. Sotto</h3>
                <p className="stat-note">
                  Monthly salary: SG {VICE_MAYOR_SALARY.grade} · {formatPhp(VICE_MAYOR_SALARY.step1)}–
                  {formatPhp(VICE_MAYOR_SALARY.step8)}
                </p>
                <p className="leader-links">
                  <Link to="/government/vice-mayor">
                    View profile <IconArrowRight size={16} />
                  </Link>
                  <a href={OFFICIAL_LINKS.cityCouncil} target="_blank" rel="noreferrer">
                    City Council <IconExternal size={16} />
                  </a>
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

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
          <div className="cards">
            {(homeData.data?.news ?? []).slice(0, 3).map((n) => (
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
                <span className="card-link">Read here</span>
              </Link>
            ))}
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
