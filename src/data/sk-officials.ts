/**
 * Verified SK kagawad rosters that are NOT on the LGU barangay profile pages
 * (which list only the SK Chairperson). Each entry must cite a public record
 * (e.g., a QC Council resolution naming the SK council). Barangays without
 * an entry here show an honest "not published in checked sources" note on
 * their profile instead of invented names — SK winners are in COMELEC
 * canvass records, requestable from COMELEC-QC / the barangay hall.
 */
export interface SkOfficialsSeed {
  kagawads: string[];
  secretary?: string;
  treasurer?: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const SK_OFFICIALS_SEED: Record<string, SkOfficialsSeed> = {
  commonwealth: {
    kagawads: [
      'Kate Louise G. Alonzo',
      'Patricia Mae B. Gaco',
      'Rey Roel II L. Lopez',
      'John Benedict F. Atega',
      'MC Jacob M. De Luna',
      'Kurl B. Dela Fuente',
      'Maryvic B. Navarro',
    ],
    secretary: 'Ricardo V. Vidal, Jr.',
    treasurer: 'John Louise E. Quebral',
    sourceLabel: 'QC Council Resolution SP-9655, S-2024 (SK Commonwealth commendation)',
    sourceUrl:
      'https://d2hj2alpj62gbw.cloudfront.net/resolutions/approved/SP-9655,%20S-2024.pdf',
  },
  'north-fairview': {
    kagawads: [
      'Joshua L. Dayag',
      'Maria Mariz J. Gazo',
      'Clair Ivon Baylon',
      'Jopher C. Bolima',
      'Angela O. Flores',
      'Katherine Joy C. Aracena',
      'Sunshine L. Norte',
    ],
    secretary: 'Laurifel Backoy',
    treasurer: 'Reigne Taganas',
    sourceLabel:
      'QC Council Resolution SP-10272, S-2025 (SK North Fairview, PSKA 2025 national finalist — roster read from the signed PDF)',
    sourceUrl: 'https://quezoncity.gov.ph/wp-content/uploads/2026/01/SP-10272-S-2025.pdf',
  },
};
