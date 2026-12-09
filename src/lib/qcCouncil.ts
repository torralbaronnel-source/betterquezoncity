/**
 * Quezon City Council directory synced from qccouncil.quezoncity.gov.ph by
 * scripts/sync-qc-council.mjs. Snapshot lives in public/qc-data/ and is
 * fetched lazily (memoised per page load) — never bundled.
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
  html?: string | null;
  text?: string | null;
  sourceUrl: string;
}

export type CitySecretary = ViceMayor;

export interface CouncilPayload {
  fetchedAt: string;
  source: string;
  count: number;
  viceMayor: ViceMayor | null;
  citySecretary?: CitySecretary | null;
  councilors: Councilor[];
}

let councilPromise: Promise<CouncilPayload> | null = null;

export function loadCouncilPayload(): Promise<CouncilPayload> {
  if (!councilPromise) {
    councilPromise = fetch('/qc-data/qc-council.json', {
      headers: { accept: 'application/json' },
    }).then((res) => {
      if (!res.ok) throw new Error(`Failed to load synced council data (${res.status})`);
      return res.json() as Promise<CouncilPayload>;
    });
    councilPromise.catch(() => {
      councilPromise = null;
    });
  }
  return councilPromise;
}

export const DISTRICT_ORDER = [
  'District 1',
  'District 2',
  'District 3',
  'District 4',
  'District 5',
  'District 6',
  'Ex-Officio',
] as const;

export function groupCouncilors(
  councilors: Councilor[],
): { district: string; members: Councilor[] }[] {
  return DISTRICT_ORDER.map((district) => ({
    district,
    members: councilors.filter((c) => c.district === district),
  })).filter((g) => g.members.length > 0);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(d);
}
