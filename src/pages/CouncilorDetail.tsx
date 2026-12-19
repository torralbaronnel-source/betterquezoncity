import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { SalnSection } from '../components/SalnSection';
import { SalaryInfo } from '../components/SalaryInfo';
import { TermRecord } from '../components/TermRecord';
import { COUNCILOR_SALARY } from '../data/salaries';
import { IconExternal, IconMail } from '../components/icons';
import {
  loadCouncilPayload,
  type Councilor,
} from '../lib/qcCouncil';
import { useAsync } from '../lib/useAsync';
import { applySeo, setPageSeo } from '../lib/seo';

function initialsOf(name: string): string {
  const words = name.replace(/["()]/g, '').split(/\s+/).filter(Boolean);
  const first = words[0]?.charAt(0) ?? '?';
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return `${first}${last}`.toUpperCase();
}

const BG_LABELS = ['Education:', 'Achievements & Recognitions:', 'Organizations & Affiliations:'];

function BackgroundSections({ text }: { text: string }) {
  const pattern = new RegExp(`(${BG_LABELS.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  const parts = text.split(pattern).filter((p) => p.trim().length > 0);
  if (parts.length <= 1) return <p>{text}</p>;
  const blocks: { label: string | null; body: string }[] = [];
  let label: string | null = null;
  let body = '';
  for (const part of parts) {
    if (BG_LABELS.includes(part.trim())) {
      if (label || body) blocks.push({ label, body: body.trim() });
      label = part.trim().replace(/:$/, '');
      body = '';
    } else {
      body += ` ${part}`;
    }
  }
  if (label || body.trim()) blocks.push({ label, body: body.trim() });
  return (
    <>
      {blocks.map((b, i) => (
        <div key={i}>
          {b.label && <h3>{b.label}</h3>}
          {b.body && <p>{b.body}</p>}
        </div>
      ))}
    </>
  );
}

function MeasureList({ title, items }: { title: string; items: Councilor['ordinances'] }) {
  if (items.length === 0) return null;
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return (
    <section aria-labelledby={`measures-${id}`}>
      <h2 id={`measures-${title}`} className="page-h2">{title}</h2>
      <ul className="measure-list">
        {items.map((m) => (
          <li key={m.url}>
            <a href={m.url} target="_blank" rel="noreferrer">
              <span className="measure-num">{m.number}</span>{' '}
              <span>{m.title}</span> <IconExternal size={14} />
            </a>
          </li>
        ))}
      </ul>
      <p className="stat-note">PDFs open from the official council site (qccouncil.quezoncity.gov.ph).</p>
    </section>
  );
}

export function CouncilorDetail() {
  const { slug = '' } = useParams();
  const { pathname } = useLocation();
  const state = useAsync(async () => {
    const payload = await loadCouncilPayload();
    const councilor = payload.councilors.find((c) => c.slug === slug) ?? null;
    const related = councilor
      ? payload.councilors.filter(
          (c) => c.slug !== slug && c.district === councilor.district,
        )
      : [];
    return { councilor, related };
  }, [slug]);

  useEffect(() => {
    const councilor = state.data?.councilor;
    if (!councilor) return;
    setPageSeo(pathname, {
      title: councilor.name,
      description: `${councilor.name}, Quezon City councilor${councilor.district ? ` for ${councilor.district}` : ''}${councilor.committee ? ` (${councilor.committee})` : ''}: term record, committee role, salary schedule, SALN status, authored measures, and cited public records.`,
      image: councilor.photo,
      type: 'profile',
    });
    applySeo(pathname);
  }, [state.data, pathname]);

  if (state.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading councilor profile">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  const councilor = state.data?.councilor ?? null;

  if (state.error || !councilor) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">City Council</p>
          <h1>Councilor hindi nakita</h1>
          <p className="page-lede">
            {state.error
              ? `Loading failed: ${state.error}`
              : 'This profile is not in the portal\'s current council sync. Browse the directory or check the official council site.'}
          </p>
          <div className="btn-row">
            {state.error && (
              <button type="button" className="btn btn-primary" onClick={state.retry}>
                Try again
              </button>
            )}
            <Link to="/government" className="btn btn-outline">Back to Government</Link>
          </div>
        </div>
      </div>
    );
  }

  const related = state.data?.related ?? [];

  return (
    <div className="page">
      <div className="container">
        <p>
          <Link to="/government" className="back-link">← Government</Link>
        </p>
        <div className="person-head">
          {councilor.photo ? (
            <img
              className="person-photo-lg"
              src={councilor.photo}
              alt={councilor.name}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <span className="person-initials" aria-hidden="true">
              {initialsOf(councilor.name)}
            </span>
          )}
          <div>
            <p className="eyebrow eyebrow-dark">{councilor.district}</p>
            <h1>{councilor.name}</h1>
            {councilor.committee && (
              <p className="page-lede" style={{ marginBottom: 0 }}>{councilor.committee}</p>
            )}
          </div>
        </div>

        <TermRecord
          name={councilor.name}
          kind="councilor"
          districtLabel={councilor.district}
          committee={councilor.committee}
          ordinanceCount={councilor.ordinances.length}
          resolutionCount={councilor.resolutions.length}
          recordKey={councilor.slug}
        />

        <div className="cards two-cards">
          <article className="card">
            <span className="card-office">Contact</span>
            {councilor.email ? (
              <p className="card-desc">
                <a href={`mailto:${councilor.email}`}>
                  <IconMail size={16} /> {councilor.email}
                </a>
              </p>
            ) : (
              <p className="card-desc">No public email listed on the official profile.</p>
            )}
            {councilor.address && <p className="card-desc">{councilor.address}</p>}
            <a className="card-link" href={councilor.sourceUrl} target="_blank" rel="noreferrer">
              Official profile <IconExternal size={16} />
            </a>
          </article>
        </div>

        <SalaryInfo
          label="City Councilor"
          entry={COUNCILOR_SALARY}
          legalBasis="LGC Sec. 458(b) prescribes SG 27 for sangguniang panlungsod members in highly urbanized cities."
        />

        {councilor.backgroundText && (
          <section aria-labelledby="background-heading">
            <h2 id="background-heading" className="page-h2">Background (LGU-published — unverified)</h2>
            <details>
              <summary>Show the council-published biography (education, achievements, affiliations as claimed by the LGU)</summary>
              <p className="stat-note">
                The biographical text below is reproduced from the official council profile as
                published by the LGU (qccouncil.quezoncity.gov.ph). This portal has not independently
                verified education, achievements, or affiliation claims — treat them as the
                council&apos;s own description, not as this portal&apos;s findings.
              </p>
              <div className="prose">
                <BackgroundSections text={councilor.backgroundText} />
              </div>
            </details>
          </section>
        )}

        <MeasureList title="Authored ordinances (council listing)" items={councilor.ordinances} />
        <MeasureList title="Authored resolutions (council listing)" items={councilor.resolutions} />

        <SalnSection name={councilor.name} />

        {related.length > 0 && (
          <section aria-labelledby="related-councilors-heading">
            <h2 id="related-councilors-heading" className="page-h2">
              More from {councilor.district}
            </h2>
            <ul className="sitemap-list">
              {related.map((c) => (
                <li key={c.slug}>
                  <Link to={`/government/councilor/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="stat-note">
          Profile synced from the official Quezon City Council site (qccouncil.quezoncity.gov.ph).
          View the <a href={councilor.sourceUrl} target="_blank" rel="noreferrer">official profile</a>{' '}
          for the latest updates.
        </p>
      </div>
    </div>
  );
}
