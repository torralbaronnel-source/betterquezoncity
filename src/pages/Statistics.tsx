import { POPULATION_SERIES, QC_STATS } from '../data/qc';
import { PSA_CITY_POPULATION, PSA_GROWTH_RATES, PSA_OPENSTAT_URL } from '../data/psa-population';
import { formatCompactPhp, formatPhp, getNepNcrByDepartment, getQCScope } from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { useAsync } from '../lib/useAsync';

const NEP_SHORT: Record<string, string> = {
  '18': 'DPWH',
  '17': 'DND',
  '14': 'DILG',
  '38': 'DOTr',
  '07': 'DepEd',
};

export function Statistics() {
  // Growth rate ending at each census row (2015 <- 2010-2015, 2020 <- 2015-2020, 2024 <- 2020-2024).
  const rowGrowth: Array<(typeof PSA_GROWTH_RATES)[number] | null> = [
    null,
    PSA_GROWTH_RATES[0],
    PSA_GROWTH_RATES[1],
    PSA_GROWTH_RATES[3],
  ];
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
        <h1>Quezon City sa Maikling Tingin (at a Glance)</h1>
        <p className="page-lede">
          Mga pangunahing numero ng lungsod mula sa Philippine Statistics Authority, plus ang
          FY2027 national budget in-scope figures mula sa BetterGov.ph Budget API.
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

        <h2 id="population" className="page-h2">Paglago ng populasyon</h2>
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
            Ang pinakamalaking populasyon sa NCR sa 2020 Census (2,960,048) at 2024 POPCEN
            estimate (3,084,270 via PSA PSGC) pareho. Kabilang ang Commonwealth at Batasan Hills
            sa mga barangay na may pinakamalaking populasyon sa NCR.
          </p>
        </div>

        <div className="chart-card">
          <h3>PSA census series via OpenSTAT (PXWeb table 0211A6DAPG0)</h3>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Quezon City total population by census (PSA), with annual growth rates</caption>
              <thead>
                <tr>
                  <th scope="col">Census</th>
                  <th scope="col">Reference date</th>
                  <th scope="col">Total population</th>
                  <th scope="col">Annual growth rate</th>
                </tr>
              </thead>
              <tbody>
                {PSA_CITY_POPULATION.map((r, i) => (
                  <tr key={r.year}>
                    <th scope="row">{r.year}</th>
                    <td>{r.referenceDate}</td>
                    <td>{r.population.toLocaleString('en-PH')}</td>
                    <td>
                      {rowGrowth[i]
                        ? `${rowGrowth[i]!.ratePercent.toFixed(2)}% (${rowGrowth[i]!.period})`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="stat-note">
            Source:{' '}
            <a href={PSA_OPENSTAT_URL} target="_blank" rel="noreferrer">
              PSA OpenSTAT (openstat.psa.gov.ph)
            </a>{' '}
            PXWeb API, table 0211A6DAPG0, Quezon City (PSGC 1381300000). Barangay-level 2024 POPCEN
            counts (table 0171A6DTHP6) are on each{' '}
            <a href="/government/barangays">barangay profile</a> and sum to the 2024 city total
            above. Growth slowed sharply in 2015–2020 (0.17%/yr) before rising again in 2020–2024
            (0.99%/yr) — census counts, not registry estimates.{' '}
            <button
              type="button"
              className="linklike"
              onClick={() =>
                downloadCsv(
                  'qc-psa-census-population.csv',
                  ['census_year', 'reference_date', 'total_population', 'annual_growth_rate_percent'],
                  PSA_CITY_POPULATION.map((r, i) => [
                    r.year,
                    r.referenceDate,
                    r.population,
                    rowGrowth[i] ? rowGrowth[i]!.ratePercent : '',
                  ]),
                )
              }
            >
              Download PSA census series (CSV)
            </button>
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
                      <td title={formatPhp(nepPhp)}>{formatCompactPhp(nepPhp)}</td>
                    </tr>
                    <tr>
                      <th scope="row">House bill (HB 10858)</th>
                      <td>{budget.data.house.rows}</td>
                      <td title={formatPhp(housePhp)}>{formatCompactPhp(housePhp)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="stat-note">
                Scope: DPWH lines na nasa ilalim ng dalawang district engineering offices ng
                Quezon City plus lines na may Quezon City sa title (NCR). Ang amounts ay ayon sa
                inilathala, hindi spending.
              </p>
            </>
          )}
        </div>

        <h2 id="nep-ncr" className="page-h2">NEP 2027 ayon sa Department — National Capital Region</h2>
        <p className="page-lede" style={{ marginBottom: '1rem' }}>
          Ang 2027 National Expenditure Program amounts na nakalista sa ilalim ng NCR (region 13),
          ayon sa department. Ang region figures ay hindi Quezon City-only allocations.
        </p>
        {nep.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading NEP regional figures">
            <span className="visually-hidden">Loading NEP regional figures…</span>
          </div>
        )}
        {nep.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Hindi available ngayon ang NEP regional figures.</strong> {nep.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={nep.retry}>
              Subukan ulit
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
                <caption>Mga nangungunang departments ayon sa NEP 2027 amount na nakalista sa NCR (region 13)</caption>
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
                      <td title={formatPhp(d.amount)}>{formatCompactPhp(d.amount)}</td>
                      <td>{d.pct != null ? `${d.pct > 0 ? '+' : ''}${d.pct.toFixed(1)}%` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="stat-note">
              Ang NEP ay 2027 proposal ng Presidente, inihambing sa 2026 GAA baseline ayon sa
              inilathala — hindi spending.
            </p>
          </>
        )}

        <h2 className="page-h2">Mga source</h2>
        <ul className="rules-list">
          <li>Populasyon, barangays, density: PSA 2020 Census of Population and Housing; 2024 estimate mula sa PSA PSGC (2024 POPCEN).</li>
          <li>Land area 171.71 km² at income class: PSA PSGC / PhilAtlas (derived mula sa PSA).</li>
          <li>Budget figures: BetterGov.ph Budget API (live), parehong data ng budget portal.</li>
        </ul>
      </div>
    </div>
  );
}
