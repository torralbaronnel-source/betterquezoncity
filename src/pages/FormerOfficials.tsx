import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { FORMER_OFFICIALS } from '../data/formerOfficials';
import { downloadCsv } from '../lib/csv';

/**
 * Single page for former QC officials with documented court/Ombudsman
 * records. Inclusion rule (see data file): only court decisions or
 * Ombudsman orders, always cited; acquittals shown next to convictions;
 * preventive suspensions clearly labeled as not convictions.
 */
export function FormerOfficialsPage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government · Public Record</p>
        <h1>Former Officials With Documented Cases</h1>
        <p className="page-lede">
          Isang page para sa mga dating opisyal ng Quezon City na may hatol o kautusan ng korte/Ombudsman
          na masasabi sa public record — para alam ng tao kung sino ang may napatunayang kaso ng
          katiwalian, at kung sino ang napawalang-sala. Acquittals are shown next to convictions.
        </p>
        <p className="stat-note">
          <strong>How to read this page (sa simpleng salita):</strong> <em>Convicted</em> = hinatulan ng
          Sandiganbayan (anti-graft court). <em>Preventive suspension</em> = pinahinto muna sa trabaho
          habang dinidinig — hindi pa hatol. <em>Acquitted</em> = napawalang-sala ng korte. Lahat ng
          halaga at parusa ay galing sa desisyon/report na naka-link; wala kaming dinagdag na hinala.
          Pending allegations without a court/Ombudsman action are not listed here. Corrections with
          source links are welcome via GitHub.
        </p>
        <p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() =>
              downloadCsv(
                'qc-former-officials-cases.csv',
                ['person', 'former_office', 'case', 'court_or_body', 'date', 'outcome', 'sources'],
                FORMER_OFFICIALS.flatMap((o) =>
                  o.cases.map((c) => [
                    o.name,
                    o.formerOffice,
                    c.title,
                    c.courtOrBody,
                    c.dateLabel,
                    c.outcome,
                    c.sources.map((s) => s.url).join(' '),
                  ]),
                ),
              )
            }
          >
            Download documented cases (CSV) — free for public reuse with attribution to the cited courts/Ombudsman reports
          </button>
        </p>

        {FORMER_OFFICIALS.map((o) => (
          <article key={o.name} className="chart-card" style={{ marginBottom: '1rem' }}>
            <p className="card-office">Former official</p>
            <h2 style={{ margin: '0.25rem 0 0.25rem' }}>{o.name}</h2>
            <p className="stat-note" style={{ marginTop: 0 }}>{o.formerOffice}</p>
            {o.cases.map((c) => (
              <div key={c.title} style={{ marginTop: '1rem' }}>
                <h3 style={{ marginBottom: '0.25rem' }}>{c.title}</h3>
                <p className="stat-note" style={{ marginTop: 0 }}>
                  {c.courtOrBody} · {c.dateLabel}
                  <br />
                  <strong>Outcome:</strong> {c.outcome}
                </p>
                <p>{c.summary}</p>
                <p className="stat-note">
                  <em>{c.plainTl}</em>
                </p>
                <p className="stat-note">
                  Sources:{' '}
                  {c.sources.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 ? ' · ' : ''}
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.label} <IconExternal size={14} />
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </article>
        ))}

        <h2 className="page-h2">Scope &amp; limits</h2>
        <ul className="rules-list">
          <li>
            This page covers former QC mayors, city administrators, councilors, department heads, and
            barangay officials (punong barangays and treasurers) whose cases reached a court decision
            or an Ombudsman order reported by reputable outlets (SC, Sandiganbayan, Ombudsman, PNA,
            GMA, Inquirer, Rappler, Philstar, ABS-CBN, Tribune, DILG). An incumbent punong barangay
            under Ombudsman preventive suspension (Quirino 3-B, Claro) is included here because the
            order is a documented public record — the same case also appears on that barangay&apos;s
            profile page.
          </li>
          <li>
            It is not a complete list of every QC case ever filed — only entries this portal has
            verified against the cited records as of December 2026. Current officials&apos; documented
            items appear on their own profiles (see, e.g., the Quirino 3-B barangay profile).
          </li>
          <li>
            Amounts are as stated in the decisions/reports (e.g., De Guzman ₱6,411,261.01 loss on the
            supplies case; ₱361,500 indemnity on the ghost-employee case). Appeal status changes —
            tell us with the decision link and we will update the entry.
          </li>
        </ul>
        <p>
          <Link to="/government" className="back-link">← Government directory</Link>
          {' · '}
          <Link to="/government/elections" className="back-link">2025 election results</Link>
        </p>
      </div>
    </div>
  );
}
