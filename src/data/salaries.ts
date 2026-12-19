/**
 * Prescribed monthly compensation for elected officials, from official
 * salary schedules — not estimates.
 *
 * Basis: EO No. 64 (s. 2024) updated salary schedule, third tranche
 * effective January 1, 2026 (DBM National Budget Circular No. 601,
 * Annex A). EO 64's fourth and final tranche takes effect January 1,
 * 2027 (Sec. 5); its Annex amounts are shown separately as scheduled
 * 2027 rates until the DBM implementing circular and the LGU adoption
 * schedule (LBC) are issued. Salary grades per RA 7160 (Local Government Code):
 * city mayor SG 30 (Sec. 455(d)), city vice-mayor SG 28 for highly
 * urbanized cities (Sec. 456(b)), sangguniang panlungsod members in
 * highly urbanized cities SG 27 (Sec. 458(b)); House members are
 * SG 31 under the standardization law. LGU adoption follows DBM Local
 * Budget Circulars (special cities/first-class cities adopt at 100% of
 * the national schedule, subject to sanggunian authorization and the
 * personal-services cap). Amounts are Step 1 to Step 8 of the grade —
 * actual step depends on years of service, and take-home pay differs
 * with allowances, bonuses, and deductions.
 *
 * Barangay officials receive honoraria, not salaries (LGC Sec. 393):
 * statutory floors of ₱1,000 (Punong Barangay) and ₱600 (kagawad,
 * secretary, treasurer), with DBM ceilings pegged to SG 14 Step 1
 * (Punong Barangay), SG 10 Step 1 (kagawad/secretary/treasurer), and
 * SG 9 Step 1 for SK officials (pro-rated by attendance, not to exceed
 * the kagawad honorarium actually received). Actual amounts are set by
 * barangay appropriation ordinances within those ceilings.
 */
export interface SalaryEntry {
  grade: number;
  /** Monthly amount at Step 1 (2026 third tranche), in pesos. */
  step1: number;
  /** Monthly amount at Step 8 (2026 third tranche), in pesos. */
  step8: number;
  /** EO 64 fourth/final tranche effective Jan 1, 2027 (scheduled; subject to DBM circular). */
  scheduled2027?: { step1: number; step8: number };
}

export const EO64_URL = 'https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/5/97714';
export const DBM_NBC_601_URL =
  'https://www.dbm.gov.ph/wp-content/uploads/Issuances/2026/National-Budget-Circular/NATIONAL-BUDGET-CIRCULAR-NO.-601_NEW.pdf';
export const DBM_LBC_172_URL =
  'https://www.dbm.gov.ph/wp-content/uploads/Issuances/2026/Local-Budget-Circular/LOCAL-BUDGET-CIRCULAR-NO-172-DATED-JULY-16-2026.pdf';
export const LGC_TITLE3_URL =
  'https://lawplayer.com/ph/act/ra-7160/section/book-3.title-3';

/** City Mayor — LGC Sec. 455(d), SG 30. */
export const MAYOR_SALARY: SalaryEntry = {
  grade: 30, step1: 210718, step8: 234240, scheduled2027: { step1: 218237, step8: 241758 },
};
/** City Vice-Mayor (highly urbanized city) — LGC Sec. 456(b), SG 28. */
export const VICE_MAYOR_SALARY: SalaryEntry = {
  grade: 28, step1: 167129, step8: 185537, scheduled2027: { step1: 173788, step8: 192196 },
};
/** Sangguniang Panlungsod member (highly urbanized city) — LGC Sec. 458(b), SG 27. */
export const COUNCILOR_SALARY: SalaryEntry = {
  grade: 27, step1: 148940, step8: 165310, scheduled2027: { step1: 155217, step8: 171587 },
};
/** Member of the House of Representatives — SG 31. */
export const REPRESENTATIVE_SALARY: SalaryEntry = {
  grade: 31, step1: 300961, step8: 342310, scheduled2027: { step1: 308730, step8: 350080 },
};

/** Barangay honoraria ceilings (Step 1 of the pegged grade, 2026 schedule). */
export const BARANGAY_HONORARIA_MAX = {
  punongBarangay: { grade: 14, step1: 38764 },
  kagawad: { grade: 10, step1: 26917 },
  skChairperson: { grade: 9, step1: 24329 },
} as const;
