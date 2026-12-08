import { POPULATION_SERIES, QC_STATS } from '../data/qc';
import { formatCompactPhp, formatPhp, getNepNcrByDepartment, getQCScope } from '../lib/api';
import { useAsync } from '../lib/useAsync';

const NEP_SHORT: Record<string, string> = {
  '18': 'DPWH',
  '17': 'DND',
  '14': 'DILG',
  '38': 'DOTr',
  '07': 'DepEd',
};

export function Statistics() {
  const budget = useAsync(getQCScope);
  const nep = useAsync(getNepNcrByDepartment);
  const nepMax = nep.data?.[0]?.amount ?? 1;
  const maxPop = Math.max(...POPULATION_SERIES.map((p) => p.value));
  const nepPhp = budget.data?.nep.php ?? 0;
  const housePhp = budget.data?.house.php ?? 0;
  const maxBudget = Math.max(nepPhp, housePhp, 1);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Statistics</p>
        <h1>Quezon City at a Glance</h1>
        <p className="page-lede">
          Key figures for the city from the Philippine Statistics Authority, plus the FY2027 national
          budget in scope figures from the BetterGov.ph Budget API.
        </p>

        <div className="stat-grid">
          {QC_STATS.map((s) => (
            <div key={s.label} className="stat-card">
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
              <span className="stat-note">{s.note}</span>
            </div>
          ))}
        </div>

        <h2 id="population" className="page-h2">Population growth</h2>
        <div className="chart-card">
          {POPULATION_SERIES.map((p) => (
            <div key={p.year} className="bar-row">
              <span className="bar-label">{p.year}</span>
              <span className="bar-track" aria-hidden="true">
                <span className="bar-fill" style={{ width: `${(p.value / maxPop) * 100}%` }} />
              </span>
              <span className="bar-value">
                {p.value.toLocaleString('en-PH')}
                <span className="stat-note"> · {p.note}</span>
              </span>
            </div>
          ))}
          <p className="stat-note">
            The most populous city in NCR in both the 2020 Census (2,960,048) and the 2024 POPCEN
            estimate (3,084,270 via PSA PSGC). Commonwealth and Batasan Hills are among the most
            populous barangays in NCR.
          </p>
        </div>

        <h2 id="budget-figures" className="page-h2">FY2027 budget in scope (per version)</h2>
        <div className="chart-card">
          {budget.loading && <p aria-busy="true">Loading budget figures…</p>}
          {budget.error && (
            <p role="alert">
              Budget figures unavailable right now ({budget.error}).{' '}
              <button type="button" className="linklike" onClick={budget.retry}>
                Try again
              </button>
            </p>
          )}
          {budget.data && (
            <>
              <div className="bar-row">
                <span className="bar-label">NEP</span>
                <span className="bar-track" aria-hidden="true">
                  <span className="bar-fill bar-nep" style={{ width: `${(nepPhp / maxBudget) * 100}%` }} />
                </span>
                <span className="bar-value">
                  {formatCompactPhp(nepPhp)} · {budget.data.nep.rows} projects
                </span>
              </div>
              <div className="bar-row">
                <span className="bar-label">House bill</span>
                <span className="bar-track" aria-hidden="true">
                  <span className="bar-fill bar-house" style={{ width: `${(housePhp / maxBudget) * 100}%` }} />
                </span>
                <span className="bar-value">
                  {formatCompactPhp(housePhp)} · {budget.data.house.rows} projects
                </span>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <caption>FY2027 totals per version — compared, never added</caption>
                  <thead>
                    <tr>
                      <th scope="col">Version</th>
                      <th scope="col">Projects</th>
                      <th scope="col">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">NEP (President&apos;s proposal)</th>
                      <td>{budget.data.nep.rows}</td>
                      <td>{formatPhp(nepPhp)}</td>
                    </tr>
                    <tr>
                      <th scope="row">House bill (HB 10858)</th>
                      <td>{budget.data.house.rows}</td>
                      <td>{formatPhp(housePhp)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="stat-note">
                Scope: DPWH lines under Quezon City&apos;s two district engineering offices plus lines
                whose titles name Quezon City (NCR). Amounts are as published, not spending.
              </p>
            </>
          )}
        </div>

        <h2 id="nep-ncr" className="page-h2">NEP 2027 by Department — National Capital Region</h2>
        <p className="page-lede" style={{ marginBottom: '1rem' }}>
          The 2027 National Expenditure Program amounts listed under NCR (region 13), by department.
          Region figures are not Quezon City-only allocations.
        </p>
        {nep.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading NEP regional figures">
            <span className="visually-hidden">Loading NEP regional figures…</span>
          </div>
        )}
        {nep.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>NEP regional figures unavailable right now.</strong> {nep.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={nep.retry}>
              Try again
            </button>
          </div>
        )}
        {nep.data && (
          <>
            <div className="chart-card">
              {nep.data.map((d) => (
                <div key={d.departmentId} className="bar-row">
                  <span className="bar-label">{NEP_SHORT[d.departmentId] ?? d.department}</span>
                  <span className="bar-track" aria-hidden="true">
                    <span
                      className="bar-fill bar-house"
                      style={{ width: `${(d.amount / Math.max(nepMax, 1)) * 100}%` }}
                    />
                  </span>
                  <span className="bar-value">{formatCompactPhp(d.amount)}</span>
                </div>
              ))}
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <caption>Top departments by NEP 2027 amount listed under NCR (region 13)</caption>
                <thead>
                  <tr>
                    <th scope="col">Department</th>
                    <th scope="col">Projects</th>
                    <th scope="col">NEP 2027 amount</th>
                    <th scope="col">vs 2026 GAA</th>
                  </tr>
                </thead>
                <tbody>
                  {nep.data.map((d) => (
                    <tr key={d.departmentId}>
                      <th scope="row">{d.department}</th>
                      <td>{d.count.toLocaleString('en-PH')}</td>
                      <td>{formatPhp(d.amount)}</td>
                      <td>{d.pct != null ? `${d.pct > 0 ? '+' : ''}${d.pct.toFixed(1)}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="stat-note">
              NEP is the President&apos;s 2027 proposal, compared with the 2026 GAA baseline as
              published — not spending. Source: BetterGov.ph Budget API (NEP rollups, region 13 ×
              department).
            </p>
          </>
        )}

        <h2 className="page-h2">Sources</h2>
        <ul className="rules-list">
          <li>Population, barangays, density: PSA 2020 Census of Population and Housing; 2024 estimate from PSA PSGC (2024 POPCEN).</li>
          <li>Land area 171.71 km² and income class: PSA PSGC / PhilAtlas (derived from PSA).</li>
          <li>Budget figures: BetterGov.ph Budget API (live), same data as the budget portal.</li>
        </ul>
      </div>
    </div>
  );
}
