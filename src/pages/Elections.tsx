import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { ELECTION_2025_SOURCE_URL, RACES_2025 } from '../data/elections2025';

export function ElectionsPage() {
  const totalCandidates = RACES_2025.reduce((n, r) => n + r.candidates.length, 0);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government · Elections</p>
        <h1>2025 Election Results — Complete Record</h1>
        <p className="page-lede">
          Every candidate on the 2025 ballot in Quezon City — winners and defeated candidates
          alike ({totalCandidates} candidates across {RACES_2025.length} races). The officials
          profiled elsewhere on this portal are the winners below; this page keeps the full
          record so the directory is a civic reference, not a winners-only showcase.
        </p>
        <p className="stat-note">
          Vote figures are from the COMELEC media-server tally as reported by Rappler (99.76% of
          precincts processed as of May 15, 2025, 2:41 PM; partial and unofficial). Final canvassed
          totals may differ slightly — for example, Mayor Belmonte’s final proclaimed total was
          1,030,730 votes. Source:{' '}
          <a href={ELECTION_2025_SOURCE_URL} target="_blank" rel="noreferrer">
            Rappler 2025 Quezon City results <IconExternal size={14} />
          </a>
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
          Council ex-officio seats (Liga ng mga Barangay president and SK Federation president)
          are elected by their peers, not in citywide ballots, and are not in these tables.
          Barangay elections (BSKE) are covered separately; this portal’s barangay directory
          lists incumbent officials as published by the city.
        </p>

        <p>
          <Link to="/government" className="back-link">
            ← Government directory
          </Link>
        </p>
      </div>
    </div>
  );
}
