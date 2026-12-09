/**
 * Quezon City facts used across the portal. Every entry is sourced from the
 * official Quezon City Government website (quezoncity.gov.ph), the PSA, or
 * the BetterGov.ph Budget API — keep it that way when editing.
 */

export const BUDGET_PORTAL_URL = 'https://quezon-city-budget.lovable.app';
export const OFFICIAL_SITE = 'https://quezoncity.gov.ph';
export const MAINTAINER_URL = 'https://github.com/torralbaronnel-source';
/** Published by the maintainer for confidential portal submissions (not posted publicly). */
export const MAINTAINER_EMAIL = 'torralba.ronnel@gmail.com';

export interface Hotline {
  label: string;
  display: string;
  tel: string;
  note?: string;
}

export const HOTLINES: Hotline[] = [
  { label: 'National Emergency', display: '911', tel: '911' },
  { label: 'QC Helpline (24/7)', display: '122', tel: '122', note: 'Dial 1 emergencies · Dial 2 public assistance' },
  { label: 'City Hall Trunkline', display: '(02) 8988-4242', tel: '+63289884242' },
  { label: 'QCDRRMO', display: '8927-5914', tel: '+63289275914' },
  { label: 'QCDRRMO (alt.)', display: '8928-4396', tel: '+63289284396' },
  { label: 'Emergency Operations Center', display: '0947-885-9929', tel: '+639478859929' },
  { label: 'EMS / Search and Rescue', display: '0947-884-7498', tel: '+639478847498' },
];

export interface ServiceEntry {
  name: string;
  category: string;
  office: string;
  description: string;
  url: string;
  featured?: boolean;
}

export const SERVICE_CATEGORIES = [
  'Certificates & IDs',
  'Business & Livelihood',
  'Tax & Payments',
  'Social Services',
  'Health',
  'Education',
  'Public Safety',
  'Environment',
  'Online Services',
] as const;

export const SERVICES: ServiceEntry[] = [
  {
    name: 'QCitizen ID for Residents',
    category: 'Certificates & IDs',
    office: 'Quezon City Government',
    description: 'Apply for your QCitizen ID as a resident of Quezon City.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-apply-for-a-qcitizen-id/',
    featured: true,
  },
  {
    name: 'QCitizen ID for Minors',
    category: 'Certificates & IDs',
    office: 'Quezon City Government',
    description: 'Apply for a QCitizen ID for minors.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-apply-for-qcitizen-id-for-minors/',
  },
  {
    name: 'PWD QCitizen ID',
    category: 'Certificates & IDs',
    office: 'Quezon City Government',
    description: 'How persons with disabilities can apply for a PWD QCitizen ID.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-apply-for-pwd-qcitizen-id/',
  },
  {
    name: 'Birth, Marriage & Death Certificates',
    category: 'Certificates & IDs',
    office: 'QC E-Services / Helpline 122',
    description: 'Request civil registry documents online, or dial QC Helpline 122 and press 2.',
    url: 'https://qceservices.quezoncity.gov.ph/',
    featured: true,
  },
  {
    name: 'Medical Assistance',
    category: 'Health',
    office: 'Quezon City Health Department',
    description: 'How to request medical assistance from the city government.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-do-i-get-medical-assistance-non-covid/',
    featured: true,
  },
  {
    name: 'Real Property Tax (Amilyar)',
    category: 'Tax & Payments',
    office: 'City Treasurer\u2019s Office',
    description: 'Pay and inquire about real property tax with the City Treasurer\u2019s Office.',
    url: 'https://quezoncity.gov.ph/city-treasurers-office-real-property-tax-amilyar/',
    featured: true,
  },
  {
    name: 'Business Permit (Online)',
    category: 'Business & Livelihood',
    office: 'QC E-Services',
    description: 'Apply for or renew business permits through QC E-Services.',
    url: 'https://qceservices.quezoncity.gov.ph/',
    featured: true,
  },
  {
    name: 'Pangkabuhayang QC',
    category: 'Business & Livelihood',
    office: 'Quezon City Government',
    description: 'Livelihood assistance for QCitizens — how to avail of the program.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-avail-of-the-pangkabuhayang-qc-program/',
  },
  {
    name: 'Nano-Enterprise Registration',
    category: 'Business & Livelihood',
    office: 'Quezon City Government',
    description: 'Register a nano-enterprise (sari-sari store and similar) in QC.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-register-as-a-nano-enterprise-in-qc/',
  },
  {
    name: 'Tindahan ni Ate Joy',
    category: 'Business & Livelihood',
    office: 'Quezon City Government',
    description: 'How to apply for Tindahan ni Ate Joy.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-apply-for-tindahan-ni-ate-joy/',
  },
  {
    name: 'QC Scholarship Program',
    category: 'Education',
    office: 'Quezon City Government',
    description: 'Scholarship programs for QCitizen students.',
    url: 'https://quezoncity.gov.ph/program/qc-scholarship-program/',
  },
  {
    name: 'Complaints via QC iReport',
    category: 'Public Safety',
    office: 'QC Helpline 122',
    description: 'How to file a complaint through QC iReport.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/how-to-file-a-complaint-in-qc-ireport/',
  },
  {
    name: 'Hazard Maps & Disaster Information',
    category: 'Public Safety',
    office: 'QCDRRMO',
    description: 'Flood hazard maps and disaster information for Quezon City.',
    url: 'https://quezoncity.gov.ph/qcitizen-guides/hazard-maps-and-other-disaster-information/',
  },
  {
    name: 'Trash to Cashback',
    category: 'Environment',
    office: 'Quezon City Government',
    description: 'Exchange recyclables for food and groceries through Trash to Cashback.',
    url: 'https://quezoncity.gov.ph/program/qc-residents-can-exchange-trash-for-food-and-groceries-through-trash-to-cashback/',
  },
  {
    name: 'QC E-Services Portal',
    category: 'Online Services',
    office: 'Quezon City Government',
    description: 'Online city services: permits, taxes, certificates, and more.',
    url: 'https://qceservices.quezoncity.gov.ph/',
    featured: true,
  },
];

export interface StatFact {
  value: string;
  label: string;
  note: string;
}

export const QC_STATS: StatFact[] = [
  { value: '2,960,048', label: 'Population', note: '2020 Census of Population and Housing (PSA)' },
  { value: '3,084,270', label: 'Population (2024 est.)', note: '2024 POPCEN via PSA PSGC — most populous city in NCR' },
  { value: '142', label: 'Barangays', note: 'As of PSGC, July 2025' },
  { value: '6', label: 'Legislative districts', note: 'Sangguniang Panlungsod districts 1–6' },
  { value: '171.71 km²', label: 'Land area', note: 'PSA land area (2013 boundaries)' },
  { value: '17,239', label: 'Persons per km²', note: '2020 Census density' },
  { value: '1st', label: 'Income class', note: 'Highly urbanized city (PSA PSGC)' },
];

export const POPULATION_SERIES = [
  { year: '2015', value: 2936116, note: '2015 Census (PSA)' },
  { year: '2020', value: 2960048, note: '2020 Census (PSA)' },
  { year: '2024 (est.)', value: 3084270, note: '2024 POPCEN (PSA PSGC)' },
];

export interface HistoryEntry {
  year: string;
  title: string;
  text: string;
}

export const HISTORY: HistoryEntry[] = [
  {
    year: '1939',
    title: 'A city is chartered',
    text: 'On September 28, 1939, the National Assembly approved Commonwealth Act No. 502, the Charter of Quezon City, signed on October 12, 1939. Named for President Manuel L. Quezon, the new city covered about 7,000 hectares carved from Caloocan, San Juan, Marikina, Pasig, and Mandaluyong in Rizal Province.',
  },
  {
    year: '1940',
    title: 'The Frost plan',
    text: 'Architectural adviser Harry T. Frost\u2019s plan placed a big quadrangle at the heart of the city, with four avenues radiating to rotundas — the largest a 26-hectare elliptical center, now the Quezon Memorial Circle.',
  },
  {
    year: '1948',
    title: 'Capital of the Philippines',
    text: 'Republic Act No. 333 (July 17, 1948) made Quezon City the capital. It was formally inaugurated as the national capital on October 12, 1949, with President Quirino laying the cornerstone of the proposed Capitol at Constitution Hills.',
  },
  {
    year: '1956',
    title: 'Final boundaries',
    text: 'After four revisions, Republic Act No. 1575 (June 16, 1956) set the city\u2019s present boundaries — 15,106 hectares as officially declared (16,112 hectares by graphical plots), including large parts of former Novaliches and Payatas.',
  },
  {
    year: '1976',
    title: 'Capital returns to Manila',
    text: 'Presidential Decree No. 940 (June 24, 1976) restored Manila as the capital and made Metropolitan Manila — now the National Capital Region — the permanent seat of government. Quezon City remains the largest city in NCR by population and land area.',
  },
];

export interface DistrictRep {
  district: number;
  representative: string;
  office: string;
  districtsServedNote: string;
}

/** From the BetterGov.ph Budget API district mapping (live budget portal). */
export const DISTRICT_REPS: DistrictRep[] = [
  { district: 1, representative: 'Juan Carlos \u201CArjo\u201D C. Atayde', office: 'Quezon City 1st DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
  { district: 2, representative: 'Ralph Wendel P. Tulfo', office: 'Quezon City 1st DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
  { district: 3, representative: 'Franz S. Pumaren', office: 'Quezon City 2nd DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
  { district: 4, representative: 'Jesus \u201CBong\u201D C. Suntay', office: 'Quezon City 2nd DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
  { district: 5, representative: 'Alfred Vargas', office: 'Quezon City 1st DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
  { district: 6, representative: 'Ma. Victoria Co-Pilar', office: 'Quezon City 1st DEO', districtsServedNote: 'Shared office (Tier B) — total not split' },
];

export const OFFICIAL_LINKS = {
  cityCouncil: 'https://qccouncil.quezoncity.gov.ph/councilors',
  barangays: 'https://quezoncity.gov.ph/quezon-city-barangay-officials/',
  departments: 'https://quezoncity.gov.ph/departments/',
  orgChart: 'https://quezoncity.gov.ph/qc-organizational-chart/',
  governmentDirectory: 'https://quezoncity.gov.ph/quezon-city-government-directory/',
  eServices: 'https://qceservices.quezoncity.gov.ph/',
  news: 'https://quezoncity.gov.ph/news-and-media/',
  publicNotices: 'https://quezoncity.gov.ph/public-notices/',
  programs: 'https://quezoncity.gov.ph/programs/',
  guides: 'https://quezoncity.gov.ph/qcitizen-guides/',
  contactUs: 'https://quezoncity.gov.ph/contact-us/',
  budgetDept: 'https://quezoncity.gov.ph/departments/city-budget-department',
  citizenServices: 'https://quezoncity.gov.ph/departments/citizen-services-department',
  disasterOffice:
    'https://quezoncity.gov.ph/departments/quezon-city-disaster-and-risk-reduction-management-office',
  mayorOffice: 'https://quezoncity.gov.ph/office-of-the-city-mayor/',
  facebook: 'https://www.facebook.com/QCGov',
};
