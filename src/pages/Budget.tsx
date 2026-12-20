import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconExternal,
} from '../components/icons';
import { BUDGET_PORTAL_URL } from '../data/qc';
import {
  BRIDGE_GROUPS,
  BRIDGE_LABELS,
  formatCompactPhp,
  formatPhp,
  getBicamQcLines,
  getBicamSummary,
  getQCDistricts,
  getQCScope,
  QC_OFFICES,
  searchHearings,
  type HearingMatch,
  type ProjectRow,
} from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { BARANGAY_DISTRICT, DISTRICT_LABELS } from '../data/qc-districts';
import { BARANGAY_NAMES } from '../data/bir-rdos';
import { formatDate, loadIssuancesPayload } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { safeHref } from '../lib/url';

const OFFICE_DISTRICTS: Record<string, string> = {
  [QC_OFFICES[0]]: 'Serves Districts 1, 2, 5, and 6 — shared total, never split.',
  [QC_OFFICES[1]]: 'Serves Districts 3 and 4 — shared total, never split.',
};

/** QC LGU's own annual budget ordinances, from the synced legislative
 *  issuances snapshot. Documents only — amounts live in the official
 *  ordinance PDFs at the source links; nothing is parsed or estimated here. */
function LguBudgetDocs() {
  const issuances = useAsync(loadIssuancesPayload);
  const docs = useMemo(() => {
    const items = issuances.data?.items ?? [];
    return items
      .filter((r) => /APPROVING THE ANNUAL BUDGET OF THE QUEZON CITY GOVERNMENT|Annual Budget\s*[-–—]\s*FY/i.test(r.title))
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  }, [issuances.data]);
  const cleanTitle = (t: string) =>
    t
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&ldquo;/g, '“')
      .replace(/&rdquo;/g, '”')
      .replace(/&rsquo;/g, '’')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  return (
    <section aria-labelledby="lgu-budget-docs-h">
      <h2 id="lgu-budget-docs-h" className="page-h2">Sariling budget ng QC LGU — mga dokumento</h2>
      <p className="stat-note">
        Ang mga ito ay ang annual budget ordinances ng Quezon City Government mismo (local budget),
        mula sa legislative issuances snapshot. Ang amounts ay nasa mismong ordinance documents ng
        lungsod — naka-link sa bawat item — at hindi naka-parse dito. Para sa buong listahan, tingnan ang{' '}
        <Link to="/public-notices">Public Notices</Link>.
      </p>
      {issuances.loading && <p aria-busy="true">Kinukuha ang issuances…</p>}
      {issuances.error && <p className="stat-note">Hindi ma-load ang issuances ngayon: {issuances.error}</p>}
      {docs.length > 0 && (
        <ul className="rules-list">
          {docs.map((d) => (
            <li key={`${d.title}-${d.date ?? ''}`}>
              {formatDate(d.date)} —{' '}
              {safeHref(d.url) ? (
                <a href={safeHref(d.url)} target="_blank" rel="noreferrer">
                  {cleanTitle(d.title)} <IconExternal size={14} />
                </a>
              ) : (
                cleanTitle(d.title)
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function HearingsSection() {
  const first = useAsync(() => searchHearings('Quezon City', 0, 10));
  const [extra, setExtra] = useState<HearingMatch[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [done, setDone] = useState(false);
  const [apiCapped, setApiCapped] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);
  const items = [...(first.data?.items ?? []), ...extra];

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const r = await searchHearings('Quezon City', 10 + extra.length, 10);
      // The hearings search API ignores offset and repeats page 1, so stop as
      // soon as a request returns nothing new instead of duplicating cards.
      const seen = new Set(items.map((h) => `${h.videoId}-${h.topicIndex}`));
      const fresh = r.items.filter((h) => !seen.has(`${h.videoId}-${h.topicIndex}`));
      if (fresh.length > 0) setExtra((prev) => [...prev, ...fresh]);
      else setApiCapped(true);
      if (r.items.length < 10 || fresh.length === 0) setDone(true);
    } catch (e) {
      // Transient failure: keep the button and offer a retry (never silently finish).
      setMoreError(e instanceof Error ? e.message : 'Loading more matches failed.');
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section aria-labelledby="hearings-heading">
      <h2 id="hearings" className="page-h2">Quezon City sa FY2027 Budget Hearings</h2>
      <p className="page-lede">
        Deliberation records mula sa House appropriations hearings na bumabanggit sa Quezon City —
        topics, sagot ng agencies, at commitments, kasama ang timestamped moments na puwede mong
        i-verify sa video record. Ang matches ay leads na i-check sa buong record, hindi findings.
      </p>

      {first.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Loading hearing matches">
          <span className="visually-hidden">Loading hearing matches…</span>
        </div>
      )}

      {first.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>Hearing matches unavailable right now.</strong> {first.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={first.retry}>
            Try again
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="cards">
            {items.map((h) => (
              <article key={`${h.videoId}-${h.topicIndex}`} className="card">
                <p className="card-office">
                  {h.agency} · {formatDate(h.date)} · {h.status}
                </p>
                <h3>{h.topicTitle}</h3>
                <p className="card-desc">
                  {h.summary.slice(0, 320)}
                  {h.summary.length > 320 ? '…' : ''}
                </p>
                {h.moments[0] && (
                  <blockquote className="hearing-moment">
                    <p>
                      “{h.moments[0].said.slice(0, 240)}
                      {h.moments[0].said.length > 240 ? '…' : ''}”
                    </p>
                    <cite>
                      — {h.moments[0].speaker} ·{' '}
                      <a href={safeHref(h.moments[0].url)} target="_blank" rel="noreferrer">
                        {h.moments[0].timestamp} ↗
                      </a>
                    </cite>
                  </blockquote>
                )}
                <a className="card-link" href={safeHref(h.pageUrl)} target="_blank" rel="noreferrer">
                  Full deliberation record <IconExternal size={16} />
                </a>
              </article>
            ))}
          </div>
          {!done && items.length >= 10 && (
            <p style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? 'Loading…' : 'Load more matches'}
              </button>
              {moreError && (
                <span className="stat-note" role="alert">
                  {' '}
                  Couldn&apos;t load more ({moreError}). Try again.
                </span>
              )}
            </p>
          )}
          {apiCapped && (
            <p className="stat-note">
              Ang hearings search API ay hindi nagsusuporta ng offset - ito na ang lahat ng
              available na matches; buksan ang full deliberation record sa bawat card para sa iba pa.
            </p>
          )}
        </>
      )}
    </section>
  );
}

function slugifyBarangay(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Display name -> district. Official slugs are sometimes truncated or spelled
// differently from the title text ("bagba" for Bagbag, "old-capital-site" for
// "Old Capitol Site"), so resolve through the published barangay names too.
const BARANGAY_BY_NAME = new Map<string, number>();
for (const [slug, display] of Object.entries(BARANGAY_NAMES)) {
  const district = BARANGAY_DISTRICT[slug];
  if (district != null) BARANGAY_BY_NAME.set(slugifyBarangay(display), district);
}

function barangayFromTitle(title: string): { name: string; district: number | null } {
  // One title can name several "Barangay ..." places ("(Barangay Hall
  // Compound), Barangay Balingasa"): keep all, prefer one that resolves to a
  // known barangay, and fall back to the last named.
  const candidates = [...title.matchAll(/Barangay\s+([^,()]+)/gi)]
    .map((m) => m[1].trim().replace(/\s+/g, ' '))
    .filter((name) => name.length > 0);
  if (candidates.length === 0) return { name: 'Not stated in title', district: null };
  for (const name of candidates) {
    const slug = slugifyBarangay(name);
    const noParen = slugifyBarangay(name.replace(/\([^)]*\)/g, ''));
    const district =
      BARANGAY_BY_NAME.get(slug) ??
      BARANGAY_BY_NAME.get(noParen) ??
      BARANGAY_DISTRICT[slug] ??
      BARANGAY_DISTRICT[noParen] ??
      null;
    if (district != null) return { name, district };
  }
  return { name: candidates[candidates.length - 1], district: null };
}

/**
 * House-bill-only (insertion-candidate) lines with accountability routing:
 * implementing office, legislative district (from the barangay named in the
 * project title, via the COMELEC district map), and that district's House
 * Member (live from the Budget API districts endpoint). HB 10858 and the API
 * do not name a sponsor/proponent per line — the representative shown is the
 * elected district official for follow-up, not a documented amendment sponsor.
 */
function HouseOnlySection({ projects }: { projects: ProjectRow[] }) {
  const districts = useAsync(getQCDistricts);
  const repByLabel = new Map(
    (districts.data ?? []).map((d) => [d.districtLabel, d.repName] as const),
  );
  const rows = projects
    .filter((p) => p.bridge_group === 'house_only')
    .map((p) => {
      const b = barangayFromTitle(p.title);
      return {
        ...p,
        barangay: b.name,
        district: b.district,
        districtLabel: b.district != null ? DISTRICT_LABELS[b.district] : null,
        rep: b.district != null ? (repByLabel.get(DISTRICT_LABELS[b.district]) ?? '—') : '—',
      };
    })
    .sort((a, b) => {
      const da = a.district ?? 99;
      const db = b.district ?? 99;
      if (da !== db) return da - db;
      return (b.house_php ?? 0) - (a.house_php ?? 0);
    });
  const byOffice = new Map<string, { n: number; php: number }>();
  for (const r of rows) {
    const office = r.office ?? 'Not listed under a district engineering office';
    const cur = byOffice.get(office) ?? { n: 0, php: 0 };
    cur.n += 1;
    cur.php += r.house_php ?? 0;
    byOffice.set(office, cur);
  }
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="house-only-heading">
      <h2 id="house-only-heading" className="page-h2">
        Mga House-bill-only items — opisina at district representative na dapat tanungin
      </h2>
      <p className="page-lede">
        {rows.length} project lines ang nasa HB 10858 pero wala sa NEP. Hindi nagbabanggit ang bill
        at Budget API ng sponsor o proponent kada line. Ang makikita mula sa public records: ang
        implementing office, ang barangay na binanggit sa project title, legislative district nito
        (COMELEC districting), at ang nahalal na House Member ng district na iyon para sa follow-up —
        hindi ito documented amendment sponsor.
      </p>
      <p className="stat-note">
        By office:{' '}
        {[...byOffice.entries()]
          .map(([office, v]) => `${office} — ${v.n} items, ${formatCompactPhp(v.php)}`)
          .join(' · ')}
        . The two QC district engineering offices serve shared district groups (see cards
        below); amounts are shown whole per project, never split.
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <caption>House-bill-only FY2027 lines in Quezon City scope, sorted by legislative district</caption>
          <thead>
            <tr>
              <th scope="col">Project (HB 10858 only)</th>
              <th scope="col">Barangay → District</th>
              <th scope="col">District representative</th>
              <th scope="col">Office</th>
              <th scope="col">Amount (HB)</th>
              <th scope="col">Source page</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const pdf = r.pdf_url?.hgab3 ?? r.pdf_url?.hgab2 ?? r.url;
              return (
                <tr key={`${r.dataset}:${r.id}`}>
                  <th scope="row">{r.title}</th>
                  <td>
                    {r.barangay}
                    {r.districtLabel ? (
                      <>
                        {' → '}
                        <strong>{r.districtLabel}</strong>
                      </>
                    ) : (
                      <span className="stat-note"> district not stated in title</span>
                    )}
                  </td>
                  <td>{r.rep}</td>
                  <td>{r.office ?? '—'}</td>
                  <td title={r.house_php != null ? formatPhp(r.house_php) : undefined}>
                    {r.house_php != null ? formatCompactPhp(r.house_php) : '—'}
                  </td>
                  <td>
                    {pdf ? (
                      <a href={safeHref(pdf)} target="_blank" rel="noreferrer">
                        HB 10858 <IconExternal size={14} />
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() =>
            downloadCsv(
              'qc-fy2027-house-bill-only-items.csv',
              ['project', 'barangay', 'legislative_district', 'district_representative', 'office', 'amount_hb10858_php', 'source_page'],
              rows.map((r) => [
                r.title,
                r.barangay,
                r.districtLabel ?? '',
                r.rep,
                r.office ?? '',
                r.house_php ?? '',
                r.pdf_url?.hgab3 ?? r.pdf_url?.hgab2 ?? r.url ?? '',
              ]),
            )
          }
        >
          Download house-bill-only items (CSV)
        </button>
      </p>
    </section>
  );
}

const signedPhp = (n: number) =>
  n > 0 ? `+${formatCompactPhp(n)}` : n < 0 ? `−${formatCompactPhp(Math.abs(n))}` : formatCompactPhp(0);

/** Bicam conference stage: the joint House-Senate panel that reconciles the
 * two versions. Amounts per version from the Budget API, compared, never
 * added; undecided lines carry their starting (House) amount. */
function BicamSection() {
  const summary = useAsync(getBicamSummary);
  const qcLines = useAsync(getBicamQcLines);
  const s = summary.data;
  const QC_DEPT_IDS = [
    'department-of-public-works-and-highways',
    'department-of-health',
    'department-of-agriculture',
  ];
  const qcDepts = (s?.departments ?? []).filter((d) => QC_DEPT_IDS.includes(d.id));
  const rows = qcLines.data ?? [];
  const shown = rows.slice(0, 50);
  return (
    <section aria-labelledby="bicam-heading">
      <h2 id="bicam-heading" className="page-h2">Bicam conference (FY2027)</h2>
      <p className="page-lede">
        Pagkatapos ng Senate, nagkikita ang House at Senate sa bicameral conference para
        pagkasunduin ang magkaibang bersyon ng budget. Ang mga figure dito ay ang conference
        decisions na inaprubahan ng encoders ng BetterGov, kada version pa rin — ikinukumpara,
        hindi kailanman pinagsasama. Maaari pang magbago ang amounts hanggang maipalabas ang
        conference report at ma-ratify ng dalawang chamber.
      </p>

      {summary.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Loading bicam totals">
          <span className="visually-hidden">Loading bicam totals…</span>
        </div>
      )}
      {summary.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>Bicam figures unavailable right now.</strong> {summary.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={summary.retry}>
            Try again
          </button>
        </div>
      )}

      {s && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Totals per version (PHP) — programmed at unprogrammed, magkahiwalay na column</caption>
              <thead>
                <tr>
                  <th scope="col">Version</th>
                  <th scope="col">Programmed</th>
                  <th scope="col">Unprogrammed</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">NEP</th>
                  <td title={formatPhp(s.programmed.nep_php)}>{formatCompactPhp(s.programmed.nep_php)}</td>
                  <td>{formatCompactPhp(s.unprogrammed.nep_php)}</td>
                </tr>
                <tr>
                  <th scope="row">House bill</th>
                  <td title={formatPhp(s.programmed.house_php)}>{formatCompactPhp(s.programmed.house_php)}</td>
                  <td>{formatCompactPhp(s.unprogrammed.house_php)}</td>
                </tr>
                <tr>
                  <th scope="row">Senate</th>
                  <td title={formatPhp(s.programmed.senate_php)}>{formatCompactPhp(s.programmed.senate_php)}</td>
                  <td>{formatCompactPhp(s.unprogrammed.senate_php)}</td>
                </tr>
                <tr>
                  <th scope="row">Bicam (conference)</th>
                  <td title={formatPhp(s.programmed.bicam_php)}>{formatCompactPhp(s.programmed.bicam_php)}</td>
                  <td>{formatCompactPhp(s.unprogrammed.bicam_php)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="stat-note">
            {s.decidedLines} lines with an approved decision
            {s.lastDecisionAt ? ` · huling desisyon: ${formatDate(s.lastDecisionAt)}` : ''}.{' '}
            {s.notice}
          </p>

          {qcDepts.length > 0 && (
            <div className="table-wrap">
              <table className="data-table">
                <caption>QC-relevant departments: Bicam vs House vs Senate (hindi pinagsama)</caption>
                <thead>
                  <tr>
                    <th scope="col">Department</th>
                    <th scope="col">Bicam</th>
                    <th scope="col">vs House</th>
                    <th scope="col">vs Senate</th>
                    <th scope="col">Decided lines</th>
                  </tr>
                </thead>
                <tbody>
                  {qcDepts.map((d) => (
                    <tr key={d.id}>
                      <th scope="row">{d.name}</th>
                      <td>{formatCompactPhp(d.bicam_php)}</td>
                      <td>{signedPhp(d.bicam_minus_house_php)}</td>
                      <td>{signedPhp(d.bicam_minus_senate_php)}</td>
                      <td>{d.decided}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <h3 className="page-h2">Decided bicam lines naming Quezon City</h3>
      {qcLines.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Loading QC bicam lines">
          <span className="visually-hidden">Loading QC bicam lines…</span>
        </div>
      )}
      {qcLines.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>QC bicam lines unavailable right now.</strong> {qcLines.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={qcLines.retry}>
            Try again
          </button>
        </div>
      )}
      {rows.length === 0 && !qcLines.loading && !qcLines.error && (
        <p className="stat-note">Wala pang decided na bicam line na may Quezon City sa title sa checked departments.</p>
      )}
      {shown.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col">Office</th>
                  <th scope="col">House</th>
                  <th scope="col">Senate</th>
                  <th scope="col">Bicam</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const m = /^dpwh:house-reading:(\d+)$/.exec(r.id);
                  const portalUrl = m ? `${BUDGET_PORTAL_URL}/projects/dpwh/house-reading:${m[1]}` : null;
                  return (
                    <tr key={`${r.departmentId}-${r.id}`}>
                      <td>
                        {r.title ?? (r.headings?.length ? r.headings.slice(-3).join(' · ') : '—')}
                        <span className="table-sub">{r.id}</span>
                      </td>
                      <td>{r.office ?? '—'}</td>
                      <td>{r.house_php == null ? '—' : formatCompactPhp(r.house_php)}</td>
                      <td>{r.senate_php == null ? '—' : formatCompactPhp(r.senate_php)}</td>
                      <td>
                        {r.bicam_php == null ? '—' : formatCompactPhp(r.bicam_php)}
                        {portalUrl && (
                          <>
                            {' '}
                            <a href={portalUrl} target="_blank" rel="noreferrer" aria-label="Open this project on the budget portal">
                              <IconExternal size={14} />
                            </a>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {rows.length > shown.length && (
            <p className="stat-note">
              Showing {shown.length} of {rows.length} decided QC lines; the full list is in the CSV below.
            </p>
          )}
          <p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadCsv(
                  'qc-bicam-2027-lines.csv',
                  ['id', 'department', 'title', 'office', 'region', 'nep_php', 'house_php', 'senate_php', 'bicam_php', 'decided_at'],
                  rows.map((r) => [
                    r.id,
                    r.departmentId,
                    r.title ?? '',
                    r.office ?? '',
                    r.region ?? '',
                    r.nep_php ?? '',
                    r.house_php ?? '',
                    r.senate_php ?? '',
                    r.bicam_php ?? '',
                    r.decided_at ?? '',
                  ]),
                )
              }
            >
              Download QC bicam lines (CSV) — free for public reuse with attribution
            </button>
          </p>
        </>
      )}
      <p className="stat-note">
        Sources:{' '}
        <a href="https://budget.bettergov.ph/bicam/2027" target="_blank" rel="noreferrer">
          national bicam tracker <IconExternal size={14} />
        </a>{' '}
        ·{' '}
        <a href={`${BUDGET_PORTAL_URL}/bicam`} target="_blank" rel="noreferrer">
          QC budget portal bicam page <IconExternal size={14} />
        </a>{' '}
        ·{' '}
        <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">
          BetterGov.ph Budget API <IconExternal size={14} />
        </a>
      </p>
    </section>
  );
}

export function Budget() {
  const scope = useAsync(getQCScope);
  const data = scope.data;
  const officeLines = QC_OFFICES.reduce(
    (sum, office) => sum + (data?.byOffice[office] ?? 0),
    0,
  );
  const otherLines = data ? data.total - officeLines : 0;

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Transparency · Budget</p>
        <h1>Quezon City in the FY 2027 National Budget</h1>
        <p className="page-lede">
          Every project the national budget documents list under Quezon City&apos;s DPWH district
          engineering offices, or whose title names Quezon City — what the National Expenditure
          Program (NEP) gave it, what the House bill (HB 10858) gives it, and the page of the source
          document for each figure. The full, searchable ledger lives in the{' '}
          <a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">
            Quezon City budget portal <IconExternal size={16} />
          </a>
          ; this page shows the same live API scope in summary.
        </p>

        {scope.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading budget figures">
            <span className="visually-hidden">Loading budget figures from the Budget API…</span>
          </div>
        )}

        {scope.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Budget figures unavailable right now.</strong> {scope.error}
            </p>
            <button type="button" className="btn btn-primary" onClick={scope.retry}>
              Try again
            </button>
          </div>
        )}

        {data && (
          <>
            <p className="budget-lede">
              <strong>{data.total} projects</strong> for Quezon City in the 2027 budget. The NEP lists{' '}
              {data.nep.rows} of them, for {formatCompactPhp(data.nep.php)}; the House bill lists{' '}
              {data.house.rows}, for {formatCompactPhp(data.house.php)}. The versions are compared, never
              added. Projects found in only one version are candidates to check, not confirmed changes.
              {data.unconfirmed > 0 && (
                <> {data.unconfirmed} matches are unconfirmed pairings flagged by the API.</>
              )}
            </p>

            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-value" title={formatPhp(data.nep.php)}>{formatCompactPhp(data.nep.php)}</span>
                <span className="stat-label">NEP (per version)</span>
                <span className="stat-note">{data.nep.rows} projects</span>
              </div>
              <div className="stat-card">
                <span className="stat-value" title={formatPhp(data.house.php)}>{formatCompactPhp(data.house.php)}</span>
                <span className="stat-label">House bill (per version)</span>
                <span className="stat-note">{data.house.rows} projects</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{data.groups.house_only.rows}</span>
                <span className="stat-label">House bill only</span>
                <span className="stat-note">
                  {formatCompactPhp(data.groups.house_only.house_php)} · insertion candidates
                </span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{data.groups.nep_only.rows}</span>
                <span className="stat-label">NEP only</span>
                <span className="stat-note">
                  {formatCompactPhp(data.groups.nep_only.nep_php)} · deletion candidates
                </span>
              </div>
            </div>

            <h2 className="page-h2">Ano ang ginawa ng House bill sa kanila</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>FY2027 comparison ayon sa status — amounts kada version, hindi kailanman pinagsasama</caption>
                <thead>
                  <tr>
                    <th scope="col">Status</th>
                    <th scope="col">Projects</th>
                    <th scope="col">NEP</th>
                    <th scope="col">House bill</th>
                  </tr>
                </thead>
                <tbody>
                  {BRIDGE_GROUPS.map((g) => {
                    const cell = data.groups[g];
                    return (
                      <tr key={g}>
                        <th scope="row">{BRIDGE_LABELS[g]}</th>
                        <td>{cell.rows}</td>
                        <td>{cell.rows > 0 ? formatCompactPhp(cell.nep_php) : '—'}</td>
                        <td>{cell.rows > 0 ? formatCompactPhp(cell.house_php) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="stat-note">
              Ang dash ay nangangahulugang walang ganung line sa dokumentong iyon — hindi kailanman zero. Ang unconfirmed matches ay may flag sa full portal.
            </p>

            <HouseOnlySection projects={data.projects} />

            <BicamSection />

            <h2 className="page-h2">Mga DPWH Office na Sakop</h2>
            <div className="cards">
              {QC_OFFICES.map((office) => (
                <article key={office} className="card">
                  <span className="card-office">DPWH District Engineering Office · NCR</span>
                  <h3>{office}</h3>
                  <p className="card-desc">
                    {OFFICE_DISTRICTS[office]} {data.byOffice[office] ?? 0} project lines sa portal na ito.
                  </p>
                  <a
                    className="card-link"
                    href={`${BUDGET_PORTAL_URL}/?office=${encodeURIComponent(office)}#projects`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Tingnan ang projects nito <IconExternal size={16} />
                  </a>
                </article>
              ))}
              <article className="card">
                <span className="card-office">Central Office &amp; others</span>
                <h3>Named projects</h3>
                <p className="card-desc">
                  {otherLines} project lines na may Quezon City sa title pero nakalista sa ilalim ng
                  DPWH Central Office o ibang offices (named-projects view; ipinapakita nang buo,
                  hindi kailanman hinahati ayon sa district).
                </p>
                <a className="card-link" href={`${BUDGET_PORTAL_URL}/#projects`} target="_blank" rel="noreferrer">
                  Tingnan ang lahat ng projects <IconExternal size={16} />
                </a>
              </article>
            </div>

            <HearingsSection />

            <h2 className="page-h2">Paano basahin ang figures na ito</h2>
            <ul className="rules-list">
              <li>Ang amounts ay ayon sa inilathala sa 2027 NEP at House Bill 10858. Hindi ito spending.</li>
              <li>Ang NEP at House bill ay dalawang version ng iisang budget — ikumpara, hindi kailanman pagsamahin.</li>
              <li>Ang project na makikita lang sa isang version ay candidate na i-check, hindi finding.</li>
              <li>Ang dash ay nangangahulugang &ldquo;walang ganung line sa dokumentong ito&rdquo;, hindi kailanman zero.</li>
              <li>Ang shared DPWH office (Tier B) ay nagsisilbi sa ilang districts; ang pera nito ay ipinapakita nang isang beses, buo — hindi kailanman hinahati.</li>
              <li>Ang enacted budgets 2020–2026 ay appropriations (awtoridad gumastos), hindi spending, at hindi kailanman idinaragdag sa 2027 versions.</li>
            </ul>

            <LguBudgetDocs />

            <details className="queries-details">
              <summary>Queries behind these figures</summary>
              <ul>
                {data.queries.map((q, i) => (
                  <li key={i}>
                    {q.label}: {q.total} rows returned by the API, {q.kept} kept in scope
                  </li>
                ))}
              </ul>
              <p className="stat-note">
                Source: <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov.ph Budget API</a>
                {' · '}City budget background: <Link to="/inside/departments/city-budget-department/">QC City Budget Department</Link>
              </p>
            </details>

            {data.disclaimers.length > 0 && (
              <section aria-labelledby="disclaimers-heading">
                <h2 id="disclaimers-heading" className="page-h2">Notices from the Budget API</h2>
                {data.disclaimers.map((d) => (
                  <article key={d.id} className="disclaimer">
                    <h3>{d.title}</h3>
                    <p>{d.body}</p>
                    {d.url && (
                      <p>
                        <a href={safeHref(d.url)} target="_blank" rel="noreferrer">
                          Read more <IconExternal size={14} />
                        </a>
                      </p>
                    )}
                  </article>
                ))}
                {data.notice && <p className="stat-note">{data.notice}</p>}
              </section>
            )}
          </>
        )}

        <section aria-labelledby="accountability-heading">
          <h2 id="accountability-heading" className="page-h2">
            Independent accountability sources (not the LGU)
          </h2>
          <p className="page-lede">
            City pages elsewhere on this portal are published by the Quezon City Government itself.
            Use these national records to check the LGU&apos;s own claims — without taking either
            side&apos;s word for it.
          </p>
          <ul className="rules-list">
            <li>
              <strong>Commission on Audit (COA) — Annual Audit Reports.</strong> For CY2024, COA
              issued Quezon City an <strong>unmodified opinion</strong> (its fifth straight year):
              the financial statements present fairly, in all material respects, the city&apos;s
              financial position. An audit opinion is not a ranking or grade, and it does not by
              itself prove program outcomes. COA&apos;s 2024 Annual Financial Report on LGUs puts
              QC&apos;s 2024 revenue at <strong>₱31.434 billion</strong> (up from ₱29.143 billion in
              2023), the highest among the 1,694 LGUs covered (
              <a href="https://www.philstar.com/nation/2025/12/18/2495005/quezon-city-posts-highest-revenue-2024" target="_blank" rel="noreferrer">
                Philstar report <IconExternal size={14} />
              </a>
              ). Read the audit itself:{' '}
              <a href="https://www.coa.gov.ph/reports/annual-audit-reports/" target="_blank" rel="noreferrer">
                coa.gov.ph Annual Audit Reports <IconExternal size={14} />
              </a>
              .
            </li>
            <li>
              <strong>City audit in plain language.</strong> “Unmodified opinion” means COA found
              the city&apos;s financial statements fairly presented in all material respects —{' '}
              <em>sa simpleng salita: walang nakitang material na mali sa presentation ng pera ng
              lungsod.</em>{' '}
              It is not a grade for services, and it does not erase audit observations. The sixth
              straight unmodified opinion, covering CY2025, is now stated as earned on the City
              Accounting Department&apos;s own page (six unqualified opinions, annual reports
              2020–2025); read the report itself on the COA page above. Key COA-reported figures (2024 Annual
              Financial Report, via Philstar): total revenue ₱31.434B in 2024 vs ₱29.143B in 2023;
              real property tax ₱10.32B vs ₱9.99B; socialized-housing collections ₱974.151M vs
              ₱895.751M. A <strong>disallowance</strong> is COA&apos;s disapproval in audit of a
              transaction, in whole or in part (COA Circular No. 2009-006) —{' '}
              <a href="https://www.coa.gov.ph/FAQS/what-is-disallowance" target="_blank" rel="noreferrer">
                COA FAQ <IconExternal size={14} />
              </a>{' '}
              <em>(sa simpleng salita: gastos na hindi inaprubahan ng COA; may appeal at settlement
              process, hindi agad hatol)</em>. This portal names a person in an issue only when
              COA/Ombudsman/court records name them — see the documented barangay case on the
              Quirino 3-B (Claro) profile.
            </li>
            <li>
              <strong>DILG Full Disclosure Policy Portal.</strong> Quezon City&apos;s legally
              required postings — annual budget report, procurement plan, bid results, statements of
              receipts and expenditures, fund utilizations, and more — validated by the Department
              of the Interior and Local Government:{' '}
              <a href="https://fdpp.dilg.gov.ph/" target="_blank" rel="noreferrer">
                fdpp.dilg.gov.ph <IconExternal size={14} />
              </a>
              .
            </li>
            <li>
              <strong>Freedom of Information (FOI) Portal.</strong> Request records that are not
              published (including SALN copies via the Ombudsman route described on official
              profiles):{' '}
              <a href="https://www.foi.gov.ph/" target="_blank" rel="noreferrer">
                foi.gov.ph <IconExternal size={14} />
              </a>
              .
            </li>
            <li>
              National-government records used elsewhere on this portal: COMELEC (elections),
              PSA (census/PSGC), DBM salary schedules, BIR (taxes/RDOs), and PhilGEPS procurement
              awards — each page names its source. City-published figures (e.g., barangay registry
              counts marked “RBI”) are labeled as such and are not presented as PSA census data.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
