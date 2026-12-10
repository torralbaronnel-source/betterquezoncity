import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconSearch } from '../components/icons';
import { ELECTION_2025_SOURCE_URL, RACES_2025 } from '../data/elections2025';
import { downloadCsv } from '../lib/csv';
import { loadBarangaysPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

export function ElectionsPage() {
  const totalCandidates = RACES_2025.reduce((n, r) => n + r.candidates.length, 0);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government · Elections</p>
        <h1>2025 Election Results — Complete Record</h1>
        <p className="page-lede">
          Lahat ng kandidato sa 2025 ballot sa Quezon City — panalo man o talo
          ({totalCandidates} candidates sa {RACES_2025.length} races). Ang mga opisyal na
          naka-profile sa portal na ito ay ang mga nanalo sa ibaba; buo ang record dito para
          civic reference ang directory, hindi winners-only showcase.
        </p>
        <p className="stat-note">
          Ang vote figures ay mula sa COMELEC media-server tally na iniulat ng Rappler (99.76% ng
          precincts na naproseso noong May 15, 2025, 2:41 PM; partial at unofficial). Maaaring
          bahagyang magkaiba ang final canvassed totals — halimbawa, ang final proclaimed total ni
          Mayor Belmonte ay 1,030,730 votes. Source:{' '}
          <a href={ELECTION_2025_SOURCE_URL} target="_blank" rel="noreferrer">
            Rappler 2025 Quezon City results <IconExternal size={14} />
          </a>
          . Ang sariling official transmission dashboard ng COMELEC ay nasa{' '}
          <a href="https://2025electionresults.comelec.gov.ph/" target="_blank" rel="noreferrer">
            2025electionresults.comelec.gov.ph <IconExternal size={14} />
          </a>
          .{' '}
          <button
            type="button"
            className="linklike"
            onClick={() =>
              downloadCsv(
                'qc-2025-election-results.csv',
                ['race', 'rank', 'candidate_ballot_name', 'votes', 'result'],
                RACES_2025.flatMap((r) =>
                  r.candidates.map((c, i) => [r.label, i + 1, c.name, c.votes, i < r.seatsWon ? 'Won' : '']),
                ),
              )
            }
          >
            I-download ang buong 2025 results (CSV) — libre para sa public reuse, may attribution sa COMELEC/Rappler
          </button>
          .
        </p>

        {RACES_2025.map((race) => (
          <section key={race.id} aria-labelledby={`race-${race.id}`}>
            <h2 id={`race-${race.id}`} className="page-h2">
              {race.label}
            </h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>
                  {race.label} — {race.candidates.length} candidates, {race.seatsWon} elected
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">Candidate (ballot name)</th>
                    <th scope="col">Votes</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {race.candidates.map((c, i) => {
                    const won = i < race.seatsWon;
                    return (
                      <tr key={c.name}>
                        <td>{i + 1}</td>
                        <th scope="row">{won ? <strong>{c.name}</strong> : c.name}</th>
                        <td>{c.votes.toLocaleString('en-PH')}</td>
                        <td>{won ? 'Won' : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <p className="stat-note">
          Ang council ex-officio seats (Liga ng mga Barangay president at SK Federation president)
          ay pinipili ng kanilang kapwa opisyal, hindi sa citywide ballots, at wala sa tables na ito.
        </p>

        <BarangayElectionsSection />

        <p>
          <Link to="/government" className="back-link">
            ← Directory ng gobyerno
          </Link>
        </p>
      </div>
    </div>
  );
}

/**
 * Barangay-level record: incumbent Punong Barangay and SK Chairperson per
 * barangay (2023 BSKE winners, still in office after the 2026 BSKE was
 * postponed to 2028 under RA 12326). Defeated candidates' per-barangay
 * vote totals are in COMELEC Certificates of Canvass, which are not
 * published as an open per-barangay dataset (checked COMELEC main and
 * regional portals, Rappler, OpenHalalan, and PhilDIGITS — the latter
 * two cover national/local elections only).
 */
function BarangayElectionsSection() {
  const data = useAsync(loadBarangaysPayload);
  const [query, setQuery] = useState('');
  const items = data.data?.items ?? [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.punongBarangay ?? '').toLowerCase().includes(q) ||
        (b.skChairperson ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <section aria-labelledby="barangay-elections-heading">
      <h2 id="barangay-elections-heading" className="page-h2">
        Barangay Elections — 2023 BSKE (142 barangays)
      </h2>
      <p className="page-lede">
        Hindi partisan ang barangay elections. Ang susunod na BSKE ay ipinagpaliban sa November 2028
        (Republic Act No. 12326), kaya nananatili sa puwesto ang mga nahalal noong October 30, 2023.
        Sa ibaba ang kasalukuyang Punong Barangay at SK Chairperson bawat barangay, mula sa
        naka-sync na city directory ng portal na ito.
      </p>
      <p className="stat-note">
        Ang natalong kandidato at per-barangay vote totals ay nakatala sa COMELEC Certificates of
        Canvass / Statements of Votes, na hindi inilalathala bilang open per-barangay dataset.
        Puwedeng humingi ng kopya sa COMELEC (Election Officer, Quezon City / NCR) — tingnan ang{' '}
        <a href="https://comelec.gov.ph/?r=2023BSKE" target="_blank" rel="noreferrer">
          COMELEC 2023 BSKE page <IconExternal size={14} />
        </a>
        .
      </p>

      <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor="barangay-election-search">
          Search barangay races
        </label>
        <span className="finder-icon finder-icon-dark" aria-hidden="true">
          <IconSearch size={20} />
        </span>
        <input
          id="barangay-election-search"
          className="input toolbar-input"
          type="search"
          placeholder="Search by barangay or candidate — try “Sikatuna”"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      {data.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Loading barangay races">
          <span className="visually-hidden">Loading barangay races…</span>
        </div>
      )}
      {data.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>Barangay races unavailable right now.</strong> {data.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={data.retry}>
            Try again
          </button>
        </div>
      )}

      {data.data && (
        <>
          <p className="result-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'barangay' : 'barangays'}
            {query.trim() ? ` matching “${query.trim()}”` : ' shown'}
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Incumbent Punong Barangay and SK Chairperson per Quezon City barangay (2023 BSKE winners)</caption>
              <thead>
                <tr>
                  <th scope="col">Barangay</th>
                  <th scope="col">Punong Barangay (incumbent)</th>
                  <th scope="col">SK Chairperson (incumbent)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.slug}>
                    <th scope="row">
                      <Link to={`/government/barangay/${b.slug}`}>{b.name}</Link>
                    </th>
                    <td>{b.punongBarangay ?? '—'}</td>
                    <td>{b.skChairperson ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
