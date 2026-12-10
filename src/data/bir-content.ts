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
    what: 'Online registration ng bagong taxpayers/negosyo at update ng registration info (paglipat ng address/RDO, tax type, branch registration, ATP application) — lahat online.',
    steps: [
      'Gumawa ng ORUS account bago magsimula ang negosyo (dapat nakarehistro na bago o sa araw ng pagsisimula).',
      'Piliin ang RDO na sumasakop sa address mo o head office — gamitin ang RDO finder sa itaas.',
      'I-upload ang documentary requirements; ang Client Support Section ng RDO ang mag-evaluate online.',
      'Bayaran online ang loose documentary stamp tax para makita ang TIN mo, tapos i-download ang Certificate of Registration (Form 2303) at Authority to Print, kung applicable.',
    ],
  },
  {
    name: 'eBIRForms — Electronic BIR Forms',
    short: 'eBIRForms',
    url: 'https://www.bir.gov.ph/ebirforms',
    what: 'Libreng opisyal na package para maghanda at mag-file ng karamihan ng tax returns (1701/1701A, 2551Q, 1601-C, ONETT forms, atbp.).',
    steps: [
      'I-download ang pinakabagong offline eBIRForms package mula sa BIR website (huwag kumuha sa kung saan-saan).',
      'Punan ang return, patakbuhin ang built-in validation, at i-save ang DAT/file output.',
      'I-file sa channel na kailangan ng return mo (eFPS kung enrolled; kung hindi, eBIRForms submission/AAB ayon sa itinuro para sa form na iyon).',
      'Itago ang confirmation/e-mail copy kasama ang payment proof mo.',
    ],
  },
  {
    name: 'eFPS — Electronic Filing and Payment System',
    short: 'eFPS',
    url: 'https://efps.bir.gov.ph/',
    what: 'Mag-file ng returns at magbayad online sa pamamagitan ng naka-enroll na Authorized Agent Bank. Required ito para sa mandated eFPS taxpayers (hal. large taxpayers at iba pang covered filers).',
    steps: [
      'Mag-enroll sa eFPS-AAB (bank) at i-activate ang eFPS user account mo.',
      'Ihanda ang return sa eBIRForms o sa eFPS web forms, tapos i-submit/i-post sa eFPS.',
      'Magbayad sa pamamagitan ng naka-enroll na AAB mo sa eFPS bago o sa deadline (ang eFPS filers ay may staggered deadlines sa ilang monthly returns — tingnan ang BIR Tax Reminder).',
      'I-download/i-print ang eFPS transaction confirmation at payment copy.',
    ],
  },
  {
    name: 'ePay — electronic payment channels',
    short: 'ePay',
    url: 'https://www.bir.gov.ph/ePay',
    what: 'Gateway links sa Authorized Agent Bank / payment-provider channels (online banking, cards, e-wallets) para magbayad ng buwis gamit ang BIR payment form o eBIRForms output.',
    steps: [
      'Ihanda muna ang return/payment form (hal. Form 0605 o ang form na gawa ng eBIRForms).',
      'Buksan ang ePay sa bir.gov.ph at pumili ng channel na ginagamit mo na (bank/wallet).',
      'I-encode nang eksakto ang detalye ng form (TIN, RDO code, tax type, period) at magbayad.',
      'I-save ang acknowledgment ng provider kasama ang opisyal na resibo/reference number.',
    ],
  },
  {
    name: 'eONETT — One-Time Transactions (property, shares, estate)',
    short: 'eONETT',
    url: 'https://eonett.bir.gov.ph/',
    what: 'Online processing ng One-Time Transactions: benta/transfer ng real property o unlisted shares, donations, at estate transfers — computation sheet (OCS), filing, bayad, at eCAR tracking. Kasamang forms: 1706/1707/1707-A (CGT), 1606 (creditable withholding sa benta ng ordinary asset), 1800 (donor’s tax), 1801 (estate tax), 2000-OT (DST).',
    steps: [
      'Gumawa ng eONETT account at i-file ang transaction kasama ang required documents (deed, titles/Tax Declaration, IDs, TINs).',
      'Maglalabas ang BIR ng ONETT Computation Sheet (OCS); i-check ang taxes due (CGT/VAT + DST + creditable withholding, kung applicable).',
      'I-download ang nagawang BIR forms at magbayad sa AAB/ePay channels.',
      'Ang may sakop na RDO (lokasyon ng property para sa real property; tinitirhan ng seller/donor o registration RDO para sa shares/donations) ang magpo-process at maglalabas ng eCAR — tingnan ang RDO mo sa itaas.',
    ],
  },
  {
    name: 'eAFS — Electronic Audited Financial Statements',
    short: 'eAFS',
    url: 'https://www.bir.gov.ph/',
    what: 'Online submission ng na-file na income tax returns, audited financial statements, at required attachments bilang PDF (para sa taxpayers na required mag-submit ng AFS).',
    steps: [
      'Ihanda ang signed, scanned PDF attachments (letters/numbers lang ang gamitin sa eAFS username).',
      'I-submit sa eAFS at itago ang acknowledgment na gawa ng system.',
      'I-submit din ang parehong attachments sa SEC/registry kung hiwalay itong required.',
    ],
  },
  {
    name: 'Taxpayer Portal (Large Taxpayers)',
    short: 'Taxpayer Portal',
    url: 'https://taxpayerportal.bir.gov.ph/',
    what: 'Isang tingin sa taxpayer profile para sa Large Taxpayers sa ilalim ng EOPT Act/LTS: registration details, status ng na-file na returns, payment tracking, at system reminders.',
    steps: [
      'Available lang ito sa taxpayers na classified bilang Large Taxpayers — i-check muna ang classification mo sa RDO/LTO.',
      'Mag-login gamit ang ibinigay na credentials; huwag itong ibahagi o ilagay sa ibang site.',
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
  { form: '1901', title: 'Application for Registration (individual / single proprietor)', who: 'Bagong self-employed, professionals, sole proprietors', when: 'Bago/sa pagsisimula ng negosyo; via ORUS o sa may sakop na RDO' },
  { form: '1902', title: 'Application for Registration (employed individual)', who: 'Mga empleyadong kailangan ng TIN', when: 'Sa pamamagitan ng employer o ORUS/RDO bago ang unang sahod' },
  { form: '1903', title: 'Application for Registration (corporation/partnership)', who: 'Bagong juridical entities (corporation/partnership)', when: 'Bago magsimula; via ORUS o sa head-office RDO' },
  { form: '1905', title: 'Application for Registration Information Update', who: 'Sinumang registered taxpayer', when: 'Kapag nagbago ang address, RDO, tax type, o rate option (hal. pagpili ng 8% option)' },
  { form: '1700', title: 'Annual Income Tax Return — purely compensation income', who: 'Mga empleyadong hindi pasok sa substituted filing', when: 'Bago/o sa 15 April (calendar-year)' },
  { form: '1701', title: 'Annual Income Tax Return — mixed income / itemized', who: 'Self-employed na may sahod, o itemized deductions', when: 'Bago/o sa 15 April' },
  { form: '1701A', title: 'Annual Income Tax Return — purely self-employed (8% or graduated+OSD)', who: 'Freelancers, professionals, sole proprietors (walang sahod)', when: 'Bago/o sa 15 April' },
  { form: '1701Q', title: 'Quarterly Income Tax Return (individual)', who: 'Self-employed at professionals', when: '15 May, 15 Aug, 15 Nov' },
  { form: '1702 / 1702Q', title: 'Corporate annual / quarterly income tax returns', who: 'Corporations at partnerships', when: 'Annual 15 Apr; quarterly 30 May, 29 Aug, 29 Nov' },
  { form: '2550Q', title: 'Quarterly VAT Return', who: 'Mga VAT-registered taxpayers', when: 'Ika-25 araw pagkatapos ng quarter' },
  { form: '2551Q', title: 'Quarterly Percentage Tax Return', who: 'Non-VAT (maliban kung nasa 8% income-tax option)', when: 'Ika-25 araw pagkatapos ng quarter' },
  { form: '1601-C', title: 'Monthly Remittance of Income Taxes Withheld on Compensation', who: 'Employers / withholding agents', when: 'Ika-10 ng susunod na buwan (non-eFPS)' },
  { form: '0619-E / 0619-F', title: 'Monthly expanded / final withholding remittance (first 2 months of quarter)', who: 'Withholding agents', when: 'Ika-10 ng susunod na buwan' },
  { form: '1601-EQ / 1601-FQ', title: 'Quarterly expanded / final withholding remittance (3rd month)', who: 'Withholding agents', when: 'Huling araw ng buwan pagkatapos ng quarter' },
  { form: '1604-C / 1604-E / 1604-F', title: 'Annual information returns with alphalists', who: 'Employers at withholding agents', when: '1604-C/F 31 Jan; 1604-E 1 Mar' },
  { form: '2316', title: 'Certificate of Compensation Payment / Tax Withheld', who: 'Ibinibigay ng employers sa employees', when: 'Ibigay ang copies bago/o sa 31 Jan; i-submit ang duplicates (substituted filing) bago/o sa 28 Feb' },
  { form: '2307', title: 'Certificate of Creditable Tax Withheld at Source', who: 'Ibinibigay ng withholding agents sa payees', when: 'Bago/o sa 20 January para sa nakaraang taon' },
  { form: '0605', title: 'Payment Form (all other taxes/charges)', who: 'Sinumang taxpayer na nagbabayad nang walang specific return', when: 'Bago/o sa due date ng buwis na babayaran' },
  { form: '1606', title: 'Withholding Tax Remittance Return (onerous transfer, ordinary asset)', who: 'Buyer/withholding agent sa benta ng real property', when: 'Kasabay ng ONETT/eCAR transaction' },
  { form: '1706', title: 'Capital Gains Tax Return (real property/shares)', who: 'Seller/transferor (individual)', when: 'Sa loob ng 30 araw mula sa benta/transfer' },
  { form: '1707 / 1707-A', title: 'Capital Gains Tax Return (stocks — short/long-term)', who: 'Seller ng shares', when: 'Bago/o sa huling araw ng ika-5 buwan pagkatapos ng quarter / short-term sale rules' },
  { form: '1800', title: 'Donor’s Tax Return', who: 'Donor', when: 'Sa loob ng 30 araw mula sa donation' },
  { form: '1801', title: 'Estate Tax Return', who: 'Executor/administrator/heirs', when: 'Sa loob ng 1 taon mula sa pagkamatay (extensions per rules)' },
  { form: '2000 / 2000-OT', title: 'Documentary Stamp Tax declaration/return (monthly / one-time)', who: 'Mga liable sa DST / ONETT', when: 'Ika-5 ng susunod na buwan (monthly); kasabay ng transaction (one-time)' },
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
