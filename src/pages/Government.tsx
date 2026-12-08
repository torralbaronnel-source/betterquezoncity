import {
  IconExternal,
  IconMail,
  IconPhone,
} from '../components/icons';
import { DISTRICT_REPS, OFFICIAL_LINKS } from '../data/qc';

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

export function Government() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government</p>
        <h1>Quezon City Government</h1>
        <p className="page-lede">
          Elected officials and public servants of Quezon City. This page summarizes the official
          directory — always confirm details on <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a>.
        </p>

        <h2 className="page-h2">City Leadership</h2>
        <div className="cards two-cards">
          <article className="card leader-card">
            <img className="avatar-img" src="/qc-media/site/mayor-joy-belmonte.png" alt="Mayor Joy Belmonte" />
            <div>
              <p className="card-office">City Mayor</p>
              <h3>Hon. Ma. Josefina &ldquo;Joy&rdquo; G. Belmonte</h3>
              <p className="card-desc">
                11th elected mayor of Quezon City since 1939, serving since 2019.
              </p>
              <p className="leader-links">
                <a href="tel:+63289884242">
                  <IconPhone size={16} /> (02) 8988-4242 loc. 8300
                </a>
                <a href="mailto:mayor@quezoncity.gov.ph">
                  <IconMail size={16} /> mayor@quezoncity.gov.ph
                </a>
              </p>
            </div>
          </article>
          <article className="card leader-card">
            <img className="avatar-img" src="/qc-media/site/vice-mayor-sotto.png" alt="Vice Mayor Gian Carlo Sotto" />
            <div>
              <p className="card-office">Vice Mayor</p>
              <h3>Hon. Gian Carlo G. Sotto</h3>
              <p className="card-desc">
                Presiding officer of the Sangguniang Panlungsod (City Council).
              </p>
              <p className="leader-links">
                <a href={OFFICIAL_LINKS.cityCouncil} target="_blank" rel="noreferrer">
                  City Council <IconExternal size={16} />
                </a>
              </p>
            </div>
          </article>
        </div>

        <h2 className="page-h2">Legislative Districts &amp; Representatives</h2>
        <p className="page-lede">
          Representatives are shown so readers can find their district in budget data. Nothing here
          establishes that a representative requested, sponsored, or controlled any project or amount.
          District figures in the budget portal come from DPWH offices (Tier B — shared, never split).
        </p>
        <div className="cards">
          {DISTRICT_REPS.map((rep) => (
            <article key={rep.district} className="card">
              <p className="card-office">District {rep.district} · {ORDINALS[rep.district - 1]}</p>
              <h3>{rep.representative}</h3>
              <p className="card-desc">
                {rep.office} · {rep.districtsServedNote}
              </p>
              <a
                className="card-link"
                href={`https://budget.bettergov.ph/hgab/2027/districts/leg%3Aquezon-city%3A${ORDINALS[rep.district - 1]}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`District ${rep.district} page on budget.bettergov.ph`}
              >
                District page <IconExternal size={16} />
              </a>
            </article>
          ))}
        </div>

        <h2 className="page-h2">Official Directory</h2>
        <div className="cards">
          <a className="card link-card" href={OFFICIAL_LINKS.cityCouncil} target="_blank" rel="noreferrer">
            <span className="card-office">Sangguniang Panlungsod</span>
            <h3>City Council</h3>
            <p>City councilors by district (QCCouncil).</p>
          </a>
          <a className="card link-card" href={OFFICIAL_LINKS.barangays} target="_blank" rel="noreferrer">
            <span className="card-office">142 barangays</span>
            <h3>Barangay Officials</h3>
            <p>Quezon City barangay directory.</p>
          </a>
          <a className="card link-card" href={OFFICIAL_LINKS.departments} target="_blank" rel="noreferrer">
            <span className="card-office">Departments</span>
            <h3>Department Directory</h3>
            <p>Offices, divisions, contact numbers, and citizen charters.</p>
          </a>
          <a className="card link-card" href={OFFICIAL_LINKS.orgChart} target="_blank" rel="noreferrer">
            <span className="card-office">Structure</span>
            <h3>Organizational Chart</h3>
            <p>How the city government is organized.</p>
          </a>
          <a className="card link-card" href={OFFICIAL_LINKS.governmentDirectory} target="_blank" rel="noreferrer">
            <span className="card-office">Directory</span>
            <h3>Government Directory</h3>
            <p>Full directory of city government offices.</p>
          </a>
          <a className="card link-card" href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">
            <span className="card-office">Online</span>
            <h3>QC E-Services</h3>
            <p>Online transactions with the city government.</p>
          </a>
        </div>
      </div>
    </div>
  );
}
