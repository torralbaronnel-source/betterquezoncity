import { Link } from 'react-router-dom';
import { BIR_QC_COLLECTIONS_SNAPSHOT } from '../data/bir-collections';
import { PSA_CITY_POPULATION } from '../data/psa-population';
import { formatDate } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

/**
 * Data sources & freshness: every committed snapshot's official source, item
 * count and last sync date (from public/qc-data-manifest.json, regenerated at
 * build time), plus the live APIs this portal calls and dated static data.
 * Kept honest: dates shown are the actual snapshot dates, never "today".
 */

interface ManifestEntry {
  file: string;
  label: string;
  fetchedAt: string | null;
  source: string;
  count: number | null;
}

interface Manifest {
  generatedAt: string;
  entries: ManifestEntry[];
}

function ageLabel(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function DataSourcesPage() {
  const { data, loading, error, retry } = useAsync<Manifest>(async () => {
    const res = await fetch('/qc-data-manifest.json', {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Failed to load the data manifest (${res.status})`);
    return (await res.json()) as Manifest;
  }, []);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">About · Data</p>
        <h1>Data Sources &amp; Freshness</h1>
        <p className="page-lede">
          Saan galing ang bawat dato sa portal na ito, at kailan huling na-sync. Ang mga petsa rito
          ay ang totoong petsa ng snapshot o pinagkukunan — hindi namin ito pinapalitan ng
          &ldquo;ngayon&rdquo;.
        </p>
        <p className="stat-note">
          <strong>Paano ito gumagana:</strong> static site ito na walang backend. Ang LGU content ay
          naka-save na snapshot ng mga pampublikong pahina ng quezoncity.gov.ph (na-sync araw-araw
          ng bot, 02:00 Manila time, kapag may bago), at ang budget/procurement ay live mula sa
          pampublikong API. LGU-published content is labeled as such and is not independently
          verified by this portal; accountability records come from national sources (COA, COMELEC,
          PSA, DBM, BIR, PhilGEPS, Ombudsman/courts).
        </p>

        <h2 className="page-h2">Committed snapshots</h2>
        {loading && (
          <div className="skeleton" style={{ minHeight: '10rem' }} aria-busy="true">
            <span className="visually-hidden">Loading data manifest…</span>
          </div>
        )}
        {error && (
          <p>
            <strong>Could not load the data manifest.</strong> {error}{' '}
            <button type="button" className="link-btn" onClick={retry}>
              Try again
            </button>
          </p>
        )}
        {data && (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <caption>
                  Source, item count and last sync for each snapshot in public/qc-data. Manifest
                  generated {formatDate(data.generatedAt)}.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Dataset</th>
                    <th scope="col">Official source</th>
                    <th scope="col">Items</th>
                    <th scope="col">Last sync</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((e) => (
                    <tr key={e.file}>
                      <td>
                        {e.label}
                        <span className="table-sub">{e.file}</span>
                      </td>
                      <td>{e.source}</td>
                      <td>{e.count ?? '—'}</td>
                      <td>
                        {formatDate(e.fetchedAt)}
                        <span className="table-sub">{ageLabel(e.fetchedAt)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="stat-note">
              A snapshot older than a day means the source published nothing new (the daily sync
              only commits real changes) or the source was unreachable at sync time. If a date
              looks wrong, report it via <Link to="/feedback">Send a correction</Link>.
            </p>
          </>
        )}

        <h2 className="page-h2">Synced daily from BetterGovPH + interactive lookups</h2>
        <ul className="rules-list">
          <li>
            <strong>Budget &amp; hearings:</strong> BetterGov.ph Budget API (budget.bettergov.ph) is
            snapshotted once a day (GitHub Actions) and served from this site for{' '}
            <Link to="/budget">Budget &amp; Transparency</Link>,{' '}
            <Link to="/statistics">Statistics</Link>, and Government district cards; a dash means no
            such line, never zero. Interactive hearing searches beyond the default view are fetched
            on demand and cached in your browser for 24 hours.
          </li>
          <li>
            <strong>Procurement contracts:</strong> PhilGEPS via BetterGov search
            (search2.bettergov.ph) — QC totals, leaderboard, and the default list are snapshotted
            daily; searches, pagination, and award details you open on{' '}
            <Link to="/procurement">Procurement</Link> are fetched on demand and cached in your
            browser for 24 hours.
          </li>
          <li>
            <strong>Weather and USD/PHP rate:</strong> Open-Meteo and a public exchange-rate API,
            snapshotted once a day for the header (no per-visit upstream call).
          </li>
          <li>
            <strong>Dated static references:</strong> PSA census series{' '}
            {PSA_CITY_POPULATION.map((p) => p.year).join(', ')} (
            <Link to="/statistics">Statistics</Link>); BIR collections snapshot through CY
            {BIR_QC_COLLECTIONS_SNAPSHOT.at(-1)?.year} (<Link to="/bir">BIR hub</Link>, dataset 20);
            2025 COMELEC-via-Rappler tally (<Link to="/government/elections">Election Results</Link>
            ); DBM salary schedules (<Link to="/government">Government</Link>).
          </li>
        </ul>
        <p className="stat-note">
          Sections without a usable snapshot show an error with a retry when the upstream API is
          unreachable; they never fall back to invented numbers.
        </p>

        <p>
          <Link to="/statistics" className="back-link">← Statistics</Link>
          {' · '}
          <Link to="/sitemap" className="back-link">Sitemap</Link>
        </p>
      </div>
    </div>
  );
}
