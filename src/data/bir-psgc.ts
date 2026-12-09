/**
 * BIR internal revenue collections credited to Quezon City, annual 2005–2024
 * (₱ millions), long series. Source: Bureau of Internal Revenue,
 * 'Internal Revenue Collections by Region and Province (PSGC), CY2005–CY2024',
 * via BetterGov.ph Open Data Portal dataset 8 (publisher: BIR).
 * Extracted from the publisher XLSX; see the BIR Taxes page note on
 * comparability with the monthly dataset-20 series.
 */
export interface BirPsgcYear { year: number; amountMillionPhp: number }

export const BIR_QC_PSGC_ANNUAL: BirPsgcYear[] = [
  { year: 2005, amountMillionPhp: 23481.97 },
  { year: 2006, amountMillionPhp: 34806.09 },
  { year: 2007, amountMillionPhp: 24878.73 },
  { year: 2008, amountMillionPhp: 31010.31 },
  { year: 2009, amountMillionPhp: 26538.43 },
  { year: 2010, amountMillionPhp: 32151.43 },
  { year: 2011, amountMillionPhp: 33332.69 },
  { year: 2012, amountMillionPhp: 46164.8 },
  { year: 2013, amountMillionPhp: 48871.54 },
  { year: 2014, amountMillionPhp: 53327.92 },
  { year: 2015, amountMillionPhp: 59945.26 },
  { year: 2016, amountMillionPhp: 65630.89 },
  { year: 2017, amountMillionPhp: 74665.61 },
  { year: 2018, amountMillionPhp: 74193.71 },
  { year: 2019, amountMillionPhp: 80118.43 },
  { year: 2020, amountMillionPhp: 68385.3 },
  { year: 2021, amountMillionPhp: 80491.02 },
  { year: 2022, amountMillionPhp: 87654.74 },
  { year: 2023, amountMillionPhp: 90422.62 },
  { year: 2024, amountMillionPhp: 106364.33 },
];
