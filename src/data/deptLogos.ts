/**
 * Official department logos harvested from each office's official Facebook
 * page avatar (linked from the office's quezoncity.gov.ph page in the synced
 * snapshot — see scripts/fetch-dept-logos.mjs). Files live in
 * public/qc-media/dept-logos/. Only offices without a logo in the LGU
 * departments listing are listed here; Departments.tsx falls back to an
 * initials tile where no published logo exists. Do not add entries without
 * visually verifying the avatar is the office's logo/seal.
 */
export const DEPT_LOGOS: Record<string, string> = {
  'city-veterinary-department': '/qc-media/dept-logos/city-veterinary-department.png',
  'local-economic-development-and-investment-promotions-office': '/qc-media/dept-logos/local-economic-development-and-investment-promotions-office.jpg',
  'public-employment-service-office': '/qc-media/dept-logos/public-employment-service-office.jpg',
  'qc-center-for-children-with-disabilities-kabahagi': '/qc-media/dept-logos/qc-center-for-children-with-disabilities-kabahagi.jpg',
  'quezon-city-anti-drug-abuse-advisory-council': '/qc-media/dept-logos/quezon-city-anti-drug-abuse-advisory-council.jpg',
  'quezon-city-public-library': '/qc-media/dept-logos/quezon-city-public-library.jpg',
  'quezon-memorial-circle-administration-offic': '/qc-media/dept-logos/quezon-memorial-circle-administration-offic.jpg',
  'small-business-and-cooperatives-devt-and-promotions-office': '/qc-media/dept-logos/small-business-and-cooperatives-devt-and-promotions-office.jpg',
};
