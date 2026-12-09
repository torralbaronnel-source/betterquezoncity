/**
 * Quezon City population by census, from PSA OpenSTAT PXWeb table
 * 0211A6DAPG0 ("Population and Annual Population Growth Rate ... Based on
 * the 2010, 2015, 2020 and 2024 Population Census"), Geographic Location
 * 1381300000 (Quezon City), extracted via the PXWeb JSON-stat API.
 * Barangay-level 2024 POPCEN counts live in public/qc-data/qc-psa2024.json
 * (table 0171A6DTHP6, NCR by barangay) and sum to the 2024 city total below.
 */
export interface PsaCityPopulation {
  year: number;
  referenceDate: string;
  population: number;
}

export const PSA_CITY_POPULATION: PsaCityPopulation[] = [
  { year: 2010, referenceDate: '01 May 2010', population: 2761720 },
  { year: 2015, referenceDate: '01 August 2015', population: 2936116 },
  { year: 2020, referenceDate: '01 May 2020', population: 2960048 },
  { year: 2024, referenceDate: '01 July 2024', population: 3084270 },
];

/** Annual population growth rates (%) from the same PSA table. */
export const PSA_GROWTH_RATES: Array<{ period: string; ratePercent: number }> = [
  { period: '2010–2015', ratePercent: 1.17 },
  { period: '2015–2020', ratePercent: 0.17 },
  { period: '2015–2024', ratePercent: 0.55 },
  { period: '2020–2024', ratePercent: 0.99 },
];

export const PSA_OPENSTAT_URL = 'https://openstat.psa.gov.ph/';
