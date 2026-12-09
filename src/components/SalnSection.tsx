import { formatPhp } from '../lib/api';
import { getSalnRecordsFor } from '../data/saln';
import { IconExternal } from './icons';

const OMBUDSMAN_SALN_URL = 'https://www.ombudsman.gov.ph/?page_id=128060';
const GAZETTE_SALN_URL = 'https://www.officialgazette.gov.ph/saln';

/**
 * SALN (Statement of Assets, Liabilities and Net Worth) block for an
 * official profile. Shows declared figures only when they exist in an
 * official public release (see src/data/saln.ts); otherwise it states
 * plainly that no public SALN entry was found and how one may be
 * requested from the Ombudsman under MC No. 3 (2025).
 */
export function SalnSection({ name }: { name: string }) {
  const records = getSalnRecordsFor(name);
  const trackerSearch = `https://saln.bettergov.ph/?q=${encodeURIComponent(name)}`;

  return (
    <section aria-labelledby="saln-heading">
      <h2 id="saln-heading" className="page-h2">
        SALN — Assets, Liabilities &amp; Net Worth
      </h2>

      {records.length > 0 ? (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Declared SALN figures for {name} (as publicly released)</caption>
              <thead>
                <tr>
                  <th scope="col">As of</th>
                  <th scope="col">Total assets</th>
                  <th scope="col">Total liabilities</th>
                  <th scope="col">Net worth</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={`${r.year}-${r.asOf}`}>
                    <th scope="row">
                      {r.asOf}
                      <span className="table-sub">SALN {r.year}</span>
                    </th>
                    <td>{formatPhp(r.assets)}</td>
                    <td>{formatPhp(r.liabilities)}</td>
                    <td>
                      <strong>{formatPhp(r.netWorth)}</strong>
                    </td>
                    <td>
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer">
                        {r.sourceLabel} <IconExternal size={14} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="stat-note">
            Figures are as declared by the official in their SALN and released publicly. A SALN is
            self-declared under oath (RA 6713) — publication does not certify its accuracy.
          </p>
        </>
      ) : (
        <div className="card">
          <p className="card-desc">
            <strong>No SALN entry for {name} in the public databases checked (December 2026).</strong>
          </p>
          <ul className="rules-list">
            <li>
              SALN Tracker PH (BetterGov) currently lists national officials only — President, Vice
              President, senators, and constitutional commissions. Search it for “{name}”:{' '}
              <a href={trackerSearch} target="_blank" rel="noreferrer">
                saln.bettergov.ph search <IconExternal size={14} />
              </a>
            </li>
            <li>
              Members of the House of Representatives release their SALNs voluntarily (16 of 318 had
              done so as of November 2025, per Rappler); local officials file SALNs with the
              Ombudsman (Deputy Ombudsman for Luzon).
            </li>
            <li>
              Under Ombudsman Memorandum Circular No. 3 (2025), copies of SALNs filed with the
              Ombudsman — including local officials’ — may be requested from its Public Assistance
              and Corruption Prevention Office/Bureaus (redacted copies; requesters who publish
              SALN-derived material undertake to furnish the Ombudsman a copy or link within five
              days). See{' '}
              <a href={OMBUDSMAN_SALN_URL} target="_blank" rel="noreferrer">
                how to request a SALN copy <IconExternal size={14} />
              </a>{' '}
              and the{' '}
              <a href={GAZETTE_SALN_URL} target="_blank" rel="noreferrer">
                Official Gazette SALN guide <IconExternal size={14} />
              </a>
              .
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}
