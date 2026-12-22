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
import { safeHref, telHref } from '../lib/url';
import { useLang } from '../lib/lang';

function cleanName(s: string): string {
  return s.replace(/&nbsp;?/gi, ' ').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

export function BarangaysPage() {
  const { t } = useLang();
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
        <p className="eyebrow eyebrow-dark">{t('Government', 'Pamahalaan')}</p>
        <h1>{t('Barangay Directory', 'Direktoryo ng Barangay')}</h1>
        <p className="page-lede">
          <span className="lede-slot" style={{ minWidth: '4ch' }}>{items.length > 0 ? `${items.length} ` : ''}</span>
          {t(
            'official Quezon City barangay profiles synced from quezoncity.gov.ph (snapshot synced',
            'opisyal na profile ng barangay ng Quezon City, naka-sync mula sa quezoncity.gov.ph (huling sync',
          )}{' '}
          <span className="lede-slot" style={{ minWidth: '11ch' }}>{data.data ? formatDate(data.data.fetchedAt) : '…'}</span>
          {t(
            '): Punong Barangay, councilors, SK chairperson, contacts, and population — searchable inside this portal.',
            '): Punong Barangay, konsehal, SK chairperson, kontak, at populasyon — hinahanap sa loob ng portal.',
          )}
        </p>
        <p className="stat-note">
          {t(
            'Population and household counts are from the barangay registry (RBI) as published by the city — not PSA census figures, so they may differ from Philippine Statistics Authority census counts. This directory lists incumbent officials (2023 BSKE winners) as published by the city; defeated candidates are not included — see the Elections page for the barangay-level record and where complete canvass records may be requested.',
            'Ang populasyon at bilang ng sambahayan ay mula sa barangay registry (RBI) na inilathala ng lungsod — hindi PSA census figures, kaya maaaring magkaiba sa bilang ng Philippine Statistics Authority. Nakalista rito ang mga nanunungkulan (nanalo sa 2023 BSKE) ayon sa inilathala ng lungsod; wala ang mga natalong kandidato — tingnan ang Elections page para sa rekord sa antas ng barangay at kung saan makakahiling ng kumpletong canvass records.',
          )}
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
            {t(
              'Download barangay PSA 2024 population (CSV) — free for public reuse with attribution to PSA',
              'I-download ang populasyon ng barangay (PSA 2024, CSV) — libreng gamitin muli kalakip ang pagbanggit sa PSA',
            )}
          </button>
        </p>

        <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="visually-hidden" htmlFor="barangay-search">
            {t('Search barangays', 'Maghanap ng barangay')}
          </label>
          <span className="finder-icon finder-icon-dark" aria-hidden="true">
            <IconSearch size={20} />
          </span>
          <input
            id="barangay-search"
            className="input toolbar-input"
            type="search"
            placeholder={t(
              'Search by barangay, punong barangay, or address — try “Sikatuna”',
              'Maghanap ayon sa barangay, punong barangay, o address — subukan ang “Sikatuna”',
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {data.loading && (
          <div className="skeleton" aria-busy="true" aria-label={t('Loading barangay directory', 'Naglo-load ng direktoryo ng barangay')}>
            <span className="visually-hidden">{t('Loading barangay directory…', 'Naglo-load ng direktoryo ng barangay…')}</span>
          </div>
        )}
        {data.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>{t('Barangay directory unavailable right now.', 'Pansamantalang hindi available ang direktoryo ng barangay.')}</strong> {data.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={data.retry}>
              {t('Try again', 'Subukan muli')}
            </button>
          </div>
        )}

        {data.data && (
          <>
            <p className="result-count" aria-live="polite">
              {t(`${filtered.length} ${filtered.length === 1 ? 'barangay' : 'barangays'} found`, `${filtered.length} barangay ang nakita`)}
              {query.trim() ? t(` for “${query.trim()}”`, ` para sa “${query.trim()}”`) : ''}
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
                        {t('PB honorarium up to', 'Honorarium ng PB hanggang')} {formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)}
                        {t('/mo (SG', '/buwan (SG')} {BARANGAY_HONORARIA_MAX.punongBarangay.grade} {t('max)', 'max)')}
                      </span>
                    </p>
                    <Link className="card-link" to={`/government/barangay/${b.slug}`}>
                      {t('View profile', 'Tingnan ang profile')} <IconArrowRight size={16} />
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>{t('No barangays matched your search', 'Walang barangay na tumugma sa search')}</h2>
                <p>{t('Try a shorter keyword.', 'Subukan ang mas maikling salita.')}</p>
                <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
                  {t('Clear search', 'Alisin ang search')}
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
  const { t } = useLang();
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
          <p className="eyebrow eyebrow-dark">{t('Barangay Directory', 'Direktoryo ng Barangay')}</p>
          <h1>{t('Barangay not found', 'Barangay hindi nakita')}</h1>
          <p className="page-lede">
            {data.error
              ? t(`Loading failed: ${data.error}`, `Nabigo ang pag-load: ${data.error}`)
              : t('This barangay is not in the portal’s current sync snapshot.', 'Wala ang barangay na ito sa kasalukuyang sync snapshot ng portal.')}
          </p>
          <div className="btn-row">
            <Link to="/government/barangays" className="btn btn-outline">
              <IconArrowRight size={18} /> {t('All barangays', 'Lahat ng barangay')}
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
            ← {t('All barangays', 'Lahat ng barangay')}
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">{t('Barangay Directory', 'Direktoryo ng Barangay')}</p>
        <h1>{b.name}</h1>
        <p className="article-meta">
          {t('Synced from', 'Naka-sync mula sa')}{' '}
          <a href={safeHref(b.url)} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>{' '}
          · {t('snapshot synced', 'huling sync ng snapshot')} {formatDate(data.data?.fetchedAt)}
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
            {t('Barangay Officials', 'Mga Opisyal ng Barangay')}
          </h2>
          <div className="cards">
            <FactCard label="Punong Barangay" value={b.punongBarangay} />
            <FactCard label="SK Chairperson" value={b.skChairperson} />
          </div>
          <p className="stat-note">
            {t(
              'Incumbents below are the 2023 BSKE winners as published on the LGU barangay profile (the 2026 BSKE was postponed to 2028 under RA 12326, so 2023 winners remain in office).',
              'Ang mga nakalista sa ibaba ay ang mga nanalo sa 2023 BSKE ayon sa profile ng barangay sa LGU (naurong sa 2028 ang 2026 BSKE sa ilalim ng RA 12326, kaya nananatili sa pwesto ang mga nanalo noong 2023).',
            )}
            <br />
            <em>Sa simpleng salita: ito ang mga nakaupong opisyal ng barangay ngayon.</em>
          </p>
          <h3>{t('Sangguniang Barangay', 'Sangguniang Barangay')} — Kagawad</h3>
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
              {t('SK Kagawad names for this barangay are', 'Ang mga pangalan ng SK Kagawad ng barangay na ito ay')}{' '}
              <strong>{t('not published', 'hindi naka-publish')}</strong>{' '}
              {t(
                'on the LGU barangay profile page checked (Dec 2026) — only the SK Chairperson (card above) is listed there. BetterGov Statistics (PSA OpenSTAT) and OpenHalalan were also checked (Dec 2026): neither contains an SK roster — PSA statistics only in the first, and national/local election winners only in the second. The full SK winners’ list is in COMELEC canvass records for the 2023 BSKE; confirm at the barangay hall or COMELEC-QC. See also the',
                'sa profile page ng barangay sa LGU na sinuri (Disyembre 2026) — ang SK Chairperson lang (card sa itaas) ang nakalista doon. Sinuri rin ang BetterGov Statistics (PSA OpenSTAT) at OpenHalalan (Disyembre 2026): wala sa alinman ang SK roster — PSA statistics lang sa una, at national/local election winners lang sa pangalawa. Nasa COMELEC canvass records ng 2023 BSKE ang kumpletong listahan ng nanalong SK; kumpirmahin sa barangay hall o COMELEC-QC. Tingnan din ang rekord sa antas ng barangay sa',
              )}{' '}
              <Link to="/government/elections">Elections page</Link>.{' '}
              <em>Sa simpleng salita: hindi namin ilalagay ang pangalan kung wala sa public record
              na na-check namin.</em>
            </p>
          )}
        </section>

        <p className="stat-note">
          {t('Honoraria (prescribed maxima, 2026 schedule): Punong Barangay up to', 'Honoraria (itinakdang maximum, 2026): Punong Barangay hanggang')}{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)}{t('/month (SG', '/buwan (SG')}{' '}
          {BARANGAY_HONORARIA_MAX.punongBarangay.grade} {t('Step 1); Kagawad up to', 'Step 1); Kagawad hanggang')}{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.kagawad.step1)}{t('/month (SG', '/buwan (SG')}{' '}
          {BARANGAY_HONORARIA_MAX.kagawad.grade} {t('Step 1); SK Chairperson up to', 'Step 1); SK Chairperson hanggang')}{' '}
          {formatPhp(BARANGAY_HONORARIA_MAX.skChairperson.step1)}{t('/month (SG', '/buwan (SG')}{' '}
          {BARANGAY_HONORARIA_MAX.skChairperson.grade}{' '}
          {t(
            'Step 1, pro-rated by attendance). Actual amounts are set by barangay appropriation ordinances within these ceilings (LGC Sec. 393 floors: ₱1,000 Punong Barangay / ₱600 Kagawad).',
            'Step 1, pro-rated ayon sa attendance). Ang aktwal na halaga ay itinatakda ng appropriation ordinance ng barangay sa loob ng ceiling na ito (pinakamababa sa LGC Sec. 393: ₱1,000 Punong Barangay / ₱600 Kagawad).',
          )}
        </p>

        <div className="cards">
          <FactCard label={t('Population (RBI)', 'Populasyon (RBI)')} value={b.population} />
          <FactCard label={t('Households (RBI)', 'Sambahayan (RBI)')} value={b.households} />
          {(() => {
            const psaRow = psaData.data?.items.find((r) => r.slug === b.slug);
            return psaRow ? (
              <>
                <FactCard
                  label={t('Population (PSA 2024)', 'Populasyon (PSA 2024)')}
                  value={psaRow.totalPopulation.toLocaleString('en-PH')}
                />
                <FactCard
                  label={t('Households (PSA 2024)', 'Sambahayan (PSA 2024)')}
                  value={psaRow.households.toLocaleString('en-PH')}
                />
              </>
            ) : null;
          })()}
          <FactCard label={t('Average Household Size', 'Karaniwang Laki ng Sambahayan')} value={b.averageHouseholdSize} />
          {b.registeredVoters?.length > 0 && (
            <FactCard label={t('Registered Voters', 'Nakarehistrong Botante')} value={b.registeredVoters.join(' · ')} />
          )}
          <FactCard
            label={t('Punong Barangay Honorarium (max)', 'Honorarium ng Punong Barangay (max)')}
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.punongBarangay.step1)} /${t('month', 'buwan')} · SG ${BARANGAY_HONORARIA_MAX.punongBarangay.grade}`}
          />
          <FactCard
            label={t('Kagawad Honorarium (max)', 'Honorarium ng Kagawad (max)')}
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.kagawad.step1)} /${t('month', 'buwan')} · SG ${BARANGAY_HONORARIA_MAX.kagawad.grade}`}
          />
          <FactCard
            label={t('SK Chairperson Honorarium (max)', 'Honorarium ng SK Chairperson (max)')}
            value={`${formatPhp(BARANGAY_HONORARIA_MAX.skChairperson.step1)} /${t('month', 'buwan')} · SG ${BARANGAY_HONORARIA_MAX.skChairperson.grade}`}
          />
        </div>

        <p className="stat-note">
          {t(
            'PSA 2024 = census count as of 01 July 2024 (PSA OpenSTAT, 2024 POPCEN by barangay — an independent national count). RBI = barangay registry as published by the LGU. The two differ because source and reference date differ; neither replaces the other.',
            'PSA 2024 = bilang ng census noong 01 Hulyo 2024 (PSA OpenSTAT, 2024 POPCEN per barangay — independiyenteng national count). RBI = barangay registry ayon sa inilathala ng LGU. Nagkaiba ang dalawa dahil magkaiba ang source at petsa ng sanggunian; hindi pinapalitan ng isa ang isa.',
          )}{' '}
          <em>Sa simpleng salita: census = bilang ng PSA; RBI = listahan ng barangay.</em>
        </p>

        {issues.length > 0 && (
          <section aria-labelledby="barangay-issues-heading">
            <h2 id="barangay-issues-heading" className="page-h2">
              {t('Public record & issues (barangay officials)', 'Pampublikong rekord at isyu (mga opisyal ng barangay)')}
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

        <h2 className="page-h2">{t('Contact', 'Kontak')}</h2>
        <div className="cards">
          {b.address && (
            <article className="card">
              <p className="card-office">{t('Address', 'Address')}</p>
              <p className="card-desc">{b.address}</p>
            </article>
          )}
          {b.phone && (
            <article className="card">
              <p className="card-office">{t('Contact number', 'Numero ng kontak')}</p>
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
          {t(
            'SALN: barangay officials file their Statements of Assets, Liabilities and Net Worth with the Ombudsman (Deputy Ombudsman for Luzon). Copies may be requested under Ombudsman Memorandum Circular No. 3 (2025) — see',
            'SALN: ang mga opisyal ng barangay ang nagsusumite ng Statement of Assets, Liabilities and Net Worth sa Ombudsman (Deputy Ombudsman for Luzon). Makakahiling ng kopya sa ilalim ng Ombudsman Memorandum Circular No. 3 (2025) — tingnan ang',
          )}{' '}
          <a href="https://www.ombudsman.gov.ph/?page_id=128060" target="_blank" rel="noreferrer">
            {t('how to request a SALN copy', 'paano humingi ng kopya ng SALN')} <IconExternal size={14} />
          </a>
          .
        </p>
        <p className="stat-note">
          {t('Always confirm details on the', 'Laging i-kumpirma ang detalye sa')}{' '}
          <a href={safeHref(b.url)} target="_blank" rel="noreferrer">
            {t('official barangay page', 'opisyal na page ng barangay')} <IconExternal size={14} />
          </a>
          .
        </p>
      </div>
    </div>
  );
}
