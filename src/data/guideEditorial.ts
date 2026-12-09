/**
 * Editorial layer for service guides: this portal's own plain-language
 * rendering of each process (what it is, what to prepare, the steps, tips),
 * written from the LGU guide text and linked official pages. The full LGU
 * text remains available in a collapsed source section on each guide page.
 * Facts only — nothing here adds requirements the source guide does not state.
 */
export interface GuideEditorial {
  what: string;
  bring?: string[];
  steps?: string[];
  tips?: string[];
  feesNote?: string;
  whereNote?: string;
}

export const GUIDE_EDITORIAL: Record<string, GuideEditorial> = {
  'how-to-apply-for-a-qcitizen-id': {
    what: 'The QCitizen ID is the city-issued ID used to access QC online services and partner-establishment promos and discounts. Application is online through QC E-Services, or on-site at City Hall.',
    bring: [
      'Option 1 — one standalone ID with complete details (full name, birthdate, sex, photo, signature/thumbprint, QC address): UMID/ePhilID, driver’s license (or digital QR license), postal ID, voter’s ID or voter’s certificate with seal, barangay certificate of residency, or GSIS e-Card.',
      'Option 2 — two proofs of identity plus one proof of residency. Identity: passport, PRC ID, PWD ID, senior citizen ID, PSA birth certificate, IBP ID, current school ID, government employment ID, SSS ID, OWWA ID, NBI clearance, police clearance, or PhilHealth ID.',
      'Proof of residency: utility bills under the applicant’s name for the last 6 months — electricity, water, internet, cellphone, telephone, or bank statement.',
    ],
    steps: [
      'Register or log in to QC E-Services.',
      'Choose “QC ID eApplication” and follow the on-screen instructions.',
      'Wait for the notification: approval, or the reason for rejection.',
      'If rejected, correct the data/document and reapply.',
    ],
    tips: [
      'Check that a standalone ID shows a valid QC address; if any required detail is missing, add a proof of residency.',
      'On-site processing is available at the ground floor of Civic Center Building A, QC Hall compound.',
    ],
  },
  'how-do-i-get-medical-assistance-non-covid': {
    what: 'Financial/medical assistance for QC residents (with QCitizen ID) who need medicines, medical supplies, or laboratory procedures.',
    bring: [
      'For medicines/supplies: original or certified true copy of medical certificate (outpatient) or clinical abstract (confined) — doctor’s complete name, signature, and license number, issued within the last 3 months; latest original prescription with the same doctor details; original/certified barangay certificate of indigency (3–6 months validity); one photocopy of a valid government ID of patient or representative (QCitizen ID preferred).',
      'For laboratories: same medical certificate/abstract; latest laboratory request with price quotation and doctor details; indigency certificate; ID photocopy.',
      'If claiming through an authorized representative: representative’s QCID/valid ID plus an authorization letter stating the relationship to the patient.',
    ],
    steps: [
      'Go to the Information Desk of the nearest District Action Center.',
      'Present the requirements for assessment.',
      'Undergo the intake interview; the application is assessed on-site.',
    ],
    tips: [
      'Validity windows matter: medical certificate/prescription must be from the last 3 months; indigency certificate 3–6 months.',
      'Bring originals or certified true copies — photocopies alone are for the ID requirement.',
    ],
  },
  'payment-centers': {
    what: 'Satellite payment centers of the City Treasurer’s Office across QC districts, opened to decongest City Hall during tax payment season. Open Monday–Friday, 8:00 AM–5:00 PM.',
    bring: ['Payment reference/assessment details for the due being paid (see the full list in the LGU text below).'],
    steps: [
      'Choose the nearest satellite center for your district (centers and officers are listed in the full guide below).',
      'Pay at the center — accepted dues: business tax (gross sales ₱500,000 and below), real property tax, community tax certificate, and miscellaneous fees.',
      'Keep the official receipt for your records.',
    ],
    whereNote:
      'District 1: La Loma (Mayon St.), San Antonio (Sto. Niño St., SFDM). District 2: Batasan (District 2 Action Center), Marilag (25 Calderon St., Project 4). District 4: Galas (Unang Hakbang St., Brgy. San Isidro), Paligsahan (65 Scout Reyes St., Diliman). District 5: Novaliches (Jordan Plains Subd.), Talipapa (Brgy. Hall). Full directory in the LGU text below.',
  },
  'how-to-file-a-complaint-in-qc-ireport': {
    what: 'QC iReport is the reporting platform for non-emergency city concerns — potholes, illegal parking, uncollected garbage, and similar. Report status can be monitored in real time. Emergencies still go to QC Helpline 122.',
    steps: [
      'Verified account: log in to QC eServices or the QCitizen app, choose “File a Report” in Quick Access Services (disable the pop-up blocker first), open the QC iReport link, and click “Submit Report”.',
      'Enter location details and pin the exact incident location on the map.',
      'Select the incident type, describe what happened, and upload up to five supporting photos.',
      'Submit. Track progress under “My Reports”.',
      'Guest path: log in as guest on QC iReport, enter an email address, verify with the emailed code, then file the same way. To check a guest report later, use the same email and the one-time password.',
    ],
    tips: [
      'Pin the location precisely and attach clear photos — these decide how fast the concern is routed.',
      'Maximum of five photos per report.',
    ],
    whereNote: 'Issuing office: Quezon City Citizen Services Department (helpdesk@quezoncity.gov.ph).',
  },
  'qc-scholars-guide': {
    what: 'The QC Scholarship Program gives tuition fee grants and stipends to deserving/underprivileged students in four categories: Senior High School, Tertiary, Postgraduate, and Continuing Education/Vocational. Renewal is every school year (SHS) or term/semester (tertiary/postgraduate) if the Scholarship Guidelines conditions are met.',
    feesNote:
      'Per school year (tuition grant + stipend): SHS — ₱20,000 + ₱10,000 (Academic, Specialized Track, Athletic & Arts, Youth Leaders). Tertiary — QC Excel ₱110,000 + ₱50,000; Academic ₱80,000 + ₱25,000; Athletic & Arts ₱55,000 + ₱25,000; Youth Leaders ₱55,000 + ₱25,000; Economic ₱10,000 + ₱10,000. Postgraduate — ₱55,000 + ₱50,000 (₱20,000 stipend auto-released; remaining ₱30,000 via Thesis/Dissertation Grant application). Vocational/continuing — ₱10,000 stipend. Filipino Language & Creative Writing grant — ₱10,000 fixed (+₱30,000 publication assistance).',
    tips: [
      'Scholarship is renewable only while Scholarship Guidelines conditions are maintained — check grade/standing requirements in the full LGU guide below.',
      'Postgraduate scholars automatically receive ₱20,000; the balance requires a thesis/dissertation grant application.',
    ],
  },
  'how-to-avail-of-the-pangkabuhayang-qc-program': {
    what: 'Pangkabuhayang QC (PBQC) is a livelihood training and capital assistance program for QCitizens planning to start a business.',
    bring: [
      'Qualifications: QC resident, 18 years old and above; not a previous PBQC beneficiary (nor from a beneficiary’s household); physically able to work; the applicant must be the one starting the business; not an employee of national/local/barangay government.',
      'Must belong to a listed category: micro-entrepreneur/vendor, unemployed, solo parent, person with disability, returning OFW or OFW household member, or completer of a 16-hour-or-more livelihood/entrepreneurship training endorsed by QC/national government or city partners.',
      'General requirements: QCitizen ID plus another government ID (options include PhilSys ID, passport, driver’s license, PRC ID, SSS UMID/eCard, GSIS, Pag-IBIG card, voter’s ID, postal ID, senior citizen ID, OFW/OWWA ID, seaman’s book, NBI clearance, DSWD/4Ps certification, or PWD ID).',
      'A comprehensive business plan (template linked in the full LGU guide below).',
      'Micro-entrepreneurs additionally: barangay permit, city/mayor’s business permit, DTI business name registration or BMBE certificate, BIR certificate of registration (see full list below).',
    ],
    tips: [
      'Prepare the business plan early — it is a core requirement, not an attachment after approval.',
      'Category determines the extra documents: check your category list in the full LGU guide below before applying.',
    ],
  },
};
