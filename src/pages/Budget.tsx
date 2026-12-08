import { Link } from 'react-router-dom';
import {
  IconExternal,
} from '../components/icons';
import { BUDGET_PORTAL_URL } from '../data/qc';
import {
  BRIDGE_GROUPS,
  BRIDGE_LABELS,
  formatCompactPhp,
  formatPhp,
  getQCScope,
  QC_OFFICES,
} from '../lib/api';
import { useAsync } from '../lib/useAsync';

const OFFICE_DISTRICTS: Record<string, string> = {
  [QC_OFFICES[0]]: 'Serves Districts 1, 2, 5, and 6 — shared total, never split.',
  [QC_OFFICES[1]]: 'Serves Districts 3 and 4 — shared total, never split.',
};

export function Budget() {
  const scope = useAsync(getQCScope);
  const data = scope.data;
  const officeLines = QC_OFFICES.reduce(
    (sum, office) => sum + (data?.byOffice[office] ?? 0),
    0,
  );
  const otherLines = data ? data.total - officeLines : 0;

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Transparency · Budget</p>
        <h1>Quezon City in the FY 2027 National Budget</h1>
        <p className="page-lede">
          Every project the national budget documents list under Quezon City&apos;s DPWH district
          engineering offices, or whose title names Quezon City — what the National Expenditure
          Program (NEP) gave it, what the House bill (HB 10858) gives it, and the page of the source
          document for each figure. The full, searchable ledger lives in the{' '}
          <a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">
            Quezon City budget portal <IconExternal size={16} />
          </a>
          ; this page shows the same live API scope in summary.
        </p>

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

        {data && (
          <>
            <p className="budget-lede">
              <strong>{data.total} projects</strong> for Quezon City in the 2027 budget. The NEP lists{' '}
              {data.nep.rows} of them, for {formatPhp(data.nep.php)}; the House bill lists{' '}
              {data.house.rows}, for {formatPhp(data.house.php)}. The versions are compared, never
              added. Projects found in only one version are candidates to check, not confirmed changes.
              {data.unconfirmed > 0 && (
                <> {data.unconfirmed} matches are unconfirmed pairings flagged by the API.</>
              )}
            </p>

            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-value">{formatPhp(data.nep.php)}</span>
                <span className="stat-label">NEP (per version)</span>
                <span className="stat-note">{data.nep.rows} projects</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{formatPhp(data.house.php)}</span>
                <span className="stat-label">House bill (per version)</span>
                <span className="stat-note">{data.house.rows} projects</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{data.groups.house_only.rows}</span>
                <span className="stat-label">House bill only</span>
                <span className="stat-note">
                  {formatCompactPhp(data.groups.house_only.house_php)} · insertion candidates
                </span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{data.groups.nep_only.rows}</span>
                <span className="stat-label">NEP only</span>
                <span className="stat-note">
                  {formatCompactPhp(data.groups.nep_only.nep_php)} · deletion candidates
                </span>
              </div>
            </div>

            <h2 className="page-h2">What the House bill did to them</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>FY2027 comparison by status — amounts per version, never added together</caption>
                <thead>
                  <tr>
                    <th scope="col">Status</th>
                    <th scope="col">Projects</th>
                    <th scope="col">NEP</th>
                    <th scope="col">House bill</th>
                  </tr>
                </thead>
                <tbody>
                  {BRIDGE_GROUPS.map((g) => {
                    const cell = data.groups[g];
                    return (
                      <tr key={g}>
                        <th scope="row">{BRIDGE_LABELS[g]}</th>
                        <td>{cell.rows}</td>
                        <td>{cell.rows > 0 ? formatCompactPhp(cell.nep_php) : '—'}</td>
                        <td>{cell.rows > 0 ? formatCompactPhp(cell.house_php) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="stat-note">
              A dash means that document has no such line — never zero. Unconfirmed matches are flagged
              in the full portal.
            </p>

            <h2 className="page-h2">DPWH Offices in Scope</h2>
            <div className="cards">
              {QC_OFFICES.map((office) => (
                <article key={office} className="card">
                  <span className="card-office">DPWH District Engineering Office · NCR</span>
                  <h3>{office}</h3>
                  <p className="card-desc">
                    {OFFICE_DISTRICTS[office]} {data.byOffice[office] ?? 0} project lines in this portal.
                  </p>
                  <a
                    className="card-link"
                    href={`${BUDGET_PORTAL_URL}/?office=${encodeURIComponent(office)}#projects`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View its projects <IconExternal size={16} />
                  </a>
                </article>
              ))}
              <article className="card">
                <span className="card-office">Central Office &amp; others</span>
                <h3>Named projects</h3>
                <p className="card-desc">
                  {otherLines} project lines whose titles name Quezon City but are listed under the
                  DPWH Central Office or other offices (named-projects view; shown whole, never split
                  by district).
                </p>
                <a className="card-link" href={`${BUDGET_PORTAL_URL}/#projects`} target="_blank" rel="noreferrer">
                  View all projects <IconExternal size={16} />
                </a>
              </article>
            </div>

            <h2 className="page-h2">How to read these figures</h2>
            <ul className="rules-list">
              <li>Amounts are as published in the 2027 NEP and House Bill 10858. They are not spending.</li>
              <li>The NEP and the House bill are two versions of one budget — compare them, never add them together.</li>
              <li>A project found in only one version is a candidate to check, not a finding.</li>
              <li>A dash means &ldquo;no such line in this document&rdquo;, never zero.</li>
              <li>A shared DPWH office (Tier B) serves several districts; its money is shown once, whole — never split.</li>
              <li>Enacted budgets 2020–2026 are appropriations (authority to spend), not spending, and are never added to the 2027 versions.</li>
            </ul>

            <details className="queries-details">
              <summary>Queries behind these figures</summary>
              <ul>
                {data.queries.map((q, i) => (
                  <li key={i}>
                    {q.label}: {q.total} rows returned by the API, {q.kept} kept in scope
                  </li>
                ))}
              </ul>
              <p className="stat-note">
                Source: <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov.ph Budget API</a>
                {' · '}City budget background: <Link to="/inside/departments/city-budget-department/">QC City Budget Department</Link>
              </p>
            </details>

            {data.disclaimers.length > 0 && (
              <section aria-labelledby="disclaimers-heading">
                <h2 id="disclaimers-heading" className="page-h2">Notices from the Budget API</h2>
                {data.disclaimers.map((d) => (
                  <article key={d.id} className="disclaimer">
                    <h3>{d.title}</h3>
                    <p>{d.body}</p>
                    {d.url && (
                      <p>
                        <a href={d.url} target="_blank" rel="noreferrer">
                          Read more <IconExternal size={14} />
                        </a>
                      </p>
                    )}
                  </article>
                ))}
                {data.notice && <p className="stat-note">{data.notice}</p>}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
