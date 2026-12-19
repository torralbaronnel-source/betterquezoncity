import { Link } from 'react-router-dom';
import { IconArrowRight, IconExternal, IconMail, IconPhone } from '../icons';
import { OFFICIAL_LINKS } from '../../data/qc';
import { MAYOR_SALARY, VICE_MAYOR_SALARY } from '../../data/salaries';
import { formatPhp } from '../../lib/live';

export default function LeadershipSection() {
  return (
    <section className="section section-alt" aria-labelledby="leadership-heading">
            <div className="container">
              <div className="section-head">
                <h2 id="leadership-heading">City Leadership</h2>
                <Link to="/government" className="btn btn-outline">
                  Government directory <IconArrowRight size={18} />
                </Link>
              </div>
              <div className="cards two-cards">
                <article className="card leader-card">
                  <img className="avatar-img" src="/qc-media/site/mayor-joy-belmonte.webp" alt="Mayor Joy Belmonte" width={56} height={56} loading="lazy" decoding="async" />
                  <div>
                    <p className="card-office">City Mayor</p>
                    <h3>Hon. Ma. Josefina &ldquo;Joy&rdquo; G. Belmonte</h3>
                    <p className="stat-note">
                      Monthly salary: SG {MAYOR_SALARY.grade} · {formatPhp(MAYOR_SALARY.step1)}–
                      {formatPhp(MAYOR_SALARY.step8)}
                    </p>
                    <p className="leader-links">
                      <Link to="/government/official/mayor-joy-belmonte">
                        View profile <IconArrowRight size={16} />
                      </Link>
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
                  <img className="avatar-img" src="/qc-media/site/vice-mayor-sotto.webp" alt="Vice Mayor Gian Carlo Sotto" width={56} height={56} loading="lazy" decoding="async" />
                  <div>
                    <p className="card-office">Vice Mayor</p>
                    <h3>Hon. Gian Carlo G. Sotto</h3>
                    <p className="stat-note">
                      Monthly salary: SG {VICE_MAYOR_SALARY.grade} · {formatPhp(VICE_MAYOR_SALARY.step1)}–
                      {formatPhp(VICE_MAYOR_SALARY.step8)}
                    </p>
                    <p className="leader-links">
                      <Link to="/government/vice-mayor">
                        View profile <IconArrowRight size={16} />
                      </Link>
                      <a href={OFFICIAL_LINKS.cityCouncil} target="_blank" rel="noreferrer">
                        City Council <IconExternal size={16} />
                      </a>
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>
  );
}
