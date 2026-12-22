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
import { useLang } from '../lib/lang';

export function Contact() {
  const { t } = useLang();
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">{t('Contact', 'Kontak')}</p>
        <h1>{t('Contact Quezon City Government', 'Kontakin ang Quezon City Government')}</h1>
        <p className="page-lede">
          {t(
            'Reach city offices directly by phone or email. This portal does not collect messages — for official transactions and concerns, use the channels below.',
            'Direktang makipag-ugnayan sa mga opisina ng lungsod sa telepono o email. Hindi tumatanggap ng mensahe ang portal na ito — para sa opisyal na transaksyon at usapin, gamitin ang mga channel sa ibaba.',
          )}
        </p>

        <div className="cards">
          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconPhone size={24} /></span>
            <h3>{t('City Hall Trunkline', 'Trunkline ng City Hall')}</h3>
            <p className="card-desc">
              <a href="tel:+63289884242">(02) 8988-4242</a>
            </p>
            <p className="card-desc">
              <IconClock size={16} />{' '}
              {t(
                'Open to the public daily, 7:00 AM – 5:00 PM (official contact page)',
                'Bukas sa publiko araw-araw, 7:00 AM – 5:00 PM (ayon sa opisyal na contact page)',
              )}
            </p>
            <a className="card-link" href={`mailto:ContactUs@quezoncity.gov.ph`}>
              <IconMail size={16} /> ContactUs@quezoncity.gov.ph
            </a>
          </article>

          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconPhone size={24} /></span>
            <h3>QC Helpline 122 (24/7)</h3>
            <p className="card-desc">
              {t('Dial', 'I-dial ang')} <strong>1</strong>{' '}
              {t('for emergencies (police, fire, disaster, medical, traffic) or', 'para sa emergency (pulis, sunog, sakuna, medikal, trapiko) o')}{' '}
              <strong>2</strong>{' '}
              {t('for public assistance and city service concerns.', 'para sa tulong publiko at usapin sa serbisyo ng lungsod.')}
            </p>
            <a className="card-link" href="tel:122">
              <IconPhone size={16} /> {t('Call 122', 'Tumawag sa 122')}
            </a>
            <a className="card-link" href="mailto:helpdesk@quezoncity.gov.ph">
              <IconMail size={16} /> helpdesk@quezoncity.gov.ph
            </a>
          </article>

          <article className="card">
            <span className="card-icon" aria-hidden="true"><IconMail size={24} /></span>
            <h3>{t("Mayor's Office", 'Opisina ng Alkalde')}</h3>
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
              {t(
                'Quezon City Hall Compound, Diliman, Quezon City. The Citizen Services Department (122 helpline) is at Civic Center Building D, Mayaman St., City Hall Compound.',
                'Quezon City Hall Compound, Diliman, Quezon City. Ang Citizen Services Department (122 helpline) ay sa Civic Center Building D, Mayaman St., City Hall Compound.',
              )}
            </p>
            <a
              className="card-link"
              href="https://www.google.com/maps/search/?api=1&query=Quezon+City+Hall+Diliman"
              target="_blank"
              rel="noreferrer"
            >
              {t('Open in Google Maps', 'Buksan sa Google Maps')} <IconExternal size={16} />
            </a>
          </article>
        </div>

        <h2 id="hotlines" className="page-h2">{t('Emergency & City Hotlines', 'Mga Hotline sa Emergency at Serbisyo')}</h2>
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

        <h2 className="page-h2">{t('Official Channels', 'Mga Opisyal na Channel')}</h2>
        <div className="btn-row">
          <Link className="btn btn-primary" to="/inside/contact-us/">
            {t('Contact Us page', 'Contact Us page')} <IconArrowRight size={18} />
          </Link>
          <Link className="btn btn-outline" to="/departments">
            {t('Department Directory', 'Direktoryo ng Departamento')} <IconArrowRight size={18} />
          </Link>
          <a className="btn btn-outline" href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">
            QC E-Services <IconExternal size={18} />
          </a>
        </div>

        <h2 className="page-h2">{t('Portal Feedback', 'Feedback sa Portal')}</h2>
        <p className="page-lede">
          {t(
            'Found wrong or outdated information on this portal, a broken page, or a public dataset or record that should be added? Send it through the community forms — each submission is checked against its cited public source before anything changes.',
            'May maling o lumang impormasyon sa portal, sirang page, o pampublikong dataset o rekord na dapat idagdag? Ipadala sa pamamagitan ng community forms — sinusuri ang bawat isinusumite laban sa binanggit na pampublikong source bago magbago ang anuman.',
          )}
        </p>
        <div className="btn-row">
          <Link className="btn btn-primary" to="/feedback">
            {t('Send a correction or dataset', 'Magpadala ng koreksyon o dataset')} <IconArrowRight size={18} />
          </Link>
          <a className="btn btn-outline" href={`mailto:${MAINTAINER_EMAIL}`}>
            <IconMail size={18} /> {t('Email the maintainer (confidential)', 'I-email ang maintainer (kumpidensyal)')}
          </a>
        </div>
      </div>
    </div>
  );
}
