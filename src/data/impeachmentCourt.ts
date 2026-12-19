/**
 * Public record of the 2026 impeachment court (Senate sitting as the court of
 * impeachment) and the senators whose seats are on the 2028 ballot.
 *
 * Every fact here is from official outcomes or reputable reporting of the
 * official record, cited on the page. This file records votes and outcomes
 * only: it carries no endorsements and no "vote for" guidance. Verify against
 * the cited sources before editing; never add allegations without a citation.
 */

export type ImpeachmentVote = 'guilty' | 'not-guilty' | 'abstained' | 'excluded';

export interface SenatorRecord {
  name: string;
  vote: ImpeachmentVote;
  /** How the record frames it, only when the vote is not a plain guilty/not guilty. */
  note?: string;
  /** Seat is contested in the May 8, 2028 election (term ends June 30, 2028). */
  seatUp2028: boolean;
  /** For 2028 seats: barred from re-election by the two-consecutive-term limit. */
  termLimited2028?: boolean;
  /** Publicly stated plans, attributed and changeable (not candidacy filings). */
  intent?: string;
}

/** Case facts as of the December 17, 2026 judgment. */
export const IMPEACHMENT_CASE = {
  accused: 'Vice President Sara Z. Duterte',
  caseNo: '004-2026',
  houseAction: 'Impeached by the House of Representatives, 257–25–9',
  houseDate: 'May 12, 2026',
  transmitted: 'May 14, 2026',
  trialOpened: 'July 6, 2026',
  verdictDate: 'December 17, 2026',
  tally: { guilty: 15, notGuilty: 4, abstained: 1, excluded: 4 },
  eligibleJudges: 20,
  convictionThreshold: 14,
  remainingCharge:
    'Article II — unexplained wealth and SALN (statement of assets, liabilities and net worth) discrepancies',
  penalty: 'Removal from office and perpetual disqualification from holding public office',
  presidingOfficer: 'Sen. Francis Escudero (presiding officer)',
  senatePresident: 'Sen. Win Gatchalian (Senate President; cast the 15th guilty vote)',
  scRuling:
    'Supreme Court, December 9, 2026 decision (released December 11): 9–5, the number of votes needed to convict is a political question vested in the Senate.',
} as const;

export const IMPEACHMENT_TIMELINE: Array<{ date: string; event: string }> = [
  { date: 'Feb 2026', event: 'House Justice Committee dismisses impeachment complaints against President Marcos, ruling they lacked substance (one-year bar rule upheld by 284 lawmakers).' },
  { date: 'May 12, 2026', event: 'House of Representatives endorses the impeachment of VP Sara Duterte, 257–25–9, on grounds including misuse of confidential funds, unexplained wealth, and an alleged assassination threat.' },
  { date: 'May 14, 2026', event: 'Articles of Impeachment transmitted to the Senate.' },
  { date: 'July 6, 2026', event: 'Senate impeachment court opens the trial (Case No. 004-2026).' },
  { date: 'Dec 9, 2026', event: 'Supreme Court rules 9–5 that the Senate decides how many votes are needed to convict (decision released December 11).' },
  { date: 'Dec 16, 2026', event: 'Final arguments and summation.' },
  { date: 'Dec 17, 2026', event: 'Verdict: 15 guilty, 4 not guilty, 1 abstention, 4 senator-judges excluded. Conviction threshold was 14 of 20 eligible judges. Judgment entered 5:19 p.m.' },
];

/**
 * All 24 senators at the time of the verdict, alphabetical by last name.
 * Vote list: Senate conviction roll call, December 17, 2026 (see sources).
 * Seat data: current-senator terms (12 seats end June 30, 2028).
 */
export const SENATORS: SenatorRecord[] = [
  { name: 'Bam Aquino', vote: 'guilty', seatUp2028: false },
  { name: 'Alan Peter Cayetano', vote: 'abstained', note: 'Abstention recorded; the presiding officer directed it be qualified as a vote for a mistrial', seatUp2028: true },
  { name: 'Pia Cayetano', vote: 'guilty', seatUp2028: false },
  { name: 'Ronald "Bato" dela Rosa', vote: 'excluded', note: 'Excluded: whereabouts unknown after an ICC arrest warrant was unsealed', seatUp2028: false },
  { name: 'JV Ejercito', vote: 'guilty', seatUp2028: true },
  { name: 'Francis Escudero', vote: 'guilty', note: 'Presiding officer', seatUp2028: true },
  { name: 'Jinggoy Estrada', vote: 'excluded', note: 'Excluded: detained and under preventive suspension over plunder charges', seatUp2028: true },
  { name: 'Win Gatchalian', vote: 'guilty', note: 'Senate President; cast the 15th guilty vote', seatUp2028: true, termLimited2028: true },
  { name: 'Bong Go', vote: 'not-guilty', seatUp2028: false },
  { name: 'Risa Hontiveros', vote: 'guilty', seatUp2028: true, termLimited2028: true },
  { name: 'Ping Lacson', vote: 'guilty', seatUp2028: false },
  { name: 'Lito Lapid', vote: 'guilty', seatUp2028: false },
  { name: 'Loren Legarda', vote: 'excluded', note: 'Excluded: absent for most of the proceedings (medical treatment overseas); subject to an arrest warrant', seatUp2028: true },
  { name: 'Imee Marcos', vote: 'not-guilty', seatUp2028: false },
  { name: 'Rodante Marcoleta', vote: 'excluded', note: 'Excluded: detained and under preventive suspension over plunder charges', seatUp2028: false },
  { name: 'Robin Padilla', vote: 'not-guilty', seatUp2028: true, intent: 'Said he plans to retire in 2028 (statements can change)' },
  { name: 'Kiko Pangilinan', vote: 'guilty', seatUp2028: false },
  { name: 'Tito Sotto', vote: 'guilty', seatUp2028: false },
  { name: 'Erwin Tulfo', vote: 'guilty', seatUp2028: false },
  { name: 'Raffy Tulfo', vote: 'guilty', seatUp2028: true },
  { name: 'Joel Villanueva', vote: 'guilty', seatUp2028: true, termLimited2028: true },
  { name: 'Camille Villar', vote: 'not-guilty', seatUp2028: false },
  { name: 'Mark Villar', vote: 'guilty', seatUp2028: true },
  { name: 'Migz Zubiri', vote: 'guilty', note: 'Cast the 14th guilty vote that reached the threshold', seatUp2028: true, termLimited2028: true },
];

export const SENATE_2028 = {
  electionDate: 'May 8, 2028',
  seatsContested: 12,
  seatsTotal: 24,
  note: 'The 12 seats last elected in 2022 are contested; their terms end June 30, 2028. In the 2028 class, 4 senators are term-limited (two consecutive terms) and 8 are eligible to run again. No candidacies have been filed; the COMELEC calendar sets filing dates.',
} as const;

export interface ImpeachmentSource {
  label: string;
  url: string;
}

export const IMPEACHMENT_SOURCES: ImpeachmentSource[] = [
  {
    label: 'Cebu Daily News / Inquirer, Dec 17 2026 — verdict and full roll call',
    url: 'https://cebudailynews.inquirer.net/795064/breaking-senate-convicts-vp-sara-duterte-over-unexplained-wealth-allegations',
  },
  {
    label: 'Philstar, Dec 17 2026 — convicted and barred from office',
    url: 'https://www.philstar.com/headlines/2026/12/17/2577479/sara-duterte-convicted-barred-office-historic-impeachment-vote',
  },
  {
    label: 'Philstar, Dec 12 2026 — SC 9–5 on the vote count',
    url: 'https://philstar.com/headlines/2026/12/12/2576259/sc-voted-9-5-impeach-trial-rules-exclusive-domain-senate/amp',
  },
  {
    label: 'PNA — at a glance: VP Sara impeachment trial',
    url: 'https://www.pna.gov.ph/article/at-a-glance-vp-saras-impeachment-trial',
  },
  {
    label: 'House of Representatives press release, 2026',
    url: 'https://www.congress.gov.ph/media/press-releases/9747',
  },
  {
    label: 'Senate of the Philippines (official)',
    url: 'https://www.senate.gov.ph/',
  },
  {
    label: 'COMELEC (official)',
    url: 'https://comelec.gov.ph/',
  },
  {
    label: 'Official Gazette — 1987 Constitution, Art. XI (impeachment)',
    url: 'https://www.officialgazette.gov.ph/constitutions/1987-constitution/',
  },
];
