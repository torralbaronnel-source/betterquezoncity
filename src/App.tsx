import { useEffect } from 'react';
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { applySeo } from './lib/seo';
import { Layout } from './components/Layout';
import { ArticleDetail } from './pages/ArticleDetail';
import { BirPage } from './pages/Bir';
import { Budget } from './pages/Budget';
import { Contact } from './pages/Contact';
import { DepartmentsPage } from './pages/Departments';
import { CouncilorDetail } from './pages/CouncilorDetail';
import { BarangayDetailPage, BarangaysPage } from './pages/Barangays';
import { CitySecretaryPage, ViceMayorPage } from './pages/CouncilProfiles';
import { ElectionsPage } from './pages/Elections';
import { FeedbackPage } from './pages/Feedback';
import { FormerOfficialsPage } from './pages/FormerOfficials';
import { Government, OfficialDetailPage } from './pages/Government';
import { HealthCentersPage } from './pages/HealthCenters';
import { Home } from './pages/Home';
import { InfoPage } from './pages/Info';
import { MirrorPage } from './pages/MirrorPage';
import { NewsPage } from './pages/News';
import { PublicNoticesPage } from './pages/PublicNotices';
import { Procurement } from './pages/Procurement';
import { Services } from './pages/Services';
import { Statistics } from './pages/Statistics';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    applySeo(pathname);
  }, [pathname]);
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    // querySelector throws on hashes that are not valid selectors (e.g. crafted
    // shared links); fall back to getElementById so the app never crashes on a fragment.
    // Target sections often mount only after async data loads (e.g. /budget#hearings),
    // so poll briefly until the element appears instead of scrolling only once.
    const findEl = (): Element | null => {
      try {
        return document.querySelector(hash);
      } catch {
        try {
          return document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch {
          return null;
        }
      }
    };
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      const el = findEl();
      if (el) {
        el.scrollIntoView();
        window.clearInterval(timer);
      } else if (tries >= 50) {
        window.clearInterval(timer);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);
  return null;
}

const BUDGET_PORTAL = 'https://quezon-city-budget.lovable.app';

/** /letter on this domain forwards to the budget portal's letter pages
 * (the printed letter URL uses betterquezoncity.org). */
function LetterRedirect() {
  const { slug } = useParams();
  const to = slug ? `${BUDGET_PORTAL}/letter/${slug}` : `${BUDGET_PORTAL}/letter`;
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <div className="page">
      <div className="container narrow">
        <p>
          Redirecting to the Quezon City budget portal…{' '}
          <a href={to}>Continue to the letter</a>
        </p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="page">
      <div className="container narrow">
        <p className="eyebrow eyebrow-dark">404</p>
        <h1>Page not found</h1>
        <p className="page-lede">
          The page you are looking for does not exist on this portal. Go back to the{' '}
          <Link to="/">home page</Link> or browse <Link to="/services">city services</Link>.
        </p>
      </div>
    </div>
  );
}

export function App() {
  const { pathname } = useLocation();
  return (
    // Keyed by route: navigating (incl. browser Back) remounts the boundary,
    // so one page's render error never strands every later page.
    <ErrorBoundary key={pathname}>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ArticleDetail kind="guide" />} />
          <Route path="government" element={<Government />} />
          <Route path="government/councilor/:slug" element={<CouncilorDetail />} />
          <Route path="government/vice-mayor" element={<ViceMayorPage />} />
          <Route path="government/city-secretary" element={<CitySecretaryPage />} />
          <Route path="government/official/:slug" element={<OfficialDetailPage />} />
          <Route path="government/elections" element={<ElectionsPage />} />
          <Route path="government/former-officials" element={<FormerOfficialsPage />} />
          <Route path="government/barangays" element={<BarangaysPage />} />
          <Route path="government/barangay/:slug" element={<BarangayDetailPage />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="health-centers" element={<HealthCentersPage />} />
          <Route path="bir" element={<BirPage />} />
          <Route path="budget" element={<Budget />} />
          <Route path="procurement" element={<Procurement />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="public-notices" element={<PublicNoticesPage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="news/:slug" element={<ArticleDetail kind="news" />} />
          <Route path="inside/*" element={<MirrorPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="faq" element={<InfoPage kind="faq" />} />
          <Route path="terms" element={<InfoPage kind="terms" />} />
          <Route path="privacy" element={<InfoPage kind="privacy" />} />
          <Route path="accessibility" element={<InfoPage kind="accessibility" />} />
          <Route path="sitemap" element={<InfoPage kind="sitemap" />} />
          <Route path="letter" element={<LetterRedirect />} />
          <Route path="letter/:slug" element={<LetterRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
