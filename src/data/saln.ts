/**
 * Publicly released SALN figures for officials profiled on this portal.
 *
 * SALNs are self-declared under oath (RA 6713). Figures may only be added
 * here from official public releases — House/Senate Secretary summaries,
 * Ombudsman-released copies, or SALN Tracker PH (saln.bettergov.ph)
 * entries — each with its source URL. Never estimate or copy from
 * net-worth estimate sites. Keyed by normalized full name.
 *
 * As of December 2026 no Quezon City local official (Mayor, Vice Mayor,
 * councilors) and none of QC's six Representatives appear in the public
 * releases checked: SALN Tracker PH covers national officials only, and
 * House members release SALNs voluntarily (16 of 318 as of Nov 2025,
 * per Rappler). Local officials' SALNs are filed with the Ombudsman and
 * may be requested under Ombudsman MC No. 3 (2025).
 */
export interface SalnRecord {
  /** Filing year / period label, e.g. "2024" */
  year: string;
  /** As-of date label, e.g. "December 31, 2024" */
  asOf: string;
  assets: number;
  liabilities: number;
  netWorth: number;
  sourceLabel: string;
  sourceUrl: string;
}

export const SALN_RECORDS: Record<string, SalnRecord[]> = {};

function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^(hon\.|atty\.|dr\.|doc\.)\s*/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function getSalnRecordsFor(name: string): SalnRecord[] {
  const records = SALN_RECORDS[normalizeName(name)] ?? [];
  return [...records].sort((a, b) => b.year.localeCompare(a.year));
}
