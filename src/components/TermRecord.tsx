import { Link } from 'react-router-dom';
import { IconExternal } from './icons';
import { RACES_2025 } from '../data/elections2025';
import { CITY_AUDIT, getPersonalIssues } from '../data/publicRecord';

export type OfficialKind = 'mayor' | 'vice-mayor' | 'councilor' | 'secretary' | 'official';

const TOKEN_DROP = new Set([
  'HON', 'MAYOR', 'VICE', 'COUNCILOR', 'ATTY', 'DR', 'MD', 'OD', 'RN', 'PHD', 'CPA', 'LPT',
  'JR', 'SR', 'II', 'III', 'IV',
]);

/** Ballot nicknames used by COMELEC vs formal names on council profiles. */
const NICKNAME_EQUIV: Record<string, string> = {
  DORAY: 'DOROTHY',
  SEP: 'JOSEPH',
  ALY: 'ALYSON',
  RANNIE: 'RANULFO',
  WENCY: 'WENCEROM',
  MIGS: 'MIGUEL',
  SHAY: 'SHAIRA',
  RAM: 'RAMON',
  DOK: 'DOC',
};

function tokensOf(s: string): string[] {
  return s
    .toUpperCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-ZÑ0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => !TOKEN_DROP.has(t));
}

function canonToken(t: string): string {
  return NICKNAME_EQUIV[t] ?? t;
}

interface ElectionMatch {
  raceLabel: string;
  votes: number;
  rank: number;
  total: number;
  elected: boolean;
}

/** Match a profile name to the portal's 2025 tally table (surname + given-name overlap). */
export function findElection2025(name: string, districtLabel?: string): ElectionMatch | null {
  const pTokens = tokensOf(name);
  if (pTokens.length === 0) return null;
  // Last multi-letter token (credentials like "M.D." tokenize to single letters).
  const surname = [...pTokens].reverse().find((t) => t.length > 1) ?? pTokens[pTokens.length - 1];
  const given = new Set(pTokens.slice(0, -1).filter((t) => t.length > 1).map(canonToken));
  for (const race of RACES_2025) {
    if (districtLabel && race.id.startsWith('councilor-')) {
      const want = districtLabel.replace('District ', '');
      if (!race.label.includes(`${want}`)) continue;
    }
    for (let i = 0; i < race.candidates.length; i += 1) {
      const c = race.candidates[i];
      const [csurnameRaw, cgivenRaw] = c.name.split(',', 2).map((x) => x.trim());
      const cTokens = tokensOf(cgivenRaw ?? '').map(canonToken);
      const cSurnameTokens = tokensOf(csurnameRaw ?? '');
      // Surname match tolerates two-word surnames (e.g. DE LEON) on either side.
      if (!cSurnameTokens.includes(surname)) continue;
      if (!cTokens.some((t) => given.has(t))) continue;
      return {
        raceLabel: race.label,
        votes: c.votes,
        rank: i + 1,
        total: race.candidates.length,
        elected: i + 1 <= race.seatsWon,
      };
    }
  }
  return null;
}

const ROLE_TEXT: Record<OfficialKind, string> = {
  mayor:
    'Chief executive of the city under the Local Government Code — general supervision over city departments and execution of the city budget and ordinances. Judge the record by audited results and posted disclosures (links below), not by the city\'s own profile page.',
  'vice-mayor':
    'Presiding officer of the Sangguniang Panlungsod (City Council); acts as city mayor in the mayor\'s absence or vacancy under the Local Government Code. Legislative output runs through the council — see the councilors\' listed measures.',
  councilor:
    'Member of the Sangguniang Panlungsod: legislates ordinances, approves the city budget, and conducts committee work. The committee assignment shown is as listed by the council (LGU source).',
  secretary:
    'Appointive office (secretary to the Sanggunian): custodian of council records, minutes, and the city seal; certifies ordinances and resolutions. Not an elected post.',
  official:
    'Ex-officio member of the City Council, elected by fellow barangay/SK officials rather than in a citywide ballot. Committee and voting record are published by the council (LGU source).',
};

export function TermRecord({
  name,
  kind,
  districtLabel,
  committee,
  ordinanceCount,
  resolutionCount,
  recordKey,
}: {
  name: string;
  kind: OfficialKind;
  districtLabel?: string;
  committee?: string | null;
  ordinanceCount?: number;
  resolutionCount?: number;
  /** Portal slug used to look up documented personal issues (publicRecord.ts). */
  recordKey?: string;
}) {
  const match =
    kind === 'mayor' || kind === 'vice-mayor'
      ? findElection2025(name)
      : findElection2025(name, districtLabel);
  const issues = getPersonalIssues(recordKey);
  return (
    <section aria-labelledby="term-record-heading">
      <h2 id="term-record-heading" className="page-h2">Term record — what the public record shows</h2>
      <p className="stat-note">
        Facts first, from national records where available. The city government&apos;s own biography
        for this official is kept further below, labeled as LGU-published and unverified — useful
        background, not a sales pitch.
      </p>
      <ul className="rules-list">
        <li>
          <strong>Term:</strong>{' '}
          {kind === 'mayor'
            ? 'In office since 2019; re-elected in May 2025 for the 2025–2028 term.'
            : kind === 'secretary'
              ? 'Appointive — serves at the pleasure of the appointing authority; not elected.'
              : 'Elected in the May 2025 local elections for the 2025–2028 term (unless an earlier vacancy or appointment applies).'}
        </li>
        {match ? (
          <li>
            <strong>2025 election:</strong> {match.votes.toLocaleString('en-PH')} votes — rank #
            {match.rank} of {match.total} in {match.raceLabel}
            {match.elected ? ' (elected)' : ''}. COMELEC media-server tally via Rappler (99.76% of
            precincts, partial/unofficial; final canvassed totals may differ).{' '}
            <Link to="/government/elections">Complete 2025 record</Link> ·{' '}
            <a href="https://2025electionresults.comelec.gov.ph/" target="_blank" rel="noreferrer">
              COMELEC dashboard <IconExternal size={14} />
            </a>
          </li>
        ) : kind === 'secretary' ? null : kind === 'official' ? (
          <li>
            <strong>Selection:</strong> ex-officio council seat — elected by fellow barangay/SK
            officials, not in a citywide ballot, so there is no citywide vote total. See the{' '}
            <Link to="/government/elections">Elections page</Link> note on ex-officio seats.
          </li>
        ) : (
          <li>
            <strong>2025 election:</strong> not matched in this portal&apos;s tally table by name —
            see the <Link to="/government/elections">complete 2025 record</Link> for every candidate.
          </li>
        )}
        <li>
          <strong>Role:</strong> {ROLE_TEXT[kind]}
          {committee ? (
            <>
              {' '}
              Committee assignment as listed by the council: <strong>{committee}</strong> (LGU source).
            </>
          ) : null}
        </li>
        {typeof ordinanceCount === 'number' && typeof resolutionCount === 'number' && (
          <li>
            <strong>Legislative listing:</strong> the council directory snapshot attributes{' '}
            {ordinanceCount} ordinance{ordinanceCount === 1 ? '' : 's'} and {resolutionCount}{' '}
            resolution{resolutionCount === 1 ? '' : 's'} to this councilor (listed below).
            Attribution is the LGU directory&apos;s; enactment status must be confirmed in the
            linked measure PDFs.
          </li>
        )}
        <li>
          <strong>City audit (COA):</strong> {CITY_AUDIT.opinions} COA&apos;s 2024 Annual Financial
          Report puts QC revenue at ₱{CITY_AUDIT.revenue2024B} billion in 2024 (up from ₱
          {CITY_AUDIT.revenue2023B} billion in 2023; real property tax ₱{CITY_AUDIT.rpt2024B}B) —
          the highest among 1,694 LGUs covered. This is city-level context for officials in office
          during the audited years, not a personal grade.{' '}
          <Link to="/budget#accountability-heading">Full audit details &amp; sources</Link>
          <br />
          <em>{CITY_AUDIT.plainTl}</em>
        </li>
        <li>
          <strong>Personal audit records:</strong> (1) Salary — prescribed by national schedule
          (DBM), shown below; salary is pay for the office, not personal wealth. (2) SALN —
          the official&apos;s sworn declaration of assets, liabilities, and net worth, shown below;
          no public SALN entry was found for this official in the databases checked as of Dec 2026,
          and copies may be requested from the Ombudsman. (3) COA disallowances — when COA
          disapproves a transaction in audit, it issues a Notice of Disallowance; this portal names
          a person only when COA/Ombudsman/court records name them (see issues below).
          <br />
          <em>
            Sa simpleng salita: suweldo = bayad sa trabaho. SALN = listahan ng ari-arian at utang.
            Disallowance = gastos na hindi inaprubahan ng COA at kailangang ayusin/isauli ayon sa
            proseso — hindi agad ibig sabihin guilty ang tao, may appeal pa.
          </em>
        </li>
        <li>
          <strong>Issues in the public record:</strong>{' '}
          {issues.length > 0 ? (
            <>
              Documented item(s) naming this official/barangay leadership:
              {issues.map((iss) => (
                <span key={iss.title}>
                  <br />
                  <strong>{iss.title}</strong> ({iss.dateLabel}). {iss.summary}{' '}
                  <em>{iss.plainTl}</em> Sources:{' '}
                  {iss.sources.map((s, si) => (
                    <span key={s.url}>
                      {si > 0 ? ' · ' : ''}
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.label} <IconExternal size={14} />
                      </a>
                    </span>
                  ))}
                  .
                </span>
              ))}
            </>
          ) : (
            <>
              This portal lists an issue only with a verifiable citation (COA findings or
              disallowances naming the person, court/Ombudsman decisions, COMELEC records). No such
              item naming this official was found in the sources checked as of Dec 2026. That is{' '}
              <strong>not</strong> a clearance — it means no documented item was found in those
              checks. The records anyone can verify are the COA reports and the SALN status above.
              Found a documented item? Report it via GitHub with the source link.
              <br />
              <em>
                Sa simpleng salita: “walang nakita” ay hindi nangangahulugang malinis — ibig sabihin
                lang, wala kaming nahanap na dokumentadong kaso sa COA/COMELEC/Ombudsman/korte sa
                checks namin.
              </em>
            </>
          )}
        </li>
      </ul>
    </section>
  );
}
