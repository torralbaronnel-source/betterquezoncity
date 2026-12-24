/**
 * BIR tax computation helpers and deadline rules.
 *
 * Sources (official BIR issuances):
 * - Annual graduated rates (2023 onwards): RR No. 8-2018 (TRAIN), Sec. 24(A)(2)(a) NIRC.
 * - Withholding tax tables (2023 onwards): RR No. 11-2018 Annex E.
 * - 8% option / OSD / percentage tax: RR No. 8-2018; Sec. 24(A)(2)(b), 34(L), 116 NIRC.
 * - Deadlines: NIRC due dates as announced in the BIR Interactive Tax Calendar
 *   (RMC No. 110-2025). Weekend due dates move to the next working day; holidays and
 *   eFPS group schedules can move dates further — always verify in BIR Tax Reminder.
 * All calculators are estimates for guidance only, not tax advice.
 */
import { BIR_QC_COLLECTIONS_SNAPSHOT, type BirCollectionYear } from '../data/bir-collections';

export const VAT_THRESHOLD = 3_000_000;
export const NONTAXABLE_BASE = 250_000;

/** 2023-onwards annual graduated schedule: tax = base + rate × (income − over). */
const ANNUAL_BRACKETS: ReadonlyArray<{ over: number; base: number; rate: number }> = [
  { over: 0, base: 0, rate: 0 },
  { over: 250_000, base: 0, rate: 0.15 },
  { over: 400_000, base: 22_500, rate: 0.2 },
  { over: 800_000, base: 102_500, rate: 0.25 },
  { over: 2_000_000, base: 402_500, rate: 0.3 },
  { over: 8_000_000, base: 2_202_500, rate: 0.35 },
] as const;

export function annualIncomeTax(taxableIncome: number): number {
  const x = Math.max(0, taxableIncome);
  let bracket = ANNUAL_BRACKETS[0];
  for (const b of ANNUAL_BRACKETS) {
    if (x > b.over) bracket = b;
  }
  return bracket.base + bracket.rate * (x - bracket.over);
}

export type PayrollPeriod = 'daily' | 'weekly' | 'semi-monthly' | 'monthly';

/**
 * RR 11-2018 Annex E (effective 1 Jan 2023 onwards). Each bracket: tax =
 * baseAtStart + rate × (compensation − start). Compensation at/below the
 * second start amount is tax-free (the ₱20,833/month zero bracket annualized).
 */
const WITHHOLDING: Record<PayrollPeriod, { starts: number[]; bases: number[]; rates: number[] }> = {
  daily: {
    starts: [685, 1_096, 2_192, 5_479, 21_918],
    bases: [0, 61.65, 280.85, 1_102.6, 6_034],
    rates: [0.15, 0.2, 0.25, 0.3, 0.35],
  },
  weekly: {
    starts: [4_808, 7_692, 15_385, 38_462, 153_846],
    bases: [0, 432.6, 1_971.2, 7_740.45, 42_355.65],
    rates: [0.15, 0.2, 0.25, 0.3, 0.35],
  },
  'semi-monthly': {
    starts: [10_417, 16_667, 33_333, 83_333, 333_333],
    bases: [0, 937.5, 4_270.7, 16_770.7, 91_770.7],
    rates: [0.15, 0.2, 0.25, 0.3, 0.35],
  },
  monthly: {
    starts: [20_833, 33_333, 66_667, 166_667, 666_667],
    bases: [0, 1_875, 8_541.8, 33_541.8, 183_541.8],
    rates: [0.15, 0.2, 0.25, 0.3, 0.35],
  },
};

export function withholdingTax(period: PayrollPeriod, taxableCompensation: number): number {
  const t = WITHHOLDING[period];
  const x = Math.max(0, taxableCompensation);
  let i = -1;
  for (let k = 0; k < t.starts.length; k += 1) {
    if (x > t.starts[k]) i = k;
  }
  // i === 0 is the first TAXABLE bracket (base 0); only below it (i === -1) is tax-free.
  if (i < 0) return 0;
  return t.bases[i] + t.rates[i] * (x - t.starts[i]);
}

export interface SelfEmployedComparison {
  gross: number;
  eligible8: boolean;
  tax8: number;
  graduatedTaxableOsd: number;
  graduatedIncomeTax: number;
  percentageTax: number;
  graduatedTotal: number;
}

/** Pure self-employed/professional, non-VAT: 8% option vs graduated + OSD + 3% percentage tax. */
export function compareSelfEmployed(grossSales: number): SelfEmployedComparison {
  const gross = Math.max(0, grossSales);
  const graduatedTaxableOsd = gross * 0.6; // 40% Optional Standard Deduction (Sec. 34(L))
  const graduatedIncomeTax = annualIncomeTax(graduatedTaxableOsd);
  return {
    gross,
    eligible8: gross <= VAT_THRESHOLD,
    tax8: 0.08 * Math.max(0, gross - NONTAXABLE_BASE),
    graduatedTaxableOsd,
    graduatedIncomeTax,
    percentageTax: 0.03 * gross,
    graduatedTotal: graduatedIncomeTax + 0.03 * gross,
  };
}

/* ------------------------------- Deadlines ------------------------------- */

export type BirCategory =
  | 'Employees'
  | 'Self-employed & professionals'
  | 'Employers & businesses'
  | 'Property & one-time';

export interface BirDeadline {
  /** Adjusted due date (weekends moved to next working day). */
  date: Date;
  /** Standard due date before weekend adjustment, ISO yyyy-mm-dd. */
  standardIso: string;
  moved: boolean;
  form: string;
  title: string;
  who: string;
  category: BirCategory;
}

function nextWorkingDay(d: Date): Date {
  const out = new Date(d);
  while (out.getDay() === 0 || out.getDay() === 6) {
    out.setDate(out.getDate() + 1);
  }
  return out;
}

function isoOf(y: number, m: number, day: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Recurring deadlines for calendar-year taxpayers over the next `windowMonths`.
 * Standard NIRC due dates; weekend adjustment applied. Public holidays, eFPS
 * industry-group schedules, and BIR extension circulars can move actual dates —
 * the BIR Tax Reminder (bir.gov.ph/Tax-Reminder) is authoritative.
 */
export function upcomingDeadlines(from: Date, windowMonths = 14): BirDeadline[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(from.getFullYear(), from.getMonth() + windowMonths + 1, 0, 23, 59, 59);
  const out: BirDeadline[] = [];
  const add = (y: number, m: number, day: number, d: Omit<BirDeadline, 'date' | 'standardIso' | 'moved'>) => {
    const standard = new Date(y, m, day);
    const adjusted = nextWorkingDay(standard);
    if (adjusted < start || adjusted > end) return;
    out.push({
      ...d,
      date: adjusted,
      standardIso: isoOf(y, m, day),
      moved: adjusted.getTime() !== standard.getTime(),
    });
  };

  const firstTxn = new Date(from.getFullYear(), from.getMonth() - 1, 1);
  for (let k = 0; k < windowMonths + 3; k += 1) {
    const txn = new Date(firstTxn.getFullYear(), firstTxn.getMonth() + k, 1);
    const ty = txn.getFullYear();
    const tm = txn.getMonth();
    const dueM = new Date(ty, tm + 1, 10);
    add(dueM.getFullYear(), dueM.getMonth(), 10, {
      form: '1601-C',
      title: 'Monthly remittance of income tax withheld on compensation',
      who: 'Employers (withholding agents)',
      category: 'Employers & businesses',
    });
    if (tm % 3 !== 2) {
      add(dueM.getFullYear(), dueM.getMonth(), 10, {
        form: '0619-E / 0619-F',
        title: 'Monthly creditable (expanded) / final withholding tax — first two months of the quarter',
        who: 'Withholding agents',
        category: 'Employers & businesses',
      });
    }
  }

  for (let y = from.getFullYear(); y <= from.getFullYear() + 2; y += 1) {
    // Quarterly income tax — individuals: 15 May / 15 Aug / 15 Nov (Sec. 74(A)).
    add(y, 4, 15, { form: '1701Q', title: 'Quarterly income tax return (Q1)', who: 'Self-employed & professionals', category: 'Self-employed & professionals' });
    add(y, 7, 15, { form: '1701Q', title: 'Quarterly income tax return (Q2)', who: 'Self-employed & professionals', category: 'Self-employed & professionals' });
    add(y, 10, 15, { form: '1701Q', title: 'Quarterly income tax return (Q3)', who: 'Self-employed & professionals', category: 'Self-employed & professionals' });
    // Corporate quarterly (60th day after quarter): 30 May / 29 Aug / 29 Nov.
    add(y, 4, 30, { form: '1702Q', title: 'Quarterly corporate income tax return (Q1)', who: 'Corporations & partnerships', category: 'Employers & businesses' });
    add(y, 7, 29, { form: '1702Q', title: 'Quarterly corporate income tax return (Q2)', who: 'Corporations & partnerships', category: 'Employers & businesses' });
    add(y, 10, 29, { form: '1702Q', title: 'Quarterly corporate income tax return (Q3)', who: 'Corporations & partnerships', category: 'Employers & businesses' });
    // VAT / percentage tax: 25th day after quarter.
    add(y, 0, 25, { form: '2550Q / 2551Q', title: 'Quarterly VAT return / percentage tax return (Q4)', who: 'VAT-registered / non-VAT taxpayers', category: 'Self-employed & professionals' });
    add(y, 3, 25, { form: '2550Q / 2551Q', title: 'Quarterly VAT return / percentage tax return (Q1)', who: 'VAT-registered / non-VAT taxpayers', category: 'Self-employed & professionals' });
    add(y, 6, 25, { form: '2550Q / 2551Q', title: 'Quarterly VAT return / percentage tax return (Q2)', who: 'VAT-registered / non-VAT taxpayers', category: 'Self-employed & professionals' });
    add(y, 9, 25, { form: '2550Q / 2551Q', title: 'Quarterly VAT return / percentage tax return (Q3)', who: 'VAT-registered / non-VAT taxpayers', category: 'Self-employed & professionals' });
    // Third-month withholding: quarterly remittance, last day of month after quarter.
    add(y, 0, 31, { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (Q4)', who: 'Withholding agents', category: 'Employers & businesses' });
    add(y, 3, 30, { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (Q1)', who: 'Withholding agents', category: 'Employers & businesses' });
    add(y, 6, 31, { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (Q2)', who: 'Withholding agents', category: 'Employers & businesses' });
    add(y, 9, 31, { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (Q3)', who: 'Withholding agents', category: 'Employers & businesses' });
    // Annual / January–April season (due in year y, for year y−1).
    add(y, 0, 20, { form: '2307', title: 'Give Certificate of Creditable Tax Withheld at Source to payees', who: 'Withholding agents', category: 'Employers & businesses' });
    add(y, 0, 31, { form: '1604-C / 1604-F', title: 'Annual information returns (compensation / final withholding) with alphalists', who: 'Employers & withholding agents', category: 'Employers & businesses' });
    add(y, 0, 31, { form: '2316', title: 'Give each employee their BIR Form 2316 (year-end)', who: 'Employers', category: 'Employees' });
    add(y, 1, 28, { form: '2316', title: 'Submit signed 2316 duplicates for substituted filing', who: 'Employers', category: 'Employers & businesses' });
    add(y, 2, 1, { form: '1604-E', title: 'Annual information return of creditable taxes withheld (expanded) with alphalist', who: 'Withholding agents', category: 'Employers & businesses' });
    add(y, 3, 15, { form: '1700 / 1701 / 1701A / 1702', title: 'Annual income tax return (calendar-year taxpayers)', who: 'Individuals & corporations (employees under substituted filing exempt)', category: 'Self-employed & professionals' });
  }

  const seen = new Set<string>();
  return out
    .filter((d) => {
      const key = `${d.date.toISOString()}|${d.form}|${d.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function formatDeadlineDate(d: Date): string {
  return new Intl.DateTimeFormat('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

/* --------------------------- QC collections (snapshot) --------------------------- */

export interface BirCollectionsResult {
  years: BirCollectionYear[];
  live: boolean;
}

/**
 * QC monthly BIR collections, read from the daily-synced local snapshot
 * (public/qc-data/bir-qc-collections.json) so visitors never hit
 * data.bettergov.ph / huggingface per page load. Falls back to the committed
 * snapshot constant if the local snapshot is missing (e.g. before first sync).
 */
export async function loadBirCollections(): Promise<BirCollectionsResult> {
  try {
    const res = await fetch('/qc-data/bir-qc-collections.json', {
      headers: { accept: 'application/json' },
    });
    if (res.ok) {
      const json = (await res.json()) as { years?: BirCollectionYear[] };
      if (Array.isArray(json.years) && json.years.length >= 3) {
        return { years: json.years, live: true };
      }
    }
  } catch {
    /* fall through to committed snapshot */
  }
  return { years: BIR_QC_COLLECTIONS_SNAPSHOT, live: false };
}

export function annualTotalMillion(y: BirCollectionYear): number {
  return y.monthlyMillionPhp.reduce((a, b) => a + b, 0);
}
