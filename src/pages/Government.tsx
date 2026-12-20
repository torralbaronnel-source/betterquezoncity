import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SalnSection } from '../components/SalnSection';
import { SalaryInfo } from '../components/SalaryInfo';
import { TermRecord } from '../components/TermRecord';
import {
  COUNCILOR_SALARY,
  MAYOR_SALARY,
  REPRESENTATIVE_SALARY,
  VICE_MAYOR_SALARY,
} from '../data/salaries';
import {
  IconArrowRight,
  IconExternal,
  IconMail,
  IconPhone,
} from '../components/icons';
import { DISTRICT_REPS, OFFICIAL_LINKS } from '../data/qc';
import { formatCompactPhp, formatPhp, getQCDistricts } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import {
  formatDate,
  groupCouncilors,
  loadCouncilPayload,
} from '../lib/qcCouncil';
import { loadServantsPayload, rewriteQcHtmlLinks } from '../lib/qcContent';
import { applySeo, setPageSeo } from '../lib/seo';

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1).trim()}…` : s;
}

/** Public-servant profiles beyond the council directory: the two ex-officio council chairs, identified by the role line in their official profile text. (Mayor and Vice Mayor are linked from the leadership cards above.) */
function OfficialsSection() {
  const servants = useAsync(loadServantsPayload);

  if (servants.loading) {
    return (
      <>
        <h2 id="city-officials" className="page-h2">Other City Officials</h2>
        <div className="skeleton" aria-busy="true" aria-label="Loading city officials">
          <span className="visually-hidden">Loading city officials…</span>
        </div>
      </>
    );
  }

  if (servants.error || !servants.data) {
    return (
      <>
        <h2 id="city-officials" className="page-h2">Other City Officials</h2>
        <div className="alert-error" role="alert">
          <p>
            <strong>City officials directory unavailable right now.</strong> {servants.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={servants.retry}>
            Try again
          </button>
        </div>
      </>
    );
  }

  const others = servants.data.items.filter((s) =>
    /liga ng mga barangay|sk federation/i.test(s.text.slice(0, 220)),
  );
  if (others.length === 0) {
    return (
      <>
        <h2 id="city-officials" className="page-h2">Other City Officials</h2>
        <p className="stat-note">No additional officials beyond the council directory above.</p>
      </>
    );
  }

  return (
    <>
      <h2 id="city-officials" className="page-h2">Other City Officials</h2>
      <p className="page-lede">
        Public-servant profiles synced from quezoncity.gov.ph, beyond the council directory above
        (synced {formatDate(servants.data.fetchedAt)}).
      </p>
      <div className="cards">
        {others.map((s) => (
          <article key={s.slug} className="card">
            {s.image && (
              <img
                className="councilor-photo"
                src={s.image}
                alt={s.name}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <h3>
              <Link to={`/government/official/${s.slug}`}>{s.name}</Link>
            </h3>
            <p className="card-desc">{truncate(s.text.replace(s.name, '').trim(), 220)}</p>
            <Link className="card-link" to={`/government/official/${s.slug}`}>
              View profile here <IconArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}

/** Internal profile page for a synced public servant (maintained here, sourced from quezoncity.gov.ph). */
export function OfficialDetailPage() {
  const { slug = '' } = useParams();
  const { pathname } = useLocation();
  const servants = useAsync(loadServantsPayload);
  const person = servants.data?.items.find((s) => s.slug === slug);

  useEffect(() => {
    if (!person) return;
    setPageSeo(pathname, {
      title: person.name,
      description: `${person.name} — Quezon City official profile: biography as published by the LGU, term record, salary schedule, SALN status, and cited public records.`,
      image: person.image,
      type: 'profile',
    });
    applySeo(pathname);
  }, [person, pathname]);

  if (servants.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading official profile">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (servants.error || !person) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">City Officials</p>
          <h1>Profile hindi nakita</h1>
          <p className="page-lede">
            {servants.error
              ? `Loading failed: ${servants.error}`
              : 'This official profile is not in the portal’s current sync snapshot.'}
          </p>
          <div className="btn-row">
            {servants.error && (
              <button type="button" className="btn btn-primary" onClick={servants.retry}>
                Try again
              </button>
            )}
            <Link to="/government#city-officials" className="btn btn-outline">
              <IconArrowRight size={18} /> Other city officials
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // The servant profiles are the mayor, vice mayor, district councilors, and
  // the two ex-officio council members (Liga ng mga Barangay and SK
  // Federation presidents) — only the latter two are ex officio.
  const isExOfficio = /liga ng mga barangay|sk federation/i.test((person.text ?? '').slice(0, 220));

  return (
    <div className="page">
      <article className="container narrow">
        <p>
          <Link to="/government#city-officials" className="back-link">
            ← Other city officials
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">City Official</p>
        <h1>{person.name}</h1>
        <p className="article-meta">
          Synced from{' '}
          <a href={person.url} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>{' '}
          · snapshot synced {formatDate(servants.data?.fetchedAt)}
        </p>
        <p className="stat-note">
          Profile text is as published by the Quezon City Government (LGU source); biographical
          and achievements claims have not been independently verified by this portal.
        </p>

        <TermRecord
          name={person.name}
          kind={
            slug === 'mayor-joy-belmonte'
              ? 'mayor'
              : slug === 'vice-mayor-gian-carlo-sotto'
                ? 'vice-mayor'
                : 'official'
          }
          recordKey={slug}
        />

        {slug === 'mayor-joy-belmonte' ? (
          <SalaryInfo
            label="City Mayor"
            entry={MAYOR_SALARY}
            legalBasis="LGC Sec. 455(d) prescribes a minimum monthly compensation corresponding to SG 30 for city mayors."
          />
        ) : slug === 'vice-mayor-gian-carlo-sotto' ? (
          <SalaryInfo
            label="City Vice-Mayor"
            entry={VICE_MAYOR_SALARY}
            legalBasis="LGC Sec. 456(b) prescribes SG 28 for the vice-mayor of a highly urbanized city."
          />
        ) : (
          <SalaryInfo
            label={isExOfficio ? 'City Councilor (ex-officio member)' : 'City Councilor'}
            entry={COUNCILOR_SALARY}
            legalBasis="LGC Sec. 458(b) prescribes SG 27 for sangguniang panlungsod members in highly urbanized cities."
          />
        )}

        {person.image && (
          <figure className="article-hero">
            <img
              src={person.image}
              alt={person.name}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        <details>
          <summary>
            LGU-published profile text (city government&apos;s own description — unverified)
          </summary>
          {person.html ? (
            <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(person.html) }} />
          ) : (
            <p>{person.text}</p>
          )}
        </details>

        <SalnSection name={person.name} />
      </article>
    </div>
  );
}

export function Government() {
  const councilData = useAsync(loadCouncilPayload);
  const councilors = councilData.data?.councilors ?? [];
  const vmName = councilData.data?.viceMayor?.name ?? 'Gian Carlo G. Sotto';
  const vmPhoto = councilData.data?.viceMayor?.photo ?? null;
  const groups = groupCouncilors(councilors);
  const districts = useAsync(getQCDistricts);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government</p>
        <h1>Quezon City Government</h1>
        <p className="page-lede">
          Elected officials and public servants of Quezon City — the city leadership here, the full
          Sangguniang Panlungsod directory synced inside this portal, and Quezon City&apos;s
          representatives in Congress. Always confirm details on{' '}
          <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a>.
        </p>

        <h2 className="page-h2">City Leadership</h2>
        <div className="cards two-cards">
          <article className="card leader-card">
            <img className="avatar-img" src="/qc-media/site/mayor-joy-belmonte.webp" alt="Mayor Joy Belmonte" width={56} height={56} loading="lazy" decoding="async" />
            <div>
              <p className="card-office">City Mayor</p>
              <h3>Hon. Ma. Josefina &ldquo;Joy&rdquo; G. Belmonte</h3>
              <p className="card-desc">
                11th elected mayor of Quezon City since 1939, serving since 2019.
              </p>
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
            {vmPhoto ? (
              <img className="avatar-img" src={vmPhoto} alt={vmName} width={56} height={56} loading="lazy" decoding="async" />
            ) : (
              <span className="avatar" aria-hidden="true">GS</span>
            )}
            <div>
              <p className="card-office">Vice Mayor</p>
              <h3>Hon. {vmName}</h3>
              <p className="card-desc">
                Presiding officer of the Sangguniang Panlungsod (City Council).
              </p>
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

        <h2 id="city-council" className="page-h2">City Council (Sangguniang Panlungsod)</h2>
        <p className="page-lede">
          All {groups.reduce((n, g) => n + g.members.length, 0)} councilors by district — committees,
          contacts, and listed measures copied inside this portal from the official council site
          (directory synced {councilData.data ? formatDate(councilData.data.fetchedAt) : '…'} from{' '}
          <a href="https://qccouncil.quezoncity.gov.ph/councilors" target="_blank" rel="noreferrer">
            qccouncil.quezoncity.gov.ph/councilors <IconExternal size={14} />
          </a>
          ).
        </p>

        {councilData.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading council directory">
            <span className="visually-hidden">Loading council directory…</span>
          </div>
        )}
        {councilData.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Council directory unavailable right now.</strong> {councilData.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={councilData.retry}>
              Try again
            </button>
          </div>
        )}

        {groups.map((group) => (
          <section key={group.district} aria-labelledby={`council-${group.district.replace(/\s/g, '-').toLowerCase()}`}>
            <h3 id={`council-${group.district.replace(/\s/g, '-').toLowerCase()}`} className="page-h2" style={{ marginTop: '1.75rem' }}>
              {group.district} <span className="stat-note">· {group.members.length} councilors</span>
            </h3>
            <div className="cards">
              {group.members.map((c) => (
                <article key={c.slug} className="card">
                  {c.photo && (
                    <img
                      className="councilor-photo"
                      src={c.photo}
                      alt={c.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <p className="card-office">{c.district}</p>
                  <h3>
                    <Link to={`/government/councilor/${c.slug}`}>{c.name}</Link>
                  </h3>
                  {c.committee && <p className="card-desc">{truncate(c.committee, 170)}</p>}
                  {(c.ordinances.length > 0 || c.resolutions.length > 0) && (
                    <p className="stat-note">
                      Listed measures: {c.ordinances.length} ordinances · {c.resolutions.length}{' '}
                      resolutions
                    </p>
                  )}
                  <div className="btn-row" style={{ marginTop: 'auto' }}>
                    <Link className="card-link" to={`/government/councilor/${c.slug}`}>
                      Profile &amp; measures <IconArrowRight size={16} />
                    </Link>
                    {c.email && (
                      <a className="card-link" href={`mailto:${c.email}`} aria-label={`Email ${c.name}`}>
                        <IconMail size={16} /> Email
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <h2 className="page-h2">Quezon City in Congress (2027 Budget Districts)</h2>
        <p className="page-lede">
          House representatives by legislative district with live figures from the BetterGov.ph
          Budget API districts endpoint. Representatives are shown so readers can find their district
          in budget data — nothing here establishes that a representative requested, sponsored, or
          controlled any project or amount. Shared (Tier B) office totals are shown whole, never split.
        </p>
        {districts.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading district figures">
            <span className="visually-hidden">Loading district figures…</span>
          </div>
        )}
        {districts.data && districts.data.length > 0 ? (
          <div className="cards">
            {districts.data.map((d) => (
              <article key={d.id} className="card">
                {d.repPortrait && (
                  <img
                    className="councilor-photo"
                    src={d.repPortrait}
                    alt={d.repName}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <p className="card-office">
                  {d.label} · {d.attributionLabel}
                </p>
                <h3>{d.repName}</h3>
                <p className="card-desc">
                  {d.offices.join(', ')}
                  <br />
                  Monthly salary (SG 31, 2026 schedule):{' '}
                  <strong>
                    {formatPhp(REPRESENTATIVE_SALARY.step1)}–{formatPhp(REPRESENTATIVE_SALARY.step8)}
                  </strong>
                  {d.nepPhp != null && d.hgabPhp != null && (
                    <>
                      <br />
                      2027 whole-office NEP <strong>{formatCompactPhp(d.nepPhp)}</strong> · House bill
                      named projects <strong>{formatCompactPhp(d.hgabPhp)}</strong> (shared totals, not
                      split)
                    </>
                  )}
                </p>
                <div className="btn-row" style={{ marginTop: 'auto' }}>
                  <a className="card-link" href={d.url} target="_blank" rel="noreferrer">
                    District page <IconExternal size={16} />
                  </a>
                  {d.billsUrl && (
                    <a className="card-link" href={d.billsUrl} target="_blank" rel="noreferrer">
                      Bills filed <IconExternal size={16} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : !districts.loading ? (
          <>
            {districts.error && (
              <p className="stat-note" role="alert">
                Live district figures unavailable ({districts.error}) — showing the directory snapshot
                below.
              </p>
            )}
            <div className="cards">
              {DISTRICT_REPS.map((rep) => (
                <article key={rep.district} className="card">
                  <p className="card-office">District {rep.district} · {ORDINALS[rep.district - 1]}</p>
                  <h3>{rep.representative}</h3>
                  <p className="card-desc">
                    {rep.office} · {rep.districtsServedNote}
                    <br />
                    Monthly salary (SG 31, 2026 schedule):{' '}
                    <strong>
                      {formatPhp(REPRESENTATIVE_SALARY.step1)}–{formatPhp(REPRESENTATIVE_SALARY.step8)}
                    </strong>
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
          </>
        ) : null}

        <OfficialsSection />

        <h2 className="page-h2">2025 Elections — Complete Results</h2>
        <p className="page-lede">
          The officials profiled on this page are the winners of the May 2025 elections. The full
          record — every candidate on the ballot, including defeated candidates with their vote
          totals — is kept on a separate page so this directory stays a neutral civic reference.
        </p>
        <p>
          <Link to="/government/elections" className="btn btn-outline">
            View complete 2025 results <IconArrowRight size={18} />
          </Link>
        </p>

        <h2 className="page-h2">Official Directory</h2>
        <div className="cards">
          <Link className="card link-card" to="/government/barangays">
            <span className="card-office">142 barangays</span>
            <h3>Barangay Directory</h3>
            <p>Punong Barangay, councilors, SK chairperson, contacts, and population per barangay — searchable inside this portal.</p>
          </Link>
          <Link className="card link-card" to="/health-centers">
            <span className="card-office">Health</span>
            <h3>Health Centers Directory</h3>
            <p>City health centers with addresses, contact numbers, and directions.</p>
          </Link>
          <Link className="card link-card" to="/departments">
            <span className="card-office">Departments</span>
            <h3>Department Directory</h3>
            <p>Offices, divisions, contact numbers, and citizen charters.</p>
          </Link>
          <Link className="card link-card" to="/inside/qc-organizational-chart/">
            <span className="card-office">Structure</span>
            <h3>Organizational Chart</h3>
            <p>How the city government is organized.</p>
          </Link>
          <Link className="card link-card" to="/inside/quezon-city-government-directory/">
            <span className="card-office">Directory</span>
            <h3>Government Directory</h3>
            <p>Full directory of city government offices.</p>
          </Link>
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
