/**
 * Verified public-record facts used by the Term Record sections: COA city
 * audit context and documented personal issues. Every entry must trace to a
 * public record (COA report/FAQ, COMELEC, Ombudsman/court decision as
 * reported, or reputable news citing those records). Never add allegations
 * without a citation, and never estimate figures.
 */

export interface PublicRecordSource {
  label: string;
  url: string;
}

export interface PublicRecordIssue {
  title: string;
  dateLabel: string;
  summary: string;
  /** Plain-language explanation (Taglish) for non-specialist readers. */
  plainTl: string;
  sources: PublicRecordSource[];
}

export const COA_AAR_URL = 'https://www.coa.gov.ph/reports/annual-audit-reports/';
export const COA_DISALLOWANCE_FAQ_URL = 'https://www.coa.gov.ph/FAQS/what-is-disallowance';

/** COA city-audit context for Quezon City (city level — not a personal grade). */
export const CITY_AUDIT = {
  opinions:
    'Unmodified opinions on QC financial statements for CY2020–CY2025 (six straight years — the City Accounting Department page states QC has earned six unqualified COA opinions for its annual reports from 2020 to 2025). COA defines an unmodified opinion as statements prepared, in all material respects, in accordance with the applicable financial reporting framework.',
  revenue2024B: 31.434,
  revenue2023B: 29.143,
  rpt2024B: 10.32,
  rpt2023B: 9.99,
  housing2024M: 974.151,
  housing2023M: 895.751,
  plainTl:
    'Sa simpleng salita: sinabi ng COA na tama at patas ang pagkakalahad ng pera ng lungsod sa financial statements. Hindi ito grade ng serbisyo, at hindi ibig sabihin na walang problema sa proyekto — ang audit observations ng COA ay hiwalay na listahan ng dapat ayusin.',
};

/**
 * Documented personal issues, keyed by portal profile slug (councilor slug,
 * official slug, or barangay slug). Empty by default: an official appears
 * here only when a COA/Ombudsman/court/COMELEC record names them.
 */
export const PERSONAL_ISSUES: Record<string, PublicRecordIssue[]> = {
  'claro-quirino-3-b': [
    {
      title:
        'Ombudsman preventive suspension of Punong Barangay over unsettled COA disallowances (administrative case pending)',
      dateLabel: 'Ombudsman order reported 30 October 2026',
      summary:
        'The Office of the Ombudsman placed Punong Barangay Ronald N. Tagle and Barangay Treasurer Richelle Ann Formanes Santillan of Brgy. Quirino 3-B (Claro) under preventive suspension for up to six months, pending administrative charges for grave misconduct and gross neglect of duty. The case rests on COA audits (2017–2023) that flagged undocumented disbursements and issued Audit Observation Memoranda and Notices of Disallowance. Amounts reported: ₱22.71 million released without required disbursement vouchers (2018–2023), reduced on appeal to ₱22.28 million in unsettled disallowances; procurement transactions in 2017–2018 worth about ₱1.4 million lacked complete documents. Reports say the officials filed a motion for reconsideration. Preventive suspension is not a penalty, and the administrative case is not a final finding of guilt.',
      plainTl:
        'Sa simpleng salita: pinahinto muna sila sa trabaho (hanggang 6 na buwan) habang dinidinig ang kaso. Hindi pa ito hatol na guilty. Ang nakita ng COA: ₱22.28M na gastos na kulang ang dokumento at hindi pa naaayos.',
      sources: [
        {
          label: 'Inquirer.net, 30 Oct 2026 (Ombudsman order)',
          url: 'https://newsinfo.inquirer.net/2333180/ombudsman-suspends-2-qc-barangay-execs-for-undocumented-transactions',
        },
        {
          label: 'Daily Tribune, 30 Oct 2026 (Ombudsman order)',
          url: 'https://tribune.net.ph/2026/10/30/qc-barangay-officials-suspended-over-22m-in-unresolved-audit-findings',
        },
      ],
    },
  ],
};

export function getPersonalIssues(recordKey?: string): PublicRecordIssue[] {
  if (!recordKey) return [];
  return PERSONAL_ISSUES[recordKey] ?? [];
}
