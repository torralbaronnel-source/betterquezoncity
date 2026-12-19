import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SalnSection } from '../components/SalnSection';
import { SalaryInfo } from '../components/SalaryInfo';
import { TermRecord, type OfficialKind } from '../components/TermRecord';
import { VICE_MAYOR_SALARY, type SalaryEntry } from '../data/salaries';
import { IconArrowRight, IconExternal } from '../components/icons';
import {
  formatDate,
  loadCouncilPayload,
  type CouncilPayload,
  type ViceMayor,
} from '../lib/qcCouncil';
import { loadServantsPayload, rewriteQcHtmlLinks } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { applySeo, setPageSeo } from '../lib/seo';

interface ProfileViewProps {
  title: string;
  eyebrow: string;
  profile: ViceMayor | null | undefined;
  fetchedAt: string | undefined;
  fallbackImage?: string | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  salary?: { label: string; entry: SalaryEntry; legalBasis: string } | null;
  termKind?: OfficialKind;
  recordKey?: string;
}

function ProfileView({
  title,
  eyebrow,
  profile,
  fetchedAt,
  fallbackImage,
  loading,
  error,
  retry,
  salary,
  termKind,
  recordKey,
}: ProfileViewProps) {
  if (loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading profile">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">{eyebrow}</p>
          <h1>Profile unavailable</h1>
          <p className="page-lede">
            {error
              ? `Loading failed: ${error}`
              : 'This profile is not in the portal’s current sync snapshot from the council site.'}
          </p>
          <div className="btn-row">
            {error && (
              <button type="button" className="btn btn-primary" onClick={retry}>
                Try again
              </button>
            )}
            <Link to="/government" className="btn btn-outline">
              <IconArrowRight size={18} /> Government directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const image = profile.photo ?? fallbackImage ?? null;
  return (
    <div className="page">
      <article className="container narrow">
        <p>
          <Link to="/government" className="back-link">
            ← Government directory
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">{eyebrow}</p>
        <h1>{profile.name && profile.name !== title ? profile.name : title}</h1>
        <p className="article-meta">
          Synced from{' '}
          <a href={profile.sourceUrl} target="_blank" rel="noreferrer">
            qccouncil.quezoncity.gov.ph <IconExternal size={14} />
          </a>{' '}
          · snapshot synced {formatDate(fetchedAt)}
        </p>
        <p className="stat-note">
          Profile content is as published by the council (LGU source) and has not been
          independently verified against national records.
        </p>

        <TermRecord
          name={profile.name && profile.name !== title ? profile.name : title}
          kind={termKind ?? 'official'}
          recordKey={recordKey}
        />

        {salary && (
          <SalaryInfo label={salary.label} entry={salary.entry} legalBasis={salary.legalBasis} />
        )}

        {image && (
          <figure className="article-hero">
            <img
              src={image}
              alt={profile.name && profile.name !== title ? profile.name : title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        <details>
          <summary>Council-published profile content (LGU source — unverified)</summary>
          {profile.html ? (
            <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(profile.html) }} />
          ) : profile.bioText ? (
            <p>{profile.bioText}</p>
          ) : (
            <p>
              Read the full profile on the{' '}
              <a href={profile.sourceUrl} target="_blank" rel="noreferrer">
                official council page <IconExternal size={14} />
              </a>
              .
            </p>
          )}
        </details>

        <SalnSection name={profile.name} />
      </article>
    </div>
  );
}

export function ViceMayorPage() {
  const council = useAsync(loadCouncilPayload);
  const servants = useAsync(loadServantsPayload);
  const { pathname } = useLocation();
  const vmServant = servants.data?.items.find(
    (s) => s.slug === 'vice-mayor-gian-carlo-sotto',
  );
  const data: CouncilPayload | null = council.data;

  useEffect(() => {
    const name = data?.viceMayor?.name;
    if (!name) return;
    setPageSeo(pathname, {
      title: `${name} — Vice Mayor`,
      description: `${name}, Vice Mayor of Quezon City: profile, term record, salary schedule, SALN status, and cited public records.`,
      image: data?.viceMayor?.photo ?? vmServant?.image ?? null,
      type: 'profile',
    });
    applySeo(pathname);
  }, [data, pathname, vmServant]);
  return (
    <ProfileView
      title="Vice Mayor"
      eyebrow="Sangguniang Panlungsod"
      profile={data?.viceMayor ?? null}
      fetchedAt={data?.fetchedAt}
      fallbackImage={vmServant?.image ?? null}
      salary={{
        label: 'City Vice-Mayor',
        entry: VICE_MAYOR_SALARY,
        legalBasis:
          'LGC Sec. 456(b) prescribes SG 28 for the vice-mayor of a highly urbanized city.',
      }}
      loading={council.loading}
      error={council.error}
      retry={council.retry}
      termKind="vice-mayor"
      recordKey="vice-mayor-gian-carlo-sotto"
    />
  );
}

export function CitySecretaryPage() {
  const council = useAsync(loadCouncilPayload);
  const data: CouncilPayload | null = council.data;
  return (
    <ProfileView
      title="Office of the City Secretary"
      eyebrow="Sangguniang Panlungsod"
      profile={data?.citySecretary ?? null}
      fetchedAt={data?.fetchedAt}
      loading={council.loading}
      error={council.error}
      retry={council.retry}
      termKind="secretary"
      recordKey="city-secretary"
    />
  );
}
