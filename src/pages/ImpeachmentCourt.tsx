import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import {
  IMPEACHMENT_CASE,
  IMPEACHMENT_SOURCES,
  IMPEACHMENT_TIMELINE,
  SENATE_2028,
  SENATORS,
  type ImpeachmentVote,
} from '../data/impeachmentCourt';
import { downloadCsv } from '../lib/csv';

/**
 * Public record of the 2026 Senate impeachment court, the per-senator verdict
 * votes, and which senator seats are on the 2028 ballot. Facts only from
 * official outcomes and cited reporting (see impeachmentCourt.ts): the page
 * deliberately makes no voting recommendation.
 */

const VOTE_LABEL: Record<ImpeachmentVote, string> = {
  guilty: 'Guilty (convicted)',
  'not-guilty': 'Not guilty (acquitted)',
  abstained: 'Abstained',
  excluded: 'Excluded — did not vote',
};

const VOTE_SHORT: Record<ImpeachmentVote, string> = {
  guilty: 'Guilty',
  'not-guilty': 'Not guilty',
  abstained: 'Abstained',
  excluded: 'Excluded',
};

const VOTES: ImpeachmentVote[] = ['guilty', 'not-guilty', 'abstained', 'excluded'];

const voteSummary = (v: ImpeachmentVote) => SENATORS.filter((s) => s.vote === v).length;

type VoteFilter = ImpeachmentVote | 'all' | 'ballot';

export function ImpeachmentCourtPage() {
  const { tally } = IMPEACHMENT_CASE;
  const [filter, setFilter] = useState<VoteFilter>('all');
  const shown = useMemo(
    () =>
      SENATORS.filter((s) =>
        filter === 'all' ? true : filter === 'ballot' ? s.seatUp2028 : s.vote === filter,
      ),
    [filter],
  );
  const total = SENATORS.length;
  const seatsUp = SENATORS.filter((s) => s.seatUp2028).length;
  const toggle = (f: VoteFilter) => setFilter((cur) => (cur === f ? 'all' : f));
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Government · Public Record</p>
        <h1>Impeachment Court Record</h1>
        <p className="page-lede">
          Ang Senado ang hukuman sa impeachment ng bise presidente. Nakatala rito ang opisyal na
          resulta ng 2026 case at kung paano bumoto ang bawat senador, para makita ng mga taga-QC ang
          rekord mismo bago pumili sa 2028 elections.
        </p>
        <p className="stat-note">
          <strong>Kung paano basahin:</strong> iniuulat lang ng page na ito ang mga opisyal na boto
          at resulta. <em>Hindi namin sinasabi kung sino ang iboboto mo</em> — ikaw ang
          magpapasya, gamit ang rekord na ito kasama ang iba pang sources. Ang mga senador ang
          hurado sa impeachment court (Art. XI, 1987 Constitution); 24 na senador lahat, at 12 sa
          kanila ang babalik sa ballot sa 2028.
        </p>

        <section aria-labelledby="case-heading">
          <h2 id="case-heading" className="page-h2">The 2026 case</h2>
          <div className="chart-card">
            <p className="card-office">Case No. {IMPEACHMENT_CASE.caseNo}</p>
            <p>
              <strong>{IMPEACHMENT_CASE.accused}</strong> was tried by the Senate impeachment court
              from {IMPEACHMENT_CASE.trialOpened} to {IMPEACHMENT_CASE.verdictDate}.
            </p>
            <ul className="rules-list">
              <li>
                <strong>Verdict ({IMPEACHMENT_CASE.verdictDate}):</strong> {tally.guilty} guilty,{' '}
                {tally.notGuilty} not guilty, {tally.abstained} abstained, {tally.excluded} excluded.
                The conviction threshold was {IMPEACHMENT_CASE.convictionThreshold} votes
                (two-thirds of the {IMPEACHMENT_CASE.eligibleJudges} senator-judges the court deemed
                able to participate).
              </li>
              <li>
                <strong>Convicted on:</strong> {IMPEACHMENT_CASE.remainingCharge} (the remaining
                charge at verdict).
              </li>
              <li>
                <strong>Penalty:</strong> {IMPEACHMENT_CASE.penalty}.
              </li>
              <li>
                <strong>Who presided:</strong> {IMPEACHMENT_CASE.presidingOfficer};{' '}
                {IMPEACHMENT_CASE.senatePresident}.
              </li>
              <li>
                <strong>Supreme Court:</strong> {IMPEACHMENT_CASE.scRuling}
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="timeline-heading">
          <h2 id="timeline-heading" className="page-h2">Timeline (cited record)</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Event</th>
                </tr>
              </thead>
              <tbody>
                {IMPEACHMENT_TIMELINE.map((t) => (
                  <tr key={t.date + t.event.slice(0, 20)}>
                    <td>{t.date}</td>
                    <td>{t.event}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="votes-heading">
          <h2 id="votes-heading" className="page-h2">How each senator-judge voted</h2>
          <p>
            Alphabetical by last name. Each row also shows whether the seat is on the{' '}
            {SENATE_2028.electionDate} ballot ({SENATE_2028.seatsContested} of{' '}
            {SENATE_2028.seatsTotal} seats). Pindutin ang tally card o filter para ipakita lang
            ang isang grupo.
          </p>
          <div className="stat-grid impeach-tally" role="group" aria-label="Vote tally">
            {VOTES.map((v) => (
              <button
                key={v}
                type="button"
                className={`stat-card impeach-stat vote-${v}`}
                aria-pressed={filter === v}
                onClick={() => toggle(v)}
              >
                <span className="stat-value">{voteSummary(v)}</span>
                <span className="stat-label">{VOTE_LABEL[v]}</span>
                <span className="stat-note">
                  {filter === v ? 'Filter on — pindutin ulit para alisin' : 'Pindutin para i-filter'}
                </span>
              </button>
            ))}
          </div>
          <div className="impeach-split chart-card">
            <div
              className="impeach-bar"
              role="img"
              aria-label={`Vote split of ${total} senator-judges: ${VOTES.map((v) => `${voteSummary(v)} ${VOTE_SHORT[v].toLowerCase()}`).join(', ')}`}
            >
              {VOTES.map((v) => (
                <span
                  key={v}
                  className={`impeach-bar-seg vote-${v}`}
                  style={{ flexGrow: voteSummary(v) }}
                />
              ))}
            </div>
            <div className="impeach-legend">
              {VOTES.map((v) => (
                <span key={v}>
                  <span className={`legend-dot vote-${v}`} aria-hidden="true" /> {VOTE_SHORT[v]}{' '}
                  <strong>{voteSummary(v)}</strong>
                </span>
              ))}
              <span className="stat-note">of {total} senator-judges</span>
            </div>
          </div>
          <div className="chip-row" role="group" aria-label="Filter the roll call">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All ({total})
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={filter === 'ballot'}
              onClick={() => toggle('ballot')}
            >
              On the 2028 ballot ({seatsUp})
            </button>
          </div>
          <p className="stat-note">
            Showing {shown.length} of {total}.{' '}
            {filter !== 'all' && (
              <button type="button" className="link-btn" onClick={() => setFilter('all')}>
                Clear filter
              </button>
            )}
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>
                Roll call, Senate impeachment court, December 17, 2026 (source: Senate verdict
                as reported by Cebu Daily News/Inquirer and Philstar).
              </caption>
              <thead>
                <tr>
                  <th scope="col">Senator</th>
                  <th scope="col">Vote</th>
                  <th scope="col">2028 ballot</th>
                  <th scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => (
                  <tr key={s.name}>
                    <td>{s.name}</td>
                    <td>
                      <span className={`vote-badge vote-${s.vote}`}>{VOTE_SHORT[s.vote]}</span>
                    </td>
                    <td>
                      {s.seatUp2028 ? (
                        <span className={`seat-tag${s.termLimited2028 ? ' seat-limited' : ''}`}>
                          {s.termLimited2028 ? '2028 · term-limited' : '2028 · eligible'}
                        </span>
                      ) : (
                        <span className="seat-none">—</span>
                      )}
                    </td>
                    <td>{[s.note, s.intent].filter(Boolean).join(' · ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadCsv(
                  'qc-impeachment-2026-senator-votes.csv',
                  ['senator', 'vote', 'note', 'seat_up_2028', 'term_limited_2028', 'intent'],
                  SENATORS.map((s) => [
                    s.name,
                    s.vote,
                    s.note ?? '',
                    s.seatUp2028 ? 'yes' : 'no',
                    s.termLimited2028 ? 'yes' : '',
                    s.intent ?? '',
                  ]),
                )
              }
            >
              Download the full roll call (CSV) — free for public reuse with attribution
            </button>
          </p>
        </section>

        <section aria-labelledby="ballot-heading">
          <h2 id="ballot-heading" className="page-h2">The 2028 ballot</h2>
          <ul className="rules-list">
            <li>
              <strong>{SENATE_2028.seatsContested} Senate seats</strong> will be contested on{' '}
              {SENATE_2028.electionDate}: the seats of the senators elected in 2022, whose terms end
              June 30, 2028.
            </li>
            <li>
              <strong>Term-limited (cannot run for re-election):</strong>{' '}
              {SENATORS.filter((s) => s.termLimited2028).map((s) => s.name).join(', ')}.
            </li>
            <li>
              <strong>Eligible to run again:</strong>{' '}
              {SENATORS.filter((s) => s.seatUp2028 && !s.termLimited2028).map((s) => s.name).join(', ')}.
              Eligible is not the same as running: {SENATE_2028.note}
            </li>
            <li>
              The presidency is also at stake in 2028 (six-year term, one term per president, Art.
              VII). This page covers the Senate impeachment court only.
            </li>
          </ul>
        </section>

        <section aria-labelledby="sources-heading">
          <h2 id="sources-heading" className="page-h2">Sources &amp; limits</h2>
          <ul className="rules-list">
            <li>
              Roll call and tally: the Senate court verdict as reported by Cebu Daily News /
              Inquirer and Philstar on December 17, 2026. Exclusions were ruled by the court
              (detained, suspended, medically incapacitated, or beyond the Senate's ability to
              compel attendance).
            </li>
            <li>
              Seat end dates and the 2028 contest list come from the senators' current terms
              (Senate / COMELEC records); eligibility follows the two-consecutive-term limit (Art.
              VI, Sec. 4).
            </li>
            <li>
              Contested characterizations (for example, the defense's and some senators' claim of a
              "mistrial" or political persecution) are attributed to those who said them, not
              adopted by this page.
            </li>
            <li>
              Summary counts: {voteSummary('guilty')} guilty, {voteSummary('not-guilty')} not guilty,{' '}
              {voteSummary('abstained')} abstained, {voteSummary('excluded')} excluded.
            </li>
          </ul>
          <p className="stat-note">
            Sources:{' '}
            {IMPEACHMENT_SOURCES.map((s, i) => (
              <span key={s.url}>
                {i > 0 ? ' · ' : ''}
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.label} <IconExternal size={14} />
                </a>
              </span>
            ))}
          </p>
        </section>

        <p>
          <Link to="/government" className="back-link">← Government directory</Link>
          {' · '}
          <Link to="/government/elections" className="back-link">2025 election results</Link>
          {' · '}
          <Link to="/government/former-officials" className="back-link">Former officials — documented cases</Link>
        </p>
      </div>
    </div>
  );
}
