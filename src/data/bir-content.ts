/**
 * Static guide content for the BIR hub: official eServices and the most-used
 * BIR forms. Form PDFs and all transactions live on official BIR pages —
 * this portal never collects TINs, credentials, or payments.
 */
export interface BirEService {
  name: string;
  short: string;
  url: string;
  what: string;
  steps: string[];
}

export const BIR_ESERVICES: BirEService[] = [
  {
    name: 'ORUS — Online Registration and Update System',
    short: 'ORUS',
    url: 'https://orus.bir.gov.ph/home',
    what: 'End-to-end online registration of new taxpayers/businesses and updates to registration information (address/RDO changes, tax type, branch registration, ATP application).',
    steps: [
      'Create an ORUS account before you start the business (registration is due on/before commencement).',
      'Pick the RDO that covers your residence or head-office address — use the RDO finder above.',
      'Upload the documentary requirements; the RDO Client Support Section evaluates online.',
      'Pay the loose documentary stamp tax online to view your TIN, then download the Certificate of Registration (Form 2303) and Authority to Print, if applicable.',
    ],
  },
  {
    name: 'eBIRForms — Electronic BIR Forms',
    short: 'eBIRForms',
    url: 'https://www.bir.gov.ph/ebirforms',
    what: 'Free official package for preparing and filing most tax returns (1701/1701A, 2551Q, 1601-C, ONETT forms, etc.).',
    steps: [
      'Download the latest offline eBIRForms package from the BIR website (never from random mirrors).',
      'Fill in the return, run the built-in validation, and save the DAT/file output.',
      'File through the channel your return requires (eFPS if enrolled; otherwise eBIRForms submission/AAB as instructed for that form).',
      'Keep the confirmation/e-mail copy with your payment proof.',
    ],
  },
  {
    name: 'eFPS — Electronic Filing and Payment System',
    short: 'eFPS',
    url: 'https://efps.bir.gov.ph/',
    what: 'File returns and pay online through an enrolled Authorized Agent Bank. Required for mandated eFPS taxpayers (e.g., large taxpayers and other covered filers).',
    steps: [
      'Enroll with an eFPS-AAB (bank) and activate your eFPS user account.',
      'Prepare the return in eBIRForms or the eFPS web forms, then submit/post it in eFPS.',
      'Pay through your enrolled AAB in eFPS on or before the deadline (eFPS filers get staggered deadlines for some monthly returns — see BIR Tax Reminder).',
      'Download/print the eFPS transaction confirmation and payment copy.',
    ],
  },
  {
    name: 'ePay — electronic payment channels',
    short: 'ePay',
    url: 'https://www.bir.gov.ph/ePay',
    what: 'Gateway links to Authorized Agent Bank / payment-provider channels (online banking, cards, e-wallets) for paying tax dues with a BIR payment form or eBIRForms output.',
    steps: [
      'Prepare the return/payment form first (e.g., Form 0605 or the eBIRForms-generated form).',
      'Open ePay on bir.gov.ph and choose a channel you already use (bank/wallet).',
      'Encode the form details exactly (TIN, RDO code, tax type, period) and pay.',
      'Save the provider acknowledgment with the official receipt/reference number.',
    ],
  },
  {
    name: 'eONETT — One-Time Transactions (property, shares, estate)',
    short: 'eONETT',
    url: 'https://eonett.bir.gov.ph/',
    what: 'Online One-Time Transaction processing: sale/transfer of real property or unlisted shares, donations, and estate transfers — computation sheet (OCS), filing, payment, and eCAR tracking. Forms include 1706/1707/1707-A (CGT), 1606 (creditable withholding on ordinary-asset sale), 1800 (donor’s tax), 1801 (estate tax), 2000-OT (DST).',
    steps: [
      'Create an eONETT account and file the transaction with the required documents (deed, titles/Tax Declaration, IDs, TINs).',
      'BIR issues the ONETT Computation Sheet (OCS); check the taxes due (CGT/VAT + DST + creditable withholding, as applicable).',
      'Download the generated BIR forms and pay via AAB/ePay channels.',
      'The jurisdictional RDO (property location for real property; seller/donor residence or registration RDO for shares/donations) processes and issues the eCAR — see your RDO above.',
    ],
  },
  {
    name: 'eAFS — Electronic Audited Financial Statements',
    short: 'eAFS',
    url: 'https://www.bir.gov.ph/',
    what: 'Web submission of filed income tax returns, audited financial statements, and required attachments in PDF (for taxpayers required to submit AFS).',
    steps: [
      'Prepare the signed, scanned PDF attachments (use letters/numbers only for the eAFS username).',
      'Submit through eAFS and keep the system-generated acknowledgment.',
      'Submit the same attachments to the SEC/registry as separately required.',
    ],
  },
  {
    name: 'Taxpayer Portal (Large Taxpayers)',
    short: 'Taxpayer Portal',
    url: 'https://taxpayerportal.bir.gov.ph/',
    what: 'Single-view taxpayer profile for Large Taxpayers under the EOPT Act/LTS: registration details, filed-return status, payment tracking, and system reminders.',
    steps: [
      'Available only to taxpayers classified as Large Taxpayers — check your RDO/LTO classification first.',
      'Log in with the issued credentials; do not share them or enter them on any other site.',
    ],
  },
];

export interface BirFormInfo {
  form: string;
  title: string;
  who: string;
  when: string;
}

export const BIR_COMMON_FORMS: BirFormInfo[] = [
  { form: '1901', title: 'Application for Registration (individual / single proprietor)', who: 'New self-employed, professionals, sole proprietors', when: 'Before/on commencement of business; via ORUS or the jurisdictional RDO' },
  { form: '1902', title: 'Application for Registration (employed individual)', who: 'Employees needing a TIN', when: 'Through the employer or ORUS/RDO before first salary' },
  { form: '1903', title: 'Application for Registration (corporation/partnership)', who: 'New juridical entities', when: 'Before commencement; via ORUS or head-office RDO' },
  { form: '1905', title: 'Application for Registration Information Update', who: 'Any registered taxpayer', when: 'When address, RDO, tax type, or rate option changes (e.g., electing the 8% option)' },
  { form: '1700', title: 'Annual Income Tax Return — purely compensation income', who: 'Employees not qualified for substituted filing', when: 'On/before 15 April (calendar-year)' },
  { form: '1701', title: 'Annual Income Tax Return — mixed income / itemized', who: 'Self-employed with salary, or itemized deductions', when: 'On/before 15 April' },
  { form: '1701A', title: 'Annual Income Tax Return — purely self-employed (8% or graduated+OSD)', who: 'Freelancers, professionals, sole proprietors (no salary)', when: 'On/before 15 April' },
  { form: '1701Q', title: 'Quarterly Income Tax Return (individual)', who: 'Self-employed & professionals', when: '15 May, 15 Aug, 15 Nov' },
  { form: '1702 / 1702Q', title: 'Corporate annual / quarterly income tax returns', who: 'Corporations & partnerships', when: 'Annual 15 Apr; quarterly 30 May, 29 Aug, 29 Nov' },
  { form: '2550Q', title: 'Quarterly VAT Return', who: 'VAT-registered taxpayers', when: '25th day after the quarter' },
  { form: '2551Q', title: 'Quarterly Percentage Tax Return', who: 'Non-VAT (unless on the 8% income-tax option)', when: '25th day after the quarter' },
  { form: '1601-C', title: 'Monthly Remittance of Income Taxes Withheld on Compensation', who: 'Employers / withholding agents', when: '10th of the following month (non-eFPS)' },
  { form: '0619-E / 0619-F', title: 'Monthly expanded / final withholding remittance (first 2 months of quarter)', who: 'Withholding agents', when: '10th of the following month' },
  { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (3rd month)', who: 'Withholding agents', when: 'Last day of the month after the quarter' },
  { form: '1604-C / 1604-E / 1604-F', title: 'Annual information returns with alphalists', who: 'Employers & withholding agents', when: '1604-C/F 31 Jan; 1604-E 1 Mar' },
  { form: '2316', title: 'Certificate of Compensation Payment / Tax Withheld', who: 'Employers issue to employees', when: 'Give copies by 31 Jan; submit duplicates (substituted filing) by 28 Feb' },
  { form: '2307', title: 'Certificate of Creditable Tax Withheld at Source', who: 'Withholding agents issue to payees', when: 'By 20 January for the preceding year' },
  { form: '0605', title: 'Payment Form (all other taxes/charges)', who: 'Any taxpayer paying without a specific return', when: 'On/before the underlying tax due date' },
  { form: '1606', title: 'Withholding Tax Remittance Return (onerous transfer, ordinary asset)', who: 'Buyer/withholding agent on real-property sales', when: 'With the ONETT/eCAR transaction' },
  { form: '1706', title: 'Capital Gains Tax Return (real property/shares)', who: 'Seller/transferor (individual)', when: 'Within 30 days from sale/transfer' },
  { form: '1707 / 1707-A', title: 'Capital Gains Tax Return (stocks — short/long-term)', who: 'Seller of shares', when: 'On/before last day of 5th month after quarter/short-term sale rules' },
  { form: '1800', title: 'Donor’s Tax Return', who: 'Donor', when: 'Within 30 days from donation' },
  { form: '1801', title: 'Estate Tax Return', who: 'Executor/administrator/heirs', when: 'Within 1 year from death (extensions per rules)' },
  { form: '2000 / 2000-OT', title: 'Documentary Stamp Tax declaration/return (monthly / one-time)', who: 'Parties liable for DST / ONETT', when: '5th of following month (monthly); with the transaction (one-time)' },
];

export const BIR_OFFICIAL_LINKS = {
  home: 'https://www.bir.gov.ph/',
  forms: 'https://www.bir.gov.ph/bir-forms',
  taxReminder: 'https://www.bir.gov.ph/Tax-Reminder',
  zonal: 'https://www.bir.gov.ph/zonal-values',
  wtCalculator: 'https://web-services.bir.gov.ph/tax_calculator/wt_calculator.html',
  citizenCharter: 'https://bir-cdn.bir.gov.ph/BIR/pdf/citizens-charter-rr-rdo-2024-v3.pdf',
  rao2019: 'https://bir-cdn.bir.gov.ph/local/pdf/RAO_NO.%204-2019.pdf',
  rr8Digest: 'https://bir-cdn.bir.gov.ph/local/pdf/Digest%20RR%208-2018_copy.pdf',
  rr11AnnexE: 'https://bir-cdn.bir.gov.ph/local/pdf/Annex%20E%20RR%2011-2018.pdf',
  rmc110Digest: 'https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%20110-2025%20Digest.pdf',
  collections: 'https://data.bettergov.ph/datasets/20',
  collectionsPsgc: 'https://data.bettergov.ph/datasets/8',
  zonalDataset: 'https://data.bettergov.ph/datasets/17',
};
