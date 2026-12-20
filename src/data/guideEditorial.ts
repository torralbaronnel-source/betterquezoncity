/**
 * Editorial layer for service guides: this portal's own plain-language
 * rendering of each process (what it is, what to prepare, the steps, fees,
 * where, tips), written from the LGU guide text and linked official pages.
 * The full LGU text remains available in a collapsed source section on each
 * guide page. Facts only — nothing here adds requirements the source guide
 * does not state. Keep entries complete: a short guide reads as no guide.
 *
 * Steps are numbered in order on the page. An item marked
 * `{ withPrevious: true }` belongs to the previous step's group — grouped
 * items can be done together / in any order within that step. Only mark
 * grouping where the source process itself allows it (e.g. several fields
 * or uploads on one form); never guess parallelism.
 *
 * Use `channels` instead of `steps` when the process offers alternative
 * application routes (e.g. on-site vs online): each channel gets its own
 * heading and its own numbered list, so the routes are never read as one
 * sequence that must all be done. `links` lists the direct official pages
 * (application portal, source guide) rendered with the guide.
 */
export type GuideStep = string | { text: string; withPrevious?: boolean };

/** One of several alternative application routes (e.g. on-site vs online). */
export interface GuideChannel {
  title: string;
  note?: string;
  steps: GuideStep[];
}

/** A direct official link shown with the guide (application portal, source page). */
export interface GuideLink {
  label: string;
  url: string;
}

export interface GuideEditorial {
  what: string;
  bring?: string[];
  steps?: GuideStep[];
  channels?: GuideChannel[];
  links?: GuideLink[];
  tips?: string[];
  feesNote?: string;
  whereNote?: string;
}

export const GUIDE_EDITORIAL: Record<string, GuideEditorial> = {
  'how-to-apply-for-a-qcitizen-id': {
    what: 'The QCitizen ID is the city-issued ID used to access QC online services and partner-establishment promos and discounts. Application is online through QC E-Services, or on-site at City Hall.',
    bring: [
      'Option 1 — one standalone ID carrying complete details (full name, birthdate, sex, photo, signature/thumbprint, and a valid QC address): UMID or ePhilID (front and back), driver’s license, digital driver’s license with QR code, postal ID, voter’s ID, voter’s certificate with seal, barangay certificate of residency, or GSIS e-Card.',
      'If a standalone ID is missing any required detail or QC address, add a proof of residency.',
      'Option 2 — two proofs of identity: Philippine passport, PRC ID, PWD ID (front/back), senior citizen ID (front/back), PSA birth certificate (original), civil registry certificate of live birth, IBP ID, current school ID with applicant’s name (front/back), national government employment ID (front/back), SSS ID, OWWA ID, NBI clearance, National Police Clearance, or PhilHealth ID.',
      'Option 2 — one proof of residency: utility bills for the last 6 months under the applicant’s name — electricity, water, internet, cellphone, telephone, or a bank statement.',
    ],
    steps: [
      'Register or log in to QC E-Services.',
      'Open “QC ID eApplication”.',
      { text: 'Complete the form following the on-screen instructions.', withPrevious: true },
      { text: 'Upload the required documents (uploads can be done in any order).', withPrevious: true },
      'Wait for the notification: approval, or the reason for rejection.',
      'If rejected, correct the data/document and reapply.',
      'On-site alternative (instead of the online steps): process at the ground floor of Civic Center Building A, QC Hall compound.',
    ],
    tips: [
      'Strictly one QC E-Services account per email address. For family members, use a different email address and a different account.',
      'Give correct, active contact numbers — notifications are sent to them.',
      'Check standalone IDs for complete details before applying; incomplete IDs need an added proof of residency.',
    ],
    whereNote:
      'Office of the City Administrator – QCID Team: qcidteam@quezoncity.gov.ph, (02) 8988-4242 local 8210. On-site: ground floor, Civic Center Building A, QC Hall compound.',
  },
  'how-do-i-get-medical-assistance-non-covid': {
    what: 'Medical assistance for QC residents who own a QCitizen ID: help with medicines and medical supplies, or medical laboratory/hospital bills through partner facilities. There are two channels — on-site at a District Action Center, or online through QC E-Services (SSDD). Choose one; you do not need to do both, and either channel ends in an assessment.',
    bring: [
      'Medicines and medical supplies: original or certified true copy of the medical certificate (outpatient) or clinical abstract (confined patient), with the attending doctor’s complete name, signature, and license number (issued within the last 3 months).',
      'Medicines and medical supplies: the patient’s latest original prescription, with the same doctor details.',
      'Medical laboratories: the same medical certificate/clinical abstract, plus the latest laboratory request with price quotation and doctor details.',
      'Both kinds of assistance: original or certified barangay certificate of indigency (3–6 months validity).',
      'Both kinds of assistance: one photocopy of any valid government ID of the patient, representative, or claimant (QCitizen ID preferred).',
      'Authorized representative: the representative’s QCID or valid ID, plus an authorization letter stating the relationship with the patient.',
    ],
    channels: [
      {
        title: 'On-site at a District Action Center',
        note: 'Walk-in; the application is assessed on the same visit.',
        steps: [
          'Go to the Information Desk at the nearest District Action Center.',
          'Present the requirements documents.',
          'Undergo the intake interview; the application is assessed on-site.',
        ],
      },
      {
        title: 'Online through QC E-Services',
        note: 'Use the patient’s or representative’s registered email; keep the appointment confirmation for the visit.',
        steps: [
          'Log in to (or create an account on) QC E-Services.',
          'Open SSDD → “Financial Assistance – Medical Assistance Program” → “Apply for a Service” → choose “Medical Assistance Program”.',
          'Set an appointment schedule and submit.',
          'Wait for confirmation of the assessment/interview appointment.',
          'On the appointment day, bring a screenshot/copy of the appointment together with the complete requirements.',
        ],
      },
    ],
    links: [
      { label: 'QC E-Services (official online application)', url: 'https://qceservices.quezoncity.gov.ph/' },
      { label: 'Official QC guide: Medical Assistance (Non-COVID)', url: 'https://quezoncity.gov.ph/qcitizen-guides/how-do-i-get-medical-assistance-non-covid/' },
    ],
    tips: [
      'Assistance may be released as a Mercury Drug gift certificate or as medical bill assistance at healthcare facilities with existing agreements: Quezon City General Hospital, Lung Center of the Philippines, National Children’s Hospital, National Kidney and Transplant Institute, Philippine Heart Center, East Avenue Medical Center, Philippine Children’s Medical Center, Quirino Memorial Medical Center, and St. Luke’s Medical Center.',
    ],
    whereNote:
      'Social Services Development Department (SSDD): ssdd@quezoncity.gov.ph, (02) 8988-4242 local 8863. On-site: District Action Center Information Desks.',
  },
  'payment-centers': {
    what: 'Satellite payment centers of the City Treasurer’s Office across QC districts, set up to decongest City Hall during tax payment season. Accepted payments: business tax (gross sales ₱500,000 and below), real property tax, community tax certificate, and miscellaneous fees.',
    bring: [
      'The assessment/payment reference for the due being settled (business tax, real property tax, community tax certificate, or miscellaneous fee).',
    ],
    steps: [
      { text: 'Choose the nearest satellite center from the directory below.', withPrevious: false },
      { text: 'Prepare the payment reference/assessment details for the due being settled.', withPrevious: true },
      'Go to the center during operating hours and pay at the counter.',
      'Keep the official receipt issued for the payment.',
    ],
    tips: [
      'Business tax satellite acceptance is limited to gross sales of ₱500,000 and below; larger accounts settle at City Hall/other channels in the full guide below.',
      'Branch offices run Monday–Friday, 8:00 AM–5:00 PM; CTO satellite centers in malls run Monday–Friday, 9:00 AM–6:00 PM.',
    ],
    whereNote:
      'District 1 branch offices: La Loma (Mayon St., near Police Station) — 8296-7434; San Antonio (District 1 Action Center, Sto. Niño St., SFDM) — 8538-1470 loc. 108. District 2: Batasan (District 2 Action Center, Brgy. Batasan Hills) — 8988-4242 loc. 8320. District 3: Marilag (25 Calderon St., Project 4) — 7278-7563. District 4: Galas (Unang Hakbang St., Brgy. San Isidro) — 7005-0881; Paligsahan (65 Scout Reyes St., Diliman) — 8988-4242 loc. 8320. District 5: Novaliches (Jordan Plains Subd., NDC) — 8988-4242 loc. 8320; Talipapa (Brgy. Hall, Quirino Hi-way) — 8937-2389 / 7118-7725. CTO satellite centers (9AM–6PM): SM North (GSE, Lower Ground Floor SM Annex, Bago Bantay, D1), Fisher Mall (Roof Deck, Quezon Ave., D1), Ali Mall Cubao (3F Government Center, D3), Eastwood City (2F Cyber and Fashion Mall, D3), Robinsons Galleria (QC Business Centre, Basement 2 EDSA Node, D3), Robinsons Magnolia (Lower Ground Floor, D4), Robinsons Novaliches (3F Lingkod Pinoy Center, Kaligayahan, D5), Fairview Terraces (2F, Quirino Hi-way cor. Maligaya Dr., Pasong Putik, D5). City Treasurer’s Office: cto@quezoncity.gov.ph, (02) 8988-4242 locals 8157/8320/8176/8263/8265/8299/8145/8156.',
  },
  'how-to-file-a-complaint-in-qc-ireport': {
    what: 'QC iReport is the reporting platform for non-emergency city concerns — potholes, illegal parking, uncollected garbage, and similar. The action taken on a concern can be monitored in real time. Emergencies still go to QC Helpline 122 (dial 1 for emergencies, 2 for public assistance).',
    steps: [
      'Verified account: log in to the QC eServices account or QCitizen app and choose “File a Report” from Quick Access Services (disable the pop-up blocker first), open the QC iReport link, and click “Submit Report”.',
      'On the report form, pin the incident location on the map.',
      { text: 'Select the incident type and describe the incident.', withPrevious: true },
      { text: 'Upload supporting photos (maximum of five).', withPrevious: true },
      'Submit the report. Track progress under “My Reports”.',
      'Guest alternative (instead of the verified-account login): log in as guest on QC iReport, choose “File a Report”, provide an email address, enter the verification code from the inbox, and click “Start reporting incidents” — then fill the same report form (details, type/description, photos) and submit.',
      'To check a guest report’s status later, provide the same email address and enter the one-time password (OTP).',
    ],
    tips: [
      'Pin the location precisely and attach clear photos — these decide how fast the concern is routed.',
      'Maximum of five photos per report; keep the email used for guest reports, since status checking needs the same email + OTP.',
    ],
    whereNote: 'Issuing office: Quezon City Citizen Services Department — helpdesk@quezoncity.gov.ph.',
  },
  'qc-scholars-guide': {
    what: 'The Quezon City Scholarship Program provides tuition fee grants and stipends to deserving or underprivileged students in four categories: Senior High School, Tertiary, Postgraduate, and Continuing Education/Vocational. Scholarships renew every school year (SHS) or term/semester (tertiary/postgraduate) provided the Scholarship Guidelines conditions are met. Legal basis: Ordinance No. SP-3283, S-2024 (amending SP-3121, S-2022).',
    bring: [
      'General eligibility (all categories): QC resident; not a scholar of another LGU; enrolled/registered/accepted at — or certified as a scholar by — an educational institution recognized by the city; plus the category qualifications below.',
      'General documents (new applicants): copy of grades/transcript/Form 137/Form 138 for the last school year/term; proof of enrollment/registration/acceptance for the current school year/term, or certification of scholarship from a city-recognized institution.',
      'SHS Academic: proof of academic honors or top-10 GWA (GWA ≥89%). Specialized Track: enrolled at a specialized public SHS (≥89%). Athletic & Arts: proof of major sports/arts award or membership in a city-recognized program (≥85%). Youth Leaders: proof of leadership award or current SK/SSG/QC-registered youth organization office (≥85%).',
      'Tertiary QC Excel: freshman/first-year in a QC priority course; passes interviews and aptitude/psychological tests; proof of leadership/volunteer/socio-civic work; GWA ≥1.75; at least two endorsement letters.',
      'Tertiary Academic: senior high honors/top-10 GWA (≥1.75). Athletic & Arts: major award or recognized program membership (≥2.5). Youth Leaders: leadership award or SK/SSG/youth-org office (≥2.5). Economic: low-middle-income to poverty-threshold household, or belongs to listed vulnerable groups (displaced/relocated families, PWDs, kasambahays, ALS graduates, solo parents, children of persons finally convicted in criminal cases, tricycle driver/operator families, other marginalized sectors) with GWA ≥3.0 (PASS); proof via indigency certificate (barangay/SSDD), SSS kasambahay registration, DepEd ALS equivalency, solo parent ID/SSDD certificate, court certification, or OFW income proof; proof of income/ITR/affidavit of non-filing/tax exemption may also be required.',
      'Manuel L. Quezon Filipino Language & Literature: incoming freshman in a Filipino language/literature course; passes QCYDO interview/aptitude tests (waivable with proof of literary proficiency: prior works/publications/awards + portfolio of original Filipino works); GWA ≥1.75.',
      'Postgraduate: employed in QC Government or allied offices/units for at least 1 year (proof of employment with salary grade and position), recommendation from unit head, duty/responsibility proof; GWA ≥2.5.',
      'Vocational/continuing: enrolled in short courses or licensure/board/bar review courses at a city-recognized training institution; course curriculum, certification of enrollment, bounded QCID, and a 2-minute application video.',
      'Creative Writing & Literary Grant: Filipino language/literature/creative-writing student, educator, or practitioner; portfolio of Filipino works, writing/publication plan, publisher certification or proof of acceptance/publication (with NBDB/KWF recognition where applicable, plus title/date/publisher/ISBN details if available).',
    ],
    steps: [
      'Secure a QCitizen ID through QC eServices (prerequisite for the online application).',
      'Log in to QC eServices with the email registered for the QCitizen ID.',
      'Fill out the online application form.',
      { text: 'Upload scanned copies of the general documentary requirements (grades/Form 137/138 and proof of enrollment/certification).', withPrevious: true },
      'Undergo an interview with the QC Youth Development Office (QCYDO); other identity-validation modes may also be used.',
      'Await notification to upload additional category documents; then await the approval notification.',
      'Download the Certificate of Scholarship through QC eServices.',
      'Follow QCYDO’s notice to sign/claim the Sworn Attestation and Undertaking and the Scholarship Contract at the QC Youth Development Office.',
      'Upload the school’s Statement of Account (SOA); await notification on release of scholarship grants.',
      'Renewal (existing scholars): log in to QC eServices, fill out the renewal form, and upload grades/Form 137/138 plus proof of enrollment (with appeal form if qualifications were not met, or leave-of-absence/non-renewal notice if not continuing).',
      'Await renewal approval, download the Certificate of Scholarship, upload the SOA, and await the release notification.',
    ],
    feesNote:
      'Per school year (tuition grant + stipend): SHS (all sub-categories) — ₱20,000 + ₱10,000. Tertiary — QC Excel ₱110,000 + ₱50,000; Academic ₱80,000 + ₱25,000; Athletic & Arts ₱55,000 + ₱25,000; Youth Leaders ₱55,000 + ₱25,000; Economic ₱10,000 + ₱10,000. Postgraduate — ₱55,000 + ₱50,000 (₱20,000 stipend auto-released; remaining ₱30,000 only on Thesis/Dissertation Grant application). Vocational/continuing — ₱10,000 stipend. Creative Writing/Literary Grant — ₱10,000 fixed (+₱30,000 additional if pursuing publication assistance).',
    tips: [
      'Renewal is conditional: maintain the Scholarship Guidelines standing/grade requirements for your category, or file the appeal form (renewal) / leave-of-absence notice (non-renewal) in QC eServices.',
      'Postgraduate scholars automatically receive ₱20,000; the other ₱30,000 requires a separate Thesis/Dissertation Grant application.',
      'Screening is overseen by the Scholarship Screening Committee (headed by the City Mayor; QCYDO prepares the roster) under Ordinance SP-3283, S-2024.',
    ],
    whereNote: 'Quezon City Youth Development Office (QCYDO) — applications and contract signing via QC eServices; see the full LGU guide below for category document tables.',
  },
  'how-to-avail-of-the-pangkabuhayang-qc-program': {
    what: 'Pangkabuhayang QC (PBQC) is a livelihood training and capital assistance program for QCitizens planning to start a business. Applications go through QC E-Services; screening takes two weeks to one month, followed by interview/validation and training/payout scheduling for approved applicants.',
    bring: [
      'Qualifications: QC resident, 18 years old and above; not a previous PBQC beneficiary and not from a beneficiary’s household; physically able to work; the applicant must personally start the business; not an employee of the national government, local government, or barangay.',
      'Must belong to a listed category: micro-entrepreneur/vendor, unemployed, solo parent, person with disability (PWD), returning OFW or member of an OFW household, or completer of a livelihood/entrepreneurship training program of at least 16 hours endorsed by QC Government, national government, or city-partnered institutions.',
      'General requirements: QCitizen ID, plus another valid government ID — PhilSys/National ID (PSA), passport (DFA), driver’s license (LTO), PRC ID, IBP ID, GSIS UMID/eCard, SSS UMID, Pag-IBIG transaction/loyalty card, voter’s ID (COMELEC), postal ID, senior citizen’s ID (OSCA/LGU), OFW ID (DOLE), OWWA ID, seaman’s book (MARINA), diplomat/consular ID, NBI clearance, DSWD certification/4Ps ID, PWD ID (NCDA/regional counterpart, Mayor’s Office, Barangay Captain, DSWD, or MOA organization), or a primary ID from national government offices/GOCCs.',
      'Comprehensive business plan (template attached to the online application form; do not create your own template).',
      'Category requirements — micro-entrepreneurs: valid barangay permit, city/mayor’s business permit, DTI business name registration certificate, and/or DTI Barangay Micro Business Enterprise (BMBE) certificate, BIR Certificate of Registration (Form 2303), SEC certification of incorporation.',
      'Category requirements — vendors: hawkers permit from the Market Development and Administration Department (MDAD). Solo parents: solo parent ID or SSDD certification. PWDs: PWD ID from the Persons with Disability Affairs Office (PDAO). Returning OFWs/OFW family members: certification/endorsement from PESO or the QC Migrant Resource Center. Training completers: certification/endorsement from the training provider confirming at least 16 hours of livelihood/training completion.',
    ],
    steps: [
      'Prepare the documents for your category and the comprehensive business plan (use the template attached to the application form).',
      { text: 'Gather the QCitizen ID and supporting government ID/documents for your category.', withPrevious: true },
      'Go to QC E-Services, log in, and click “Pangkabuhayang QC”.',
      'Fill up the four-part application form (General Information, Summary of Business Plan, Requirements, Attestation).',
      { text: 'Upload the necessary documents; ensure all details are complete and correct, then click “Submit”.', withPrevious: true },
      'Wait for screening (two weeks to one month); application status is viewable on the QC E-Services website.',
      'If screened in, an email with the interview/validation schedule follows — bring the printed application form and required documents to the interview.',
      'After interview/validation, QC-SBCDPO announces on its official Facebook page when the final application status will be posted on QC E-Services.',
      'Approved applicants receive email/text notification of the training and payout schedule.',
    ],
    tips: [
      'Use the business-plan template attached to the application form — a custom template is not needed.',
      'Beneficiaries are monitored: SBCDPO conducts onsite surprise visits to stores/places of business after payout.',
      'Screening takes two weeks to one month; track status online instead of re-applying.',
    ],
    whereNote:
      'Small Business and Cooperatives Development and Promotions Office (SBCDPO): sbcdpo@quezoncity.gov.ph, (02) 8988-4242 locals 8731/8734/8736.',
  },
};
