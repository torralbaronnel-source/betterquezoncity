import { Link } from 'react-router-dom';
import { IconArrowRight, IconExternal } from '../icons';
import { BUDGET_PORTAL_URL } from '../../data/qc';
import { getQCScope } from '../../lib/api';
import { formatCompactPhp } from '../../lib/live';
import { useAsync } from '../../lib/useAsync';

export default function BudgetSnapshot() {
  const scope = useAsync(getQCScope);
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
          // Shaped placeholder (lede + stat-card grid, same layout as the
          // loaded section) so the section keeps its final height while the
          // scope loads — the old single 10rem block let it grow ~500-800px.
          <div aria-busy="true" aria-label="Loading budget figures">
            <div className="skeleton skeleton-lede">
              <span className="visually-hidden">Loading budget figures from the Budget API…</span>
            </div>
            <div className="stat-grid">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="stat-card skeleton-stat" aria-hidden="true">
                  <span className="skeleton-line skeleton-stat-value" />
                  <span className="skeleton-line" style={{ width: '55%' }} />
                  <span className="skeleton-line" style={{ width: '80%' }} />
                </div>
              ))}
            </div>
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
