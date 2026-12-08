import { POPULATION_SERIES, QC_STATS } from '../data/qc';
import { formatCompactPhp, formatPhp, getQCScope } from '../lib/api';
import { useAsync } from '../lib/useAsync';

export function Statistics() {
  const budget = useAsync(getQCScope);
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
