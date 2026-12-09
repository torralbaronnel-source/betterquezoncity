/**
 * BIR Revenue District Offices covering Quezon City (Revenue Region No. 7A).
 * Jurisdiction by barangay: Revenue Administrative Order No. 4-2019 (splitting of
 * RR 7 and RR 8, redefining areas of jurisdiction) — barangay lists verified against
 * this portal's 142-barangay directory (Escopa I-IV counted separately = 142).
 * Addresses/telephones: BIR Citizen's Charter 2024 (3rd ed.) directory; Client Support
 * Section emails follow the official rdo_<code>css@bir.gov.ph pattern published in BIR
 * RMC annexes. Confirm your exact RDO in ORUS or on Form 2303 before filing.
 */
export interface BirRdo {
  code: number;
  name: string;
  address: string;
  phones: string[];
  email: string;
}

export const BIR_RDOS: BirRdo[] = [
  {
    code: 28,
    name: "Novaliches",
    address: "2F–5F BDI Building, Lot 35 Block 167 Commonwealth Ave., Brgy. North Fairview, Quezon City",
    phones: ["(02) 8929-7380", "(02) 8929-2202", "(02) 8929-7981"],
    email: "rdo_28css@bir.gov.ph",
  },
  {
    code: 38,
    name: "North Quezon City",
    address: "4F Fisher Mall, Brgy. Sta. Cruz, Quezon Ave. cor. Fernando Poe Jr. Ave., Quezon City",
    phones: ["(02) 8928-2367", "(02) 8929-0264", "(02) 8927-6204 (ONETT)"],
    email: "rdo_38css@bir.gov.ph",
  },
  {
    code: 39,
    name: "South Quezon City",
    address: "4F–7F 1424 Coher Center Building, Quezon Ave., Quezon City",
    phones: ["(02) 8373-3762", "(02) 8372-7586", "(02) 8922-2982", "(02) 8922-2988"],
    email: "rdo_39css@bir.gov.ph",
  },
  {
    code: 40,
    name: "Cubao",
    address: "5F (roof deck) Fisher Mall, Quezon Ave. cor. Roosevelt Junction, Quezon City",
    phones: ["(02) 8863-4074", "(02) 8863-4138", "(02) 8863-4089", "(02) 8863-4077"],
    email: "rdo_40css@bir.gov.ph",
  },
];

export const RR7A_OFFICE = {
  name: 'Revenue Region No. 7A — Quezon City',
  address: '5F Fisher Mall, Quezon Ave. cor. Roosevelt Junction, Quezon City',
  phones: ['(02) 8863-4000', '(02) 8863-4003'],
};

/** Barangay slug (portal directory) -> BIR RDO code. RAO No. 4-2019. */
export const BARANGAY_RDO: Record<string, number> = {};
for (const slug of ["bagba", "bagong-silangan", "batasan-hills", "capri", "commonwealth", "culiat", "fairview", "greater-lagro", "gulod", "holy-spirit", "kaligayahan", "matandang-balara", "nagkaisang-nayon", "new-era", "north-fairview", "novaliches-proper", "pasong-putik-proper", "pasong-tamo", "payatas", "san-agustin", "san-bartolome", "sta-lucia", "sta-monica", "sauyo", "talipapa", "tandang-sora"]) BARANGAY_RDO[slug] = 28;
for (const slug of ["alicia", "apolonio-samson", "baesa", "bagong-pag-asa", "bahay-toro", "balingasa", "balon-bato", "bungad", "damar", "damayan", "del-monte", "katipunan", "lourdes", "maharlika", "manresa", "mariblo", "masambong", "n-s-amoranto", "nayong-kanluran", "paang-bundok", "pag-ibig-sa-nayon", "paltok", "paraiso", "phil-am", "project-6", "ramon-magsaysay", "salvacion", "san-antonio", "san-isidro-labrador", "san-jose", "sangandaan", "siena", "st-peter", "sta-cruz", "sta-teresita", "sto-cristo", "sto-domingo", "talayan", "unang-sigaw", "vasra", "veterans-village", "west-triangle"]) BARANGAY_RDO[slug] = 38;
for (const slug of ["botocan", "central", "damayang-lagi", "don-manuel", "dona-aurora", "dona-imelda", "dona-josefa", "kalusugan", "kamuning", "kristong-hari", "krus-na-ligas", "laging-handa", "loyola-heights", "malaya", "mariana", "obrero", "old-capital-site", "paligsahan", "pansol", "pinyahan", "roxas", "sacred-heart", "san-isidro-galas", "san-vicente", "santol", "sikatuna-village", "south-triangle", "sto-nino", "tatalon", "teachers-village-east", "teachers-village-west", "up-campus", "up-village"]) BARANGAY_RDO[slug] = 39;
for (const slug of ["amihan", "bagong-lipunan-ng-crame", "bagumbayan", "bagumbuhay", "bayanihan", "blue-ridge-a", "blue-ridge-b", "camp-aguinaldo", "claro-quirino-3-b", "dioquino-zobel", "duyan-duyan", "e-rodriguez", "east-kamias", "escopa-i", "escopa-ii", "escopa-iii", "escopa-iv", "horseshoe", "immaculate-concepcion", "kaunlaran", "libis", "mangga", "marilag", "masagana", "milagrosa", "pinagkaisahan", "quirino-2-a", "quirino-2-b", "quirino-2-c", "quirino-3-a", "san-martin-de-porres", "san-roque", "silangan", "socorro", "st-ignatius", "tagumpay", "ugong-norte", "valencia", "villa-maria-clara", "west-kamias", "white-plains"]) BARANGAY_RDO[slug] = 40;

const ALIASES: Record<string, string[]> = {
  'balon-bato': ['balong bato'],
  siena: ['sienna'],
  'san-isidro-galas': ['san isidro'],
  damar: ['damar village'],
  'claro-quirino-3-b': ['claro', 'quirino 3-b'],
  'east-kamias': ['kamias east'],
  'west-kamias': ['kamias west'],
};

export function barangaySearchText(slug: string, name: string): string {
  return [name.toLowerCase(), ...(ALIASES[slug] ?? [])].join(' ');
}

export const BARANGAY_NAMES: Record<string, string> = {"alicia": "Alicia", "amihan": "Amihan", "apolonio-samson": "Apolonio Samson", "baesa": "Baesa", "bagba": "Bagbag", "bagong-lipunan-ng-crame": "Bagong Lipunan Ng Crame", "bagong-pag-asa": "Bagong Pag-asa", "bagong-silangan": "Bagong Silangan", "bagumbayan": "Bagumbayan", "bagumbuhay": "Bagumbuhay", "bahay-toro": "Bahay Toro", "balingasa": "Balingasa", "balon-bato": "Balon Bato", "batasan-hills": "Batasan Hills", "bayanihan": "Bayanihan", "blue-ridge-a": "Blue Ridge A", "blue-ridge-b": "Blue Ridge B", "botocan": "Botocan", "bungad": "Bungad", "camp-aguinaldo": "Camp Aguinaldo", "capri": "Capri", "central": "Central", "claro-quirino-3-b": "Quirino 3-B (Claro)", "commonwealth": "Commonwealth", "culiat": "Culiat", "damar": "Damar", "damayan": "Damayan", "damayang-lagi": "Damayang Lagi", "del-monte": "Del Monte", "dioquino-zobel": "Dioquino Zobel", "don-manuel": "Don Manuel", "dona-aurora": "Doña Aurora", "dona-imelda": "Doña Imelda", "dona-josefa": "Doña Josefa", "duyan-duyan": "Duyan-Duyan", "e-rodriguez": "E. Rodriguez", "east-kamias": "East Kamias", "escopa-i": "Escopa I", "escopa-ii": "Escopa II", "escopa-iii": "Escopa III", "escopa-iv": "Escopa IV", "fairview": "Fairview", "greater-lagro": "Greater Lagro", "gulod": "Gulod", "holy-spirit": "Holy Spirit", "horseshoe": "Horseshoe", "immaculate-concepcion": "Immaculate Concepcion", "kaligayahan": "Kaligayahan", "kalusugan": "Kalusugan", "kamuning": "Kamuning", "katipunan": "Katipunan", "kaunlaran": "Kaunlaran", "kristong-hari": "Kristong Hari", "krus-na-ligas": "Krus Na Ligas", "laging-handa": "Laging Handa", "libis": "Libis", "lourdes": "Lourdes", "loyola-heights": "Loyola Heights", "maharlika": "Maharlika", "malaya": "Malaya", "mangga": "Mangga", "manresa": "Manresa", "mariana": "Mariana", "mariblo": "Mariblo", "marilag": "Marilag", "masagana": "Masagana", "masambong": "Masambong", "matandang-balara": "Matandang Balara", "milagrosa": "Milagrosa", "n-s-amoranto": "N.S. Amoranto", "nagkaisang-nayon": "Nagkaisang Nayon", "nayong-kanluran": "Nayong Kanluran", "new-era": "New Era", "north-fairview": "North Fairview", "novaliches-proper": "Novaliches Proper", "obrero": "Obrero", "old-capital-site": "Old Capitol Site", "paang-bundok": "Paang Bundok", "pag-ibig-sa-nayon": "Pag-ibig Sa Nayon", "paligsahan": "Paligsahan", "paltok": "Paltok", "pansol": "Pansol", "paraiso": "Paraiso", "pasong-putik-proper": "Pasong Putik Proper", "pasong-tamo": "Pasong Tamo", "payatas": "Payatas", "phil-am": "Phil-am", "pinagkaisahan": "Pinagkaisahan", "pinyahan": "Pinyahan", "project-6": "Project 6", "quirino-2-a": "Quirino 2-A", "quirino-2-b": "Quirino 2-B", "quirino-2-c": "Quirino 2-C", "quirino-3-a": "Quirino 3-A", "ramon-magsaysay": "Ramon Magsaysay", "roxas": "Roxas", "sacred-heart": "Sacred Heart", "salvacion": "Salvacion", "san-agustin": "San Agustin", "san-antonio": "San Antonio", "san-bartolome": "San Bartolome", "san-isidro-galas": "San Isidro Galas", "san-isidro-labrador": "San Isidro Labrador", "san-jose": "San Jose", "san-martin-de-porres": "San Martin De Porres", "san-roque": "San Roque", "san-vicente": "San Vicente", "sangandaan": "Sangandaan", "santol": "Santol", "sauyo": "Sauyo", "siena": "Siena", "sikatuna-village": "Sikatuna Village", "silangan": "Silangan", "socorro": "Socorro", "south-triangle": "South Triangle", "st-ignatius": "St. Ignatius", "st-peter": "St. Peter", "sta-cruz": "Sta. Cruz", "sta-lucia": "Sta. Lucia", "sta-monica": "Sta. Monica", "sta-teresita": "Sta. Teresita", "sto-cristo": "Sto. Cristo", "sto-domingo": "Sto. Domingo", "sto-nino": "Sto. Niño", "tagumpay": "Tagumpay", "talayan": "Talayan", "talipapa": "Talipapa", "tandang-sora": "Tandang Sora", "tatalon": "Tatalon", "teachers-village-east": "Teachers' Village East", "teachers-village-west": "Teachers' Village West", "ugong-norte": "Ugong Norte", "unang-sigaw": "Unang Sigaw", "up-campus": "UP Campus", "up-village": "UP Village", "valencia": "Valencia", "vasra": "Vasra", "veterans-village": "Veterans Village", "villa-maria-clara": "Villa Maria Clara", "west-kamias": "West Kamias", "west-triangle": "West Triangle", "white-plains": "White Plains"};

