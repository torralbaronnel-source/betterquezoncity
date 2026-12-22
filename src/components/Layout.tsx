import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { HOTLINES, MAINTAINER_EMAIL, MAINTAINER_URL, OFFICIAL_LINKS } from '../data/qc';
import { getUsdPhp, getWeather } from '../lib/live';
import { NAV_LABELS_TL, TL_ENABLED, useLang } from '../lib/lang';
import { useAsync } from '../lib/useAsync';
import {
  IconChart,
  IconChevronDown,
  IconClose,
  IconExternal,
  IconFacebook,
  IconMail,
  IconMenu,
  IconPhone,
} from './icons';

interface NavMenuItem {
  label: string;
  to?: string;
  href?: string;
}

interface NavEntry {
  label: string;
  to: string;
  menu?: NavMenuItem[];
}

const NAV: NavEntry[] = [
  {
    label: 'Home',
    to: '/',
    menu: [
      { label: 'Popular Services', to: '/#popular-heading' },
      { label: 'FY2027 Budget Snapshot', to: '/#budget-snapshot-heading' },
      { label: 'History', to: '/#history-heading' },
      { label: 'Weather & Map', to: '/#weather-heading' },
      { label: 'City Leadership', to: '/#leadership-heading' },
      { label: 'Latest Updates', to: '/#updates-heading' },
    ],
  },
  {
    label: 'Services',
    to: '/services',
    menu: [
      { label: 'All service guides', to: '/services' },
      { label: 'Business', to: '/services?category=Business' },
      { label: 'Health', to: '/services?category=Health' },
      { label: 'Assistance', to: '/services?category=Assistance' },
      { label: 'Documents', to: '/services?category=Documents' },
      { label: 'Emergency', to: '/services?category=Emergency' },
      { label: 'Welfare', to: '/services?category=Welfare' },
      { label: 'Youth', to: '/services?category=Youth' },
      { label: 'Employment', to: '/services?category=Employment' },
      { label: 'Clearances', to: '/services?category=Clearances' },
      { label: 'Health centers directory', to: '/health-centers' },
      { label: 'Medical assistance guide', to: '/services/medical-assistance' },
      { label: 'BIR taxes & RDO finder', to: '/bir' },
      { label: 'PWD ID verification (businesses)', to: '/pwd-verification' },
    ],
  },
  {
    label: 'Government',
    to: '/government',
    menu: [
      { label: 'City Council', to: '/government#city-council' },
      { label: 'Council measures search', to: '/government/council-measures' },
      { label: 'Other city officials', to: '/government#city-officials' },
      { label: '2025 election results (all candidates)', to: '/government/elections' },
      { label: 'Former officials — documented cases', to: '/government/former-officials' },
      { label: 'Impeachment court record (2028 ballot)', to: '/government/impeachment-court' },
      { label: 'Barangay Directory (142)', to: '/government/barangays' },
      { label: 'Barangay Officials', to: '/inside/quezon-city-barangay-officials/' },
      { label: 'Department Directory', to: '/departments' },
      { label: 'Organizational Chart', to: '/inside/qc-organizational-chart/' },
      { label: 'Government Directory', to: '/inside/quezon-city-government-directory/' },
      { label: 'QC E-Services', href: OFFICIAL_LINKS.eServices },
    ],
  },
  {
    label: 'Budget',
    to: '/budget',
    menu: [
      { label: 'Budget overview (this portal)', to: '/budget' },
      { label: 'Full budget portal', href: 'https://budget.betterquezoncity.org' },
      { label: 'Budgets 2020–2026 (full portal)', href: 'https://budget.betterquezoncity.org/gaa' },
      { label: 'About the data (full portal)', href: 'https://budget.betterquezoncity.org/about' },
      { label: 'Budget hearings', to: '/budget#hearings' },
      { label: 'Procurement contracts (PhilGEPS)', to: '/procurement' },
      { label: 'City Budget Department', to: '/inside/departments/city-budget-department/' },
    ],
  },
  {
    label: 'Statistics',
    to: '/statistics',
    menu: [
      { label: 'Overview & facts', to: '/statistics' },
      { label: 'Data sources & freshness', to: '/data-sources' },
      { label: 'Population growth', to: '/statistics#population' },
      { label: 'Budget figures', to: '/statistics#budget-figures' },
      { label: 'BIR collections in QC', to: '/bir#collections-heading' },
    ],
  },
  {
    label: 'News',
    to: '/news',
    menu: [
      { label: 'Latest news', to: '/news' },
      { label: 'Public Notices', to: '/public-notices' },
      { label: 'City Programs', to: '/inside/programs/' },
      { label: '@QCGov on Facebook', href: OFFICIAL_LINKS.facebook },
    ],
  },
  {
    label: 'Contact',
    to: '/contact',
    menu: [
      { label: 'Contact page', to: '/contact' },
      { label: 'Emergency hotlines', to: '/contact#hotlines' },
      { label: 'Department Directory', to: '/departments' },
      { label: 'Send a correction or dataset', to: '/feedback' },
    ],
  },
  { label: 'Search', to: '/search' },
];

function ManilaClock() {
  const { t } = useLang();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const formatted = new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);
  return (
    <span aria-label={t(`Quezon City time: ${formatted}`, `Oras sa Quezon City: ${formatted}`)}>
      {formatted} PHT
    </span>
  );
}

/**
 * EN/TL switch. Lives in the utility bar on desktop and in the mobile menu
 * (the utility bar is hidden below 860px, so phones need their own copy).
 */
function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <span className="lang-toggle" role="group" aria-label="Language / Wika">
      <button type="button" className="lang-btn" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        className="lang-btn"
        aria-pressed={lang === 'tl'}
        disabled={!TL_ENABLED}
        title={TL_ENABLED ? undefined : 'Pansamantalang hindi available ang Tagalog (hinuhubog pa)'}
        onClick={() => setLang('tl')}
      >
        TL
      </button>
    </span>
  );
}

function UtilityBar() {
  const weather = useAsync(getWeather);
  const rate = useAsync(getUsdPhp);
  const { t } = useLang();
  return (
    <div className="utility-bar" aria-label={t('Quezon City quick info', 'Mabilisang impormasyon ng Quezon City')}>
      <span className="utility-item utility-clock">
        <ManilaClock />
      </span>
      <span className="utility-item utility-weather utility-hide-sm">
        {weather.data ? `${Math.round(weather.data.tempC)}°C ${weather.data.label}` : '--°C'}
      </span>
      <span className="utility-item utility-rate utility-hide-sm">
        {rate.data ? `1 USD = ₱${rate.data.rate.toFixed(2)}` : '1 USD = ₱--'}
      </span>
      <LangToggle />
    </div>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const { lang, t } = useLang();
  // Only the top-level labels switch language; dropdown items and page
  // content keep their source language (LGU text is published as-is).
  const navLabel = (label: string) => (lang === 'tl' ? (NAV_LABELS_TL[label] ?? label) : label);

  useEffect(() => {
    setOpenMenu(null);
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const hoverCapable = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
  const toggleMenu = (label: string) =>
    setOpenMenu((prev) => (prev === label ? null : label));
  const isActive = (item: NavEntry) =>
    item.label === 'Home'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.to);
  const year = new Date().getFullYear();

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        {t('Skip to main content', 'Lumaktaw sa pangunahing nilalaman')}
      </a>

      <div className="hotline-bar">
        <div className="container hotline-inner">
          <span className="hotline-title">
            <IconPhone size={16} /> {t('Emergency', 'Emergency')}
          </span>
          <div className="ticker" aria-label={t('Emergency hotlines', 'Mga hotline sa emergency')}>
            <div className="ticker-track">
              {[0, 1].map((copy) => (
                <ul key={copy} className="hotline-list" aria-hidden={copy === 1}>
                  {HOTLINES.map((h) => (
                    <li key={h.label}>
                      <a
                        href={`tel:${h.tel}`}
                        tabIndex={copy === 1 ? -1 : undefined}
                        aria-label={`${h.label}: ${h.display}`}
                      >
                        {h.label}: <strong>{h.display}</strong>
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label={t('Better Quezon City — home', 'Better Quezon City — simula')}>
            <img
              className="brand-logo"
              src="/qc-media/site/betterquezoncity-emblem.webp"
              alt=""
              width={68}
              height={68}
            />
            <span>
              <span className="brand-name">Better Quezon City</span>
              <span className="brand-sub">Quezon City, Metro Manila</span>
            </span>
          </Link>
          <UtilityBar />
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? t('Close menu', 'Isara ang menu') : t('Open menu', 'Buksan ang menu')}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
        <nav
          id="main-nav"
          ref={navRef}
          className={open ? 'main-nav open' : 'main-nav'}
          aria-label={t('Sections', 'Mga seksyon')}
        >
          <div className="container">
            <ul>
              {NAV.map((item) => (
                <li
                  key={item.label}
                  className={openMenu === item.label ? 'nav-item open' : 'nav-item'}
                  onMouseEnter={() => {
                    if (item.menu && hoverCapable()) setOpenMenu(item.label);
                  }}
                  onMouseLeave={() => {
                    if (item.menu && hoverCapable()) setOpenMenu(null);
                  }}
                >
                  {item.menu ? (
                    <>
                      <button
                        type="button"
                        className={isActive(item) ? 'nav-link nav-toggle active' : 'nav-link nav-toggle'}
                        aria-haspopup="true"
                        aria-expanded={openMenu === item.label}
                        onClick={() => toggleMenu(item.label)}
                      >
                        {navLabel(item.label)}
                        <IconChevronDown size={16} className={openMenu === item.label ? 'chev open' : 'chev'} />
                      </button>
                      <div className={openMenu === item.label ? 'dropdown open' : 'dropdown'}>
                        <ul>
                          {item.menu.map((m) => (
                            <li key={m.label}>
                              {m.href ? (
                                <a href={m.href} target="_blank" rel="noreferrer">
                                  {m.label} <IconExternal size={14} />
                                </a>
                              ) : (
                                <Link
                                  to={m.to ?? item.to}
                                  onClick={() => {
                                    setOpenMenu(null);
                                    setOpen(false);
                                  }}
                                >
                                  {m.label}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : (
                    <Link
                      to={item.to}
                      className={isActive(item) ? 'nav-link active' : 'nav-link'}
                      onClick={() => setOpen(false)}
                    >
                      {navLabel(item.label)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="lang-in-nav">
              <LangToggle />
            </div>
          </div>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand-col">
            <div className="footer-logo-row">
              <img
                className="footer-logo"
                src="/qc-media/site/betterquezoncity-emblem.webp"
                alt=""
                width={56}
                height={56}
              />
              <span className="footer-name">
                <span>Better</span>
                <span>
                  Quezon City<span className="footer-org">.org</span>
                </span>
              </span>
            </div>
            <p>
              {t(
                'Empowering the people of Quezon City with transparent access to services, programs, and public funds.',
                'Binibigyang-kapangyarihan ang mga taga-Quezon City sa malinaw na pag-access sa serbisyo, programa, at pampublikong pondo.',
              )}
            </p>
            <p className="footer-note">
              {t(
                'An independent community portal — not an official Quezon City Government website. Public information is sourced from official portals and the BetterGov.ph Budget API. Free for public use — no account, no paywall; reuse data with attribution to the source named on each page.',
                'Malayang community portal ito — hindi opisyal na website ng Quezon City Government. Ang pampublikong impormasyon ay mula sa mga opisyal na portal at sa BetterGov.ph Budget API. Libre para sa lahat — walang account, walang bayad; magamit muli ang data kalakip ang pagbanggit sa source na nakasaad sa bawat pahina.',
              )}
            </p>
            <div className="footer-socials">
              <a
                href="https://www.facebook.com/profile.php?id=61597757647128"
                target="_blank"
                rel="noreferrer"
                aria-label={t('Better Quezon City on Facebook', 'Better Quezon City sa Facebook')}
              >
                <IconFacebook size={20} />
              </a>
              <a
                href="https://github.com/torralbaronnel-source/betterquezoncity"
                target="_blank"
                rel="noreferrer"
                aria-label={t('Source code on GitHub', 'Source code sa GitHub')}
              >
                <span aria-hidden="true" className="footer-soc-code">&lt;/&gt;</span>
              </a>
              <a href={`mailto:${MAINTAINER_EMAIL}`} aria-label={t('Email the maintainer', 'I-email ang maintainer')}>
                <IconMail size={20} />
              </a>
              <a
                href="https://budget.bettergov.ph"
                target="_blank"
                rel="noreferrer"
                aria-label={t('BetterGov Budget Portal (national)', 'BetterGov Budget Portal (nasyonal)')}
              >
                <IconChart size={20} />
              </a>
            </div>
          </div>
          <nav aria-label={t('Quick links', 'Mabilisang link')}>
            <p className="footer-heading">{t('Quick Links', 'Mabilisang Link')}</p>
            <ul>
              <li><Link to="/services">{t('Services', 'Serbisyo')}</Link></li>
              <li><Link to="/government">{t('Government', 'Pamahalaan')}</Link></li>
              <li><Link to="/government/barangays">{t('Barangay Directory', 'Direktoryo ng Barangay')}</Link></li>
              <li><Link to="/health-centers">{t('Health Centers', 'Mga Health Center')}</Link></li>
              <li><Link to="/services/medical-assistance">{t('Medical Assistance', 'Tulong Medikal')}</Link></li>
              <li><Link to="/pwd-verification">{t('PWD ID Verification', 'Beripikasyon ng PWD ID')}</Link></li>
              <li><Link to="/budget">{t('Budget & Transparency', 'Budget at Transparency')}</Link></li>
              <li><Link to="/procurement">{t('Procurement Contracts', 'Mga Kontrata sa Procurement')}</Link></li>
              <li><Link to="/statistics">{t('Statistics', 'Estadistika')}</Link></li>
              <li><Link to="/sitemap">Sitemap</Link></li>
              <li><Link to="/feedback">{t('Send a Correction', 'Magpadala ng Koreksyon')}</Link></li>
            </ul>
          </nav>
          <nav aria-label={t('Official resources', 'Mga opisyal na pinagkukunan')}>
            <p className="footer-heading">{t('Resources', 'Mga Pinagkukunan')}</p>
            <ul>
              <li><a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">Quezon City Government <IconExternal size={14} /></a></li>
              <li><a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">QC E-Services <IconExternal size={14} /></a></li>
              <li><a href="https://data.gov.ph" target="_blank" rel="noreferrer">Open Data Philippines <IconExternal size={14} /></a></li>
              <li><a href="https://www.foi.gov.ph" target="_blank" rel="noreferrer">Freedom of Information <IconExternal size={14} /></a></li>
              <li><a href="https://blgf.gov.ph" target="_blank" rel="noreferrer">BLGF Portal <IconExternal size={14} /></a></li>
              <li><a href="https://budget.bettergov.ph" target="_blank" rel="noreferrer">BetterGov Budget Portal <IconExternal size={14} /></a></li>
              <li><a href="https://transparency.bettergov.ph/" target="_blank" rel="noreferrer">BetterGov Transparency Portal <IconExternal size={14} /></a></li>
              <li><a href="https://data.bettergov.ph/" target="_blank" rel="noreferrer">BetterGov Open Data Portal <IconExternal size={14} /></a></li>
              <li><a href="https://saln.bettergov.ph/" target="_blank" rel="noreferrer">SALN Tracker PH <IconExternal size={14} /></a></li>
              <li><a href="https://www.coa.gov.ph/reports/annual-audit-reports/" target="_blank" rel="noreferrer">COA Audit Reports <IconExternal size={14} /></a></li>
              <li><a href="https://comelec.gov.ph/" target="_blank" rel="noreferrer">COMELEC <IconExternal size={14} /></a></li>
            </ul>
          </nav>
          <div className="footer-rail">
            <p className="footer-cost">
              {t('Cost to the People of Quezon City', 'Gastos sa mga taga-Quezon City')} = <strong>₱0</strong>
            </p>
            <Link className="footer-pill" to="/feedback">
              <IconMail size={16} /> Tumulong sa portal
            </Link>
            <a
              className="footer-pill"
              href="https://github.com/torralbaronnel-source/betterquezoncity"
              target="_blank"
              rel="noreferrer"
            >
              <span aria-hidden="true" className="footer-soc-code">&lt;/&gt;</span> {t('Contribute code with us', 'Mag-ambag ng code')}
            </a>
            <a
              className="footer-partner"
              href="https://bettergov.ph"
              target="_blank"
              rel="noreferrer"
              aria-label="BetterGov.ph portal"
            >
              <img src="/qc-media/site/bettergov-logo.webp" alt="BetterGov.ph" width={128} height={33} />
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            © {year} BetterQuezonCity.org · MIT License ·{' '}
            {t(
              'All public information sourced from official government portals.',
              'Lahat ng pampublikong impormasyon ay mula sa opisyal na portal ng pamahalaan.',
            )}
          </span>
          <span className="footer-bottom-links">
            <Link to="/faq">FAQ</Link> · <Link to="/terms">{t('Terms of Use', 'Mga Tuntunin')}</Link> ·{' '}
            <Link to="/privacy">{t('Privacy Policy', 'Patakaran sa Privacy')}</Link> ·{' '}
            <Link to="/accessibility">Accessibility</Link> ·{' '}
            <a href={MAINTAINER_URL} target="_blank" rel="noreferrer">
              {t('Maintained by', 'Pinapanatili ni')} torralbaronnel-source
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
