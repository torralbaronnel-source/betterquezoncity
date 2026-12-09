/**
 * BIR tax collections credited to Quezon City, monthly (in ₱ millions as published).
 * Source: Bureau of Internal Revenue via BetterGov.ph Open Data Portal dataset 20
 * ('BIR Tax Collection Data', district/city monthly rows), cross-checked against the
 * live API at runtime; this snapshot is the offline fallback. These are national-tax
 * collections attributed to the QC collection district — NOT income of the QC LGU.
 */
export interface BirCollectionYear { year: number; monthlyMillionPhp: number[] }

export const BIR_QC_COLLECTIONS_SNAPSHOT: BirCollectionYear[] = [
  { year: 2020, monthlyMillionPhp: [7264.87, 6011.83, 4615.92, 1899.42, 3051.74, 11729.24, 5250.25, 4814.66, 4784.0, 5426.91, 7382.65, 6153.82] },
  { year: 2021, monthlyMillionPhp: [7508.62, 5747.2, 5874.44, 8880.1, 6511.15, 6100.35, 6291.34, 6279.41, 5938.98, 6440.71, 8415.53, 6503.19] },
  { year: 2022, monthlyMillionPhp: [7459.51, 6044.39, 6352.57, 10213.31, 7869.82, 6888.73, 6458.15, 8054.3, 6346.67, 7091.39, 8161.33, 6714.56] },
  { year: 2023, monthlyMillionPhp: [9279.75, 4244.56, 5436.88, 11208.5, 6622.7, 6472.29, 9240.11, 7249.52, 5701.24, 10398.59, 7732.36, 6836.13] },
  { year: 2024, monthlyMillionPhp: [12115.84, 4924.53, 5322.81, 13638.1, 7579.45, 6379.26, 11674.71, 9244.93, 6251.8, 12930.01, 8784.46, 7518.43] },
];
