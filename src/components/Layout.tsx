import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { HOTLINES, MAINTAINER_URL, OFFICIAL_LINKS } from '../data/qc';
import { getUsdPhp, getWeather } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { IconClose, IconExternal, IconMenu, IconPhone } from './icons';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services', end: false },
  { to: '/government', label: 'Government', end: false },
  { to: '/budget', label: 'Budget', end: false },
  { to: '/statistics', label: 'Statistics', end: false },
  { to: '/news', label: 'News', end: false },
  { to: '/contact', label: 'Contact', end: false },
];

function ManilaClock() {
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
  return <span aria-label={`Quezon City time: ${formatted}`}>{formatted} PHT</span>;
}

function UtilityBar() {
  const weather = useAsync(getWeather);
  const rate = useAsync(getUsdPhp);
  return (
    <div className="utility-bar" aria-label="Quezon City quick info">
      <span className="utility-item utility-clock">
        <ManilaClock />
      </span>
      <span className="utility-item utility-hide-sm">
        {weather.data ? `${Math.round(weather.data.tempC)}°C ${weather.data.label}` : '--°C'}
      </span>
      <span className="utility-item utility-hide-sm">
        {rate.data ? `1 USD = ₱${rate.data.rate.toFixed(2)}` : '1 USD = ₱--'}
      </span>
    </div>
  );
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <div className="hotline-bar">
        <div className="container hotline-inner">
          <span className="hotline-title">
            <IconPhone size={16} /> Emergency
          </span>
          <div className="ticker" aria-label="Emergency hotlines">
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
          <Link to="/" className="brand" aria-label="Better Quezon City — home">
            <img
              className="brand-logo"
              src="/qc-media/site/betterquezoncity-logo.svg"
              alt=""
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
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
        <nav id="main-nav" className={open ? 'main-nav open' : 'main-nav'} aria-label="Sections">
          <div className="container">
            <ul>
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <p className="footer-brand">Better Quezon City</p>
            <p>
              Empowering the people of Quezon City with transparent access to services, programs, and
              public funds.
            </p>
            <p className="footer-note">
              An independent community portal — not an official Quezon City Government website. Public
              information is sourced from official portals and the BetterGov.ph Budget API.
            </p>
          </div>
          <nav aria-label="Quick links">
            <p className="footer-heading">Quick Links</p>
            <ul>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/government">Government</Link></li>
              <li><Link to="/budget">Budget &amp; Transparency</Link></li>
              <li><Link to="/statistics">Statistics</Link></li>
              <li><Link to="/sitemap">Sitemap</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/terms">Terms of Use</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/accessibility">Accessibility</Link></li>
            </ul>
          </nav>
          <nav aria-label="Official resources">
            <p className="footer-heading">Official Resources</p>
            <ul>
              <li><a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">Quezon City Government <IconExternal size={14} /></a></li>
              <li><a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">QC E-Services <IconExternal size={14} /></a></li>
              <li><a href="https://data.gov.ph" target="_blank" rel="noreferrer">Open Data Philippines <IconExternal size={14} /></a></li>
              <li><a href="https://www.foi.gov.ph" target="_blank" rel="noreferrer">Freedom of Information <IconExternal size={14} /></a></li>
              <li><a href="https://blgf.gov.ph" target="_blank" rel="noreferrer">BLGF Portal <IconExternal size={14} /></a></li>
              <li><a href="https://budget.bettergov.ph" target="_blank" rel="noreferrer">BetterGov Budget Portal <IconExternal size={14} /></a></li>
            </ul>
          </nav>
        </div>
        <div className="container footer-bottom">
          <span>Cost to the People of Quezon City = ₱0</span>
          <span>
            © {year} Better Quezon City · MIT License ·{' '}
            <a href={MAINTAINER_URL} target="_blank" rel="noreferrer">Maintained by torralbaronnel-source</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
