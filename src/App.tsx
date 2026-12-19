import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Link, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { applySeo } from './lib/seo';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';

// Route-level code splitting: only Home + Layout load on the homepage (the LCP
// route); every other page (Bir/zonal data, Elections, Barangays, ...) loads
// on demand so the initial bundle stays small.
const ArticleDetail = lazy(() => import('./pages/ArticleDetail').then((m) => ({ default: m.ArticleDetail })));
const BirPage = lazy(() => import('./pages/Bir').then((m) => ({ default: m.BirPage })));
const Budget = lazy(() => import('./pages/Budget').then((m) => ({ default: m.Budget })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const DepartmentsPage = lazy(() => import('./pages/Departments').then((m) => ({ default: m.DepartmentsPage })));
const DataSourcesPage = lazy(() => import('./pages/DataSources').then((m) => ({ default: m.DataSourcesPage })));
const SearchPage = lazy(() => import('./pages/Search').then((m) => ({ default: m.SearchPage })));
const CouncilorDetail = lazy(() => import('./pages/CouncilorDetail').then((m) => ({ default: m.CouncilorDetail })));
const CouncilMeasuresPage = lazy(() => import('./pages/CouncilMeasures').then((m) => ({ default: m.CouncilMeasuresPage })));
const BarangaysPage = lazy(() => import('./pages/Barangays').then((m) => ({ default: m.BarangaysPage })));
const BarangayDetailPage = lazy(() => import('./pages/Barangays').then((m) => ({ default: m.BarangayDetailPage })));
const ViceMayorPage = lazy(() => import('./pages/CouncilProfiles').then((m) => ({ default: m.ViceMayorPage })));
const CitySecretaryPage = lazy(() => import('./pages/CouncilProfiles').then((m) => ({ default: m.CitySecretaryPage })));
const ElectionsPage = lazy(() => import('./pages/Elections').then((m) => ({ default: m.ElectionsPage })));
const FeedbackPage = lazy(() => import('./pages/Feedback').then((m) => ({ default: m.FeedbackPage })));
const FormerOfficialsPage = lazy(() => import('./pages/FormerOfficials').then((m) => ({ default: m.FormerOfficialsPage })));
const ImpeachmentCourtPage = lazy(() => import('./pages/ImpeachmentCourt').then((m) => ({ default: m.ImpeachmentCourtPage })));
const Government = lazy(() => import('./pages/Government').then((m) => ({ default: m.Government })));
const OfficialDetailPage = lazy(() => import('./pages/Government').then((m) => ({ default: m.OfficialDetailPage })));
const HealthCentersPage = lazy(() => import('./pages/HealthCenters').then((m) => ({ default: m.HealthCentersPage })));
const PwdVerificationPage = lazy(() => import('./pages/PwdVerification').then((m) => ({ default: m.PwdVerificationPage })));
const InfoPage = lazy(() => import('./pages/Info').then((m) => ({ default: m.InfoPage })));
const MirrorPage = lazy(() => import('./pages/MirrorPage').then((m) => ({ default: m.MirrorPage })));
const NewsPage = lazy(() => import('./pages/News').then((m) => ({ default: m.NewsPage })));
const PublicNoticesPage = lazy(() => import('./pages/PublicNotices').then((m) => ({ default: m.PublicNoticesPage })));
const Procurement = lazy(() => import('./pages/Procurement').then((m) => ({ default: m.Procurement })));
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })));
const Statistics = lazy(() => import('./pages/Statistics').then((m) => ({ default: m.Statistics })));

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

const BUDGET_PORTAL = 'https://budget.betterquezoncity.org';

/** /letter on this domain forwards to the budget portal's letter pages
 * (the printed letter URL uses betterquezoncity.org). */
function LetterRedirect() {
  const { slug } = useParams();
  const to = slug ? `${BUDGET_PORTAL}/letter/${encodeURIComponent(slug)}` : `${BUDGET_PORTAL}/letter`;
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
      <Suspense
        fallback={
          <div className="page">
            <div className="container">
              <div className="skeleton" style={{ minHeight: '24rem' }} aria-busy="true">
                <span className="visually-hidden">Loading page…</span>
              </div>
            </div>
          </div>
        }
      >
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ArticleDetail kind="guide" />} />
          <Route path="government" element={<Government />} />
          <Route path="government/councilor/:slug" element={<CouncilorDetail />} />
          <Route path="government/council-measures" element={<CouncilMeasuresPage />} />
          <Route path="government/vice-mayor" element={<ViceMayorPage />} />
          <Route path="government/city-secretary" element={<CitySecretaryPage />} />
          <Route path="government/official/:slug" element={<OfficialDetailPage />} />
          <Route path="government/elections" element={<ElectionsPage />} />
          <Route path="government/former-officials" element={<FormerOfficialsPage />} />
          <Route path="government/impeachment-court" element={<ImpeachmentCourtPage />} />
          <Route path="government/barangays" element={<BarangaysPage />} />
          <Route path="government/barangay/:slug" element={<BarangayDetailPage />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="health-centers" element={<HealthCentersPage />} />
          <Route path="medical-assistance" element={<Navigate to="/services/medical-assistance" replace />} />
          <Route path="pwd-verification" element={<PwdVerificationPage />} />
          <Route path="bir" element={<BirPage />} />
          <Route path="budget" element={<Budget />} />
          <Route path="procurement" element={<Procurement />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="data-sources" element={<DataSourcesPage />} />
          <Route path="search" element={<SearchPage />} />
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
      </Suspense>
    </ErrorBoundary>
  );
}
