import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { IconArrowRight, IconExternal, IconMail, IconPhone, IconSearch } from '../components/icons';
import { getPersonalIssues } from '../data/publicRecord';
import { SK_OFFICIALS_SEED } from '../data/sk-officials';
import { BARANGAY_HONORARIA_MAX } from '../data/salaries';
import { formatPhp } from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { formatDate, loadBarangaysPayload, loadPsa2024Payload, type QcBarangay } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { applySeo, setPageSeo } from '../lib/seo';
import { safeHref } from '../lib/url';

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

function cleanName(s: string): string {
  return s.replace(/&nbsp;?/gi, ' ').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

export function BarangaysPage() {
  const data = useAsync(loadBarangaysPayload);
  const psa = useAsync(loadPsa2024Payload);
  const [query, setQuery] = useState('');
  const items = data.data?.items ?? [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.punongBarangay ?? '').toLowerCase().includes(q) ||
        (b.address ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government</p>
        <h1>Barangay Directory</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{items.length > 0 ? `${items.length} ` : ''}</span>
          official Quezon City barangay profiles synced from quezoncity.gov.ph (snapshot synced{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{data.data ? formatDate(data.data.fetchedAt) : '…'}</span>): Punong Barangay, councilors, SK
          chairperson, contacts, and population — searchable inside this portal.
        </p>
        <p className="stat-note">
          Population and household counts are from the barangay registry (RBI) as published by the
          city — not PSA census figures, so they may differ from Philippine Statistics Authority
          census counts. This directory lists incumbent officials (2023 BSKE winners) as published
          by the city; defeated candidates are not included — see the Elections page for the
          barangay-level record and where complete canvass records may be requested.
        </p>

        {/* Always rendered (disabled until PSA data arrives) so the search
            form below never jumps when the census fetch completes (CLS). */}
        <p>
          <button
            type="button"
            className="btn btn-outline"
            disabled={!psa.data}
            onClick={() => {
              if (!psa.data) return;
              downloadCsv(
                'qc-barangay-psa-2024-population.csv',
                ['barangay', 'total_population_2024', 'household_population_2024', 'households_2024', 'psgc'],
                psa.data.items.map((r) => [r.name, r.totalPopulation, r.householdPopulation, r.households, r.psgc]),
              );
            }}
          >
            Download barangay PSA 2024 population (CSV) — free for public reuse with attribution to PSA
          </button>
        </p>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="barangay-search">
            Search barangays
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="barangay-search"
            className="input toolbar-input"
            type="search"
            placeholder="Search by barangay, punong barangay, or address — try “Sikatuna”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {data.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading barangay directory">
            <span className="visually-hidden">Loading barangay directory…</span>
          </div>
        )}
        {data.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Barangay directory unavailable right now.</strong> {data.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={data.retry}>
              Try again
            </button>
          </div>
        )}

        {data.data && (
          <>
            <p className="result-count" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'barangay' : 'barangays'} found
              {query.trim() ? ` for “${query.trim()}”` : ''}
            </p>
            {filtered.length > 0 ? (
              <div className="cards">
                {filtered.map((b) => (
                  <article key={b.slug} className="card">
                    <p className="card-office">Barangay</p>
                    <h3>
                      <Link to={`/government/barangay/${b.slug}`}>{b.name}</Link>
                    </h3>
                    <p className="card-desc">
                      {b.punongBarangay && (
                        <>
                          Punong Barangay: <strong>{b.punongBarangay}</strong>
                          <br />
                        </>
                      )}
                      {b.skChairperson && (
                        <>
                          SK Chairperson: <strong>{cleanName(b.skChairperson)}</strong>
                          <br />
                        </>
                      )}
                      {b.phone ?? b.address ?? b.intro ?? ''}
                      <span className="stat-note">
                        <br />
                        PB honorarium up to {formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)}
                        /mo (SG {BARANGAY_HONORARIA_MAX.punongBarangay.grade} max)
                      </span>
                    </p>
                    <Link className="card-link" to={`/government/barangay/${b.slug}`}>
                      View profile <IconArrowRight size={16} />
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>Walang barangays na tumugma sa search</h2>
                <p>Try a shorter keyword.</p>
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  Clear search
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function FactCard({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <article className="card">
      <p className="card-office">{label}</p>
      <h3>{value}</h3>
    </article>
  );
}

export function BarangayDetailPage() {
  const { slug = '' } = useParams();
  const { pathname } = useLocation();
  const data = useAsync(loadBarangaysPayload);
  const psaData = useAsync(loadPsa2024Payload);
  const barangay: QcBarangay | undefined = data.data?.items.find((b) => b.slug === slug);

  useEffect(() => {
    if (!barangay) return;
    const facts = [
      barangay.punongBarangay ? `Punong Barangay: ${barangay.punongBarangay}.` : '',
      barangay.skChairperson ? `SK Chairperson: ${barangay.skChairperson}.` : '',
      barangay.population ? `Population ${barangay.population} (PSA 2024).` : '',
    ]
      .filter(Boolean)
      .join(' ');
    setPageSeo(pathname, {
      title: `Barangay ${barangay.name}`,
      description: `${barangay.intro ?? ''} ${facts} Contacts, kagawads, and SK officials where published.`,
      image: barangay.image,
      type: 'article',
    });
    applySeo(pathname);
  }, [barangay, pathname]);

  if (data.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading barangay profile">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (data.error || !barangay) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">Barangay Directory</p>
          <h1>Barangay hindi nakita</h1>
          <p className="page-lede">
            {data.error
              ? `Loading failed: ${data.error}`
              : 'This barangay is not in the portal’s current sync snapshot.'}
          </p>
          <div className="btn-row">
            <Link to="/government/barangays" className="btn btn-outline">
              <IconArrowRight size={18} /> All barangays
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const b = barangay;
  const issues = getPersonalIssues(b.slug);
  const skSeed = SK_OFFICIALS_SEED[b.slug];
  const skKagawads = (b.skCouncilors?.length ? b.skCouncilors : skSeed?.kagawads ?? []).map(cleanName);
  const skSecretary = b.skSecretary ?? skSeed?.secretary ?? null;
  const skTreasurer = b.skTreasurer ?? skSeed?.treasurer ?? null;
  const cleanedCouncilors = [...new Set((b.councilors ?? []).map(cleanName).filter(Boolean))];
  return (
    <div className="page">
      <div className="container narrow">
        <p>
          <Link to="/government/barangays" className="back-link">
            ← All barangays
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">Barangay Directory</p>
        <h1>{b.name}</h1>
        <p className="article-meta">
          Synced from{' '}
          <a href={safeHref(b.url)} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>{' '}
          · snapshot synced {formatDate(data.data?.fetchedAt)}
        </p>

        {b.image && (
          <figure className="article-hero">
            <img
              src={b.image}
              alt={`Barangay ${b.name}`}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        {b.intro && <p className="page-lede">{b.intro}</p>}

        <section aria-labelledby="barangay-officials-heading">
          <h2 id="barangay-officials-heading" className="page-h2">
            Barangay Officials
          </h2>
          <div className="cards">
            <FactCard label="Punong Barangay" value={b.punongBarangay} />
            <FactCard label="SK Chairperson" value={b.skChairperson} />
          </div>
          <p className="stat-note">
            Incumbents below are the 2023 BSKE winners as published on the LGU barangay profile
            (the 2026 BSKE was postponed to 2028 under RA 12326, so 2023 winners remain in office).
            <br />
            <em>Sa simpleng salita: ito ang mga nakaupong opisyal ng barangay ngayon.</em>
          </p>
          <h3>Sangguniang Barangay — Kagawad</h3>
          {cleanedCouncilors.length > 0 ? (
            <ol className="measure-list">
              {cleanedCouncilors.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ol>
          ) : (
            b.officials && <p>{b.officials}</p>
          )}
          <h3 style={{ marginTop: '1.25rem' }}>Sangguniang Kabataan (SK) — Kagawad</h3>
          {skKagawads.length > 0 ? (
            <>
              <ol className="measure-list">
                {skKagawads.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ol>
              {skSecretary && (
                <p>
                  SK Secretary: <strong>{skSecretary}</strong>
                </p>
              )}
              {skTreasurer && (
                <p>
                  SK Treasurer: <strong>{skTreasurer}</strong>
                </p>
              )}
              {skSeed && !b.skCouncilors?.length && (
                <p className="stat-note">
                  Source:{' '}
                  <a href={skSeed.sourceUrl} target="_blank" rel="noreferrer">
                    {skSeed.sourceLabel} <IconExternal size={14} />
                  </a>
                  . (The LGU barangay profile itself lists only the SK Chairperson.)
                </p>
              )}
            </>
          ) : (
            <p className="stat-note">
              SK Kagawad names for this barangay are <strong>not published</strong> on the LGU
              barangay profile page checked (Dec 2026) — only the SK Chairperson (card above) is
              listed there. BetterGov Statistics (PSA OpenSTAT) and OpenHalalan were also checked
              (Dec 2026): neither contains an SK roster — PSA statistics only in the first, and
              national/local election winners only in the second. The full SK winners&apos; list
              is in COMELEC canvass records for the 2023 BSKE; confirm at the barangay hall or
              COMELEC-QC. See also the{' '}
              <Link to="/government/elections">Elections page</Link> barangay-level record.{' '}
              <em>Sa simpleng salita: hindi namin ilalagay ang pangalan kung wala sa public record
              na na-check namin.</em>
            </p>
          )}
        </section>

        <p className="stat-note">
          Honoraria (prescribed maxima, 2026 schedule): Punong Barangay up to{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)}/month (SG{' '}
          {BARANGAY_HONORARIA_MAX.punongBarangay.grade} Step 1); Kagawad up to{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.kagawad.step1)}/month (SG{' '}
          {BARANGAY_HONORARIA_MAX.kagawad.grade} Step 1); SK Chairperson up to{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.skChairperson.step1)}/month (SG{' '}
          {BARANGAY_HONORARIA_MAX.skChairperson.grade} Step 1, pro-rated by attendance). Actual
          amounts are set by barangay appropriation ordinances within these ceilings (LGC Sec. 393
          floors: ₱1,000 Punong Barangay / ₱600 Kagawad).
        </p>

        <div className="cards">
          <FactCard label="Population (RBI)" value={b.population} />
          <FactCard label="Households (RBI)" value={b.households} />
          {(() => {
            const psaRow = psaData.data?.items.find((r) => r.slug === b.slug);
            return psaRow ? (
              <>
                <FactCard
                  label="Population (PSA 2024)"
                  value={psaRow.totalPopulation.toLocaleString('en-PH')}
                />
                <FactCard
                  label="Households (PSA 2024)"
                  value={psaRow.households.toLocaleString('en-PH')}
                />
              </>
            ) : null;
          })()}
          <FactCard label="Average Household Size" value={b.averageHouseholdSize} />
          {b.registeredVoters?.length > 0 && (
            <FactCard label="Registered Voters" value={b.registeredVoters.join(' · ')} />
          )}
          <FactCard
            label="Punong Barangay Honorarium (max)"
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)} /month · SG ${BARANGAY_HONORARIA_MAX.punongBarangay.grade}`}
          />
          <FactCard
            label="Kagawad Honorarium (max)"
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.kagawad.step1)} /month · SG ${BARANGAY_HONORARIA_MAX.kagawad.grade}`}
          />
          <FactCard
            label="SK Chairperson Honorarium (max)"
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.skChairperson.step1)} /month · SG ${BARANGAY_HONORARIA_MAX.skChairperson.grade}`}
          />
        </div>

        <p className="stat-note">
          PSA 2024 = census count as of 01 July 2024 (PSA OpenSTAT, 2024 POPCEN by barangay — an
          independent national count). RBI = barangay registry as published by the LGU. The two
          differ because source and reference date differ; neither replaces the other.{' '}
          <em>Sa simpleng salita: census = bilang ng PSA; RBI = listahan ng barangay.</em>
        </p>

        {issues.length > 0 && (
          <section aria-labelledby="barangay-issues-heading">
            <h2 id="barangay-issues-heading" className="page-h2">
              Public record &amp; issues (barangay officials)
            </h2>
            {issues.map((iss) => (
              <article key={iss.title} className="card" style={{ marginBottom: '1rem' }}>
                <p className="card-office">{iss.dateLabel}</p>
                <h3>{iss.title}</h3>
                <p className="card-desc">{iss.summary}</p>
                <p className="stat-note">
                  <em>{iss.plainTl}</em>
                </p>
                <p className="stat-note">
                  Sources:{' '}
                  {iss.sources.map((s, si) => (
                    <span key={s.url}>
                      {si > 0 ? ' · ' : ''}
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.label} <IconExternal size={14} />
                      </a>
                    </span>
                  ))}
                </p>
              </article>
            ))}
          </section>
        )}

        <h2 className="page-h2">Contact</h2>
        <div className="cards">
          {b.address && (
            <article className="card">
              <p className="card-office">Address</p>
              <p className="card-desc">{b.address}</p>
            </article>
          )}
          {b.phone && (
            <article className="card">
              <p className="card-office">Contact number</p>
              <p className="card-desc">
                <a href={telHref(b.phone)}>
                  <IconPhone size={16} /> {b.phone}
                </a>
              </p>
            </article>
          )}
          {b.email && (
            <article className="card">
              <p className="card-office">Email</p>
              <p className="card-desc">
                <a href={`mailto:${b.email}`}>
                  <IconMail size={16} /> {b.email}
                </a>
              </p>
            </article>
          )}
        </div>

        <p className="stat-note">
          SALN: barangay officials file their Statements of Assets, Liabilities and Net Worth with
          the Ombudsman (Deputy Ombudsman for Luzon). Copies may be requested under Ombudsman
          Memorandum Circular No. 3 (2025) — see{' '}
          <a href="https://www.ombudsman.gov.ph/?page_id=128060" target="_blank" rel="noreferrer">
            how to request a SALN copy <IconExternal size={14} />
          </a>
          .
        </p>
        <p className="stat-note">
          Always confirm details on the{' '}
          <a href={safeHref(b.url)} target="_blank" rel="noreferrer">
            official barangay page <IconExternal size={14} />
          </a>
          .
        </p>
      </div>
    </div>
  );
}
