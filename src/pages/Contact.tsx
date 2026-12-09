import { Link } from 'react-router-dom';
import {
  IconArrowRight,
  IconClock,
  IconExternal,
  IconMail,
  IconPhone,
  IconPin,
} from '../components/icons';
import { HOTLINES, MAINTAINER_EMAIL, OFFICIAL_LINKS } from '../data/qc';

export function Contact() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Contact</p>
        <h1>Contact Quezon City Government</h1>
        <p className="page-lede">
          Reach city offices directly by phone or email. This portal does not collect messages — for
          official transactions and concerns, use the channels below.
        </p>

        <div className="cards">
          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconPhone size={24} /></span>
            <h3>City Hall Trunkline</h3>
            <p className="card-desc">
              <a href="tel:+63289884242">(02) 8988-4242</a>
            </p>
            <p className="card-desc">
              <IconClock size={16} /> Open to the public daily, 7:00 AM – 5:00 PM (official contact page)
            </p>
            <a className="card-link" href={`mailto:ContactUs@quezoncity.gov.ph`}>
              <IconMail size={16} /> ContactUs@quezoncity.gov.ph
            </a>
          </article>

          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconPhone size={24} /></span>
            <h3>QC Helpline 122 (24/7)</h3>
            <p className="card-desc">
              Dial <strong>1</strong> for emergencies (police, fire, disaster, medical, traffic) or{' '}
              <strong>2</strong> for public assistance and city service concerns.
            </p>
            <a className="card-link" href="tel:122">
              <IconPhone size={16} /> Call 122
            </a>
            <a className="card-link" href="mailto:helpdesk@quezoncity.gov.ph">
              <IconMail size={16} /> helpdesk@quezoncity.gov.ph
            </a>
          </article>

          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconMail size={24} /></span>
            <h3>Mayor&apos;s Office</h3>
            <p className="card-desc">
              <a href="tel:+63289884242">(02) 8988-4242 loc. 8300</a>
            </p>
            <a className="card-link" href="mailto:mayor@quezoncity.gov.ph">
              <IconMail size={16} /> mayor@quezoncity.gov.ph
            </a>
          </article>

          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconPin size={24} /></span>
            <h3>Quezon City Hall</h3>
            <p className="card-desc">
              Quezon City Hall Compound, Diliman, Quezon City. The Citizen Services Department (122
              helpline) is at Civic Center Building D, Mayaman St., City Hall Compound.
            </p>
            <a
              className="card-link"
              href="https://www.google.com/maps/search/?api=1&query=Quezon+City+Hall+Diliman"
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps <IconExternal size={16} />
            </a>
          </article>
        </div>

        <h2 id="hotlines" className="page-h2">Emergency &amp; City Hotlines</h2>
        <ul className="hotline-rows">
          {HOTLINES.map((h) => (
            <li key={h.label}>
              <div>
                <strong>{h.label}</strong>
                {h.note && <span className="stat-note"> · {h.note}</span>}
              </div>
              <a className="btn btn-outline" href={`tel:${h.tel}`} aria-label={`Call ${h.label} at ${h.display}`}>
                <IconPhone size={18} /> {h.display}
              </a>
            </li>
          ))}
        </ul>

        <h2 className="page-h2">Official Channels</h2>
        <div className="btn-row">
          <Link className="btn btn-primary" to="/inside/contact-us/">
            Contact Us page <IconArrowRight size={18} />
          </Link>
          <Link className="btn btn-outline" to="/departments">
            Department Directory <IconArrowRight size={18} />
          </Link>
          <a className="btn btn-outline" href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">
            QC E-Services <IconExternal size={18} />
          </a>
        </div>

        <h2 className="page-h2">Portal Feedback</h2>
        <p className="page-lede">
          Found wrong or outdated information on this portal, a broken page, or a public dataset
          or record that should be added? Send it through the community forms — each submission
          is checked against its cited public source before anything changes.
        </p>
        <div className="btn-row">
          <Link className="btn btn-primary" to="/feedback">
            Send a correction or dataset <IconArrowRight size={18} />
          </Link>
          <a className="btn btn-outline" href={`mailto:${MAINTAINER_EMAIL}`}>
            <IconMail size={18} /> Email the maintainer (confidential)
          </a>
        </div>
      </div>
    </div>
  );
}
