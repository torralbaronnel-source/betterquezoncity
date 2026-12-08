import councilJson from '../data/generated/qc-council.json';

/**
 * Quezon City Council directory synced from qccouncil.quezoncity.gov.ph by
 * scripts/sync-qc-council.mjs (see that script + the weekly GitHub Action).
 */
export interface CouncilorMeasure {
  number: string;
  title: string;
  url: string;
}

export interface Councilor {
  slug: string;
  name: string;
  rawName: string;
  district: string;
  committee: string | null;
  email: string | null;
  address: string | null;
  backgroundText: string | null;
  authorId: string | null;
  photoRemote: string | null;
  photo: string | null;
  ordinances: CouncilorMeasure[];
  resolutions: CouncilorMeasure[];
  sourceUrl: string;
}

export interface ViceMayor {
  name: string;
  photoRemote: string | null;
  photo: string | null;
  bioText: string | null;
  sourceUrl: string;
}

interface CouncilPayload {
  fetchedAt: string;
  source: string;
  count: number;
  viceMayor: ViceMayor | null;
  councilors: Councilor[];
}

const payload = councilJson as unknown as CouncilPayload;

export const COUNCILORS: Councilor[] = payload.councilors;
export const VICE_MAYOR: ViceMayor | null = payload.viceMayor;
export const COUNCIL_SYNCED_AT = payload.fetchedAt;

export const DISTRICT_ORDER = [
  'District 1',
  'District 2',
  'District 3',
  'District 4',
  'District 5',
  'District 6',
  'Ex-Officio',
] as const;

export function groupedCouncilors(): { district: string; members: Councilor[] }[] {
  return DISTRICT_ORDER.map((district) => ({
    district,
    members: COUNCILORS.filter((c) => c.district === district),
  })).filter((g) => g.members.length > 0);
}

export function findCouncilor(slug: string): Councilor | undefined {
  return COUNCILORS.find((c) => c.slug === slug);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(d);
}
