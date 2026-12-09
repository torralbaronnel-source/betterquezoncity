/**
 * Complete 2025 Quezon City election results — every candidate on the
 * ballot, including defeated ones, so the record is not winners-only.
 *
 * Vote figures: COMELEC media-server tally as reported by Rappler
 * (99.76% of precincts processed as of May 15, 2025, 2:41 PM; partial
 * and unofficial). Final canvassed totals may differ slightly (e.g.
 * Mayor Belmonte's final proclaimed total was 1,030,730). Candidate
 * names are in ballot format (SURNAME, Given) as listed by COMELEC.
 */
export interface ElectionCandidate {
  name: string;
  votes: number;
}

export interface ElectionRace {
  id: string;
  label: string;
  /** How many seats this race fills (rank <= seatsWon = elected). */
  seatsWon: number;
  candidates: ElectionCandidate[];
}

export const ELECTION_2025_SOURCE_URL =
  'https://ph.rappler.com/elections/2025/local-race/ncr-quezon-city';

export const RACES_2025: ElectionRace[] = [
  {
    id: 'mayor',
    label: 'Mayor',
    seatsWon: 1,
    candidates: [
      { name: 'BELMONTE, JOY', votes: 1028145 },
      { name: 'VELASCO, DIOSDADO', votes: 21148 },
      { name: 'CABALO, JONATHAN', votes: 13785 },
      { name: 'JOTA, ROLANDO', votes: 8561 },
      { name: 'NAVAT, NOLI', votes: 4242 },
    ],
  },
  {
    id: 'vice-mayor',
    label: 'Vice Mayor',
    seatsWon: 1,
    candidates: [
      { name: 'SOTTO, GIAN', votes: 936365 },
      { name: 'VILLARTA, DANTE', votes: 27011 },
      { name: 'INGLES, INVENTOR', votes: 19771 },
      { name: 'FAELANGCO, JUNE', votes: 18553 },
    ],
  },
  {
    id: 'rep-1',
    label: 'House Representative — 1st District',
    seatsWon: 1,
    candidates: [
      { name: 'ATAYDE, ARJO', votes: 93143 },
      { name: 'CRISOLOGO, BINGBONG', votes: 66131 },
    ],
  },
  {
    id: 'rep-2',
    label: 'House Representative — 2nd District',
    seatsWon: 1,
    candidates: [
      { name: 'TULFO, RALPH', votes: 185164 },
      { name: 'GARCIA, ATTY. VIRGIL', votes: 31412 },
      { name: 'PALMA, FRANCISCO', votes: 6432 },
      { name: 'BERNIDO, ROEL', votes: 3638 },
    ],
  },
  {
    id: 'rep-3',
    label: 'House Representative — 3rd District',
    seatsWon: 1,
    candidates: [
      { name: 'PUMAREN, FRANZ', votes: 73946 },
      { name: 'REYES, ALLAN BENEDICT', votes: 57874 },
    ],
  },
  {
    id: 'rep-4',
    label: 'House Representative — 4th District',
    seatsWon: 1,
    candidates: [
      { name: 'SUNTAY, BONG', votes: 91504 },
      { name: 'RILLO, MARVIN', votes: 91243 },
    ],
  },
  {
    id: 'rep-5',
    label: 'House Representative — 5th District',
    seatsWon: 1,
    candidates: [
      { name: 'VARGAS, PM', votes: 103883 },
      { name: 'LIN, ATE ROSE', votes: 92723 },
      { name: 'DE GUZMAN, ATE ROSE', votes: 6092 },
      { name: 'MALLARI, FIDELA', votes: 3064 },
      { name: 'RUSTIA, ANGEL JR.', votes: 1825 },
    ],
  },
  {
    id: 'rep-6',
    label: 'House Representative — 6th District (unopposed)',
    seatsWon: 1,
    candidates: [{ name: 'CO-PILAR, MARIVIC', votes: 141794 }],
  },
  {
    id: 'councilor-1',
    label: 'Councilor — 1st District',
    seatsWon: 6,
    candidates: [
      { name: 'CALALAY, TJ', votes: 110252 },
      { name: 'HERRERA, BH BERNARD', votes: 107425 },
      { name: 'DELARMENTE, DORAY', votes: 107281 },
      { name: 'JUICO, SEP', votes: 97223 },
      { name: 'FERRER, CHARM', votes: 90031 },
      { name: 'CRISOLOGO, NIKKI', votes: 82635 },
      { name: 'ATAYDE, GAB', votes: 80593 },
      { name: 'CASTRO, DOLAND', votes: 54013 },
      { name: 'HONASAN, CARA', votes: 13626 },
      { name: 'MANANSALA, ROLAND', votes: 9095 },
      { name: 'VILLANUEVA, MELODINO', votes: 8767 },
      { name: 'AROMIN, BENJAMIN JR.', votes: 8697 },
    ],
  },
  {
    id: 'councilor-2',
    label: 'Councilor — 2nd District',
    seatsWon: 6,
    candidates: [
      { name: 'BELMONTE, MIKEY', votes: 198502 },
      { name: 'MEDINA, CANDY', votes: 190790 },
      { name: 'LIBAN, ATTY. BONG', votes: 184273 },
      { name: 'MEDALLA, ALY', votes: 179818 },
      { name: 'VALMOCINA, DAVE', votes: 172663 },
      { name: 'LUDOVICA, TATAY RANNIE', votes: 151307 },
      { name: 'PEREZ, NIDO', votes: 26943 },
      { name: 'TENORIO, MANUEL', votes: 26110 },
      { name: 'NAVAT, NOEL', votes: 20584 },
      { name: 'FRESNILLO, JOSIE', votes: 18316 },
      { name: 'TAOINGAN, LEONARDO', votes: 16193 },
    ],
  },
  {
    id: 'councilor-3',
    label: 'Councilor — 3rd District',
    seatsWon: 6,
    candidates: [
      { name: 'LUMBAD, DOK G', votes: 93422 },
      { name: 'LIQUIGAN, ATTY TOPE', votes: 82857 },
      { name: 'ANTONIO, CHUCKIE', votes: 78409 },
      { name: 'LAGUMBAY, WENCY', votes: 77201 },
      { name: 'DE LEON, DON', votes: 75672 },
      { name: 'PUMAREN, LUIGI', votes: 72733 },
      { name: 'COSETENG, JULIAN', votes: 71457 },
      { name: 'REYES, ATTY. ANTON', votes: 65350 },
      { name: 'PLANAS, PAU', votes: 8496 },
      { name: 'RUFO, NORMA', votes: 7942 },
    ],
  },
  {
    id: 'councilor-4',
    label: 'Councilor — 4th District',
    seatsWon: 6,
    candidates: [
      { name: 'BELMONTE, ATTY VINCENT', votes: 124863 },
      { name: 'YAP, EGAY', votes: 111407 },
      { name: 'DAZA, NANETTE', votes: 101583 },
      { name: 'RILLO, IMEE', votes: 95655 },
      { name: 'SUNTAY, ATTY. MIGS', votes: 94071 },
      { name: 'MALAÑGEN, RAQUEL', votes: 84696 },
      { name: 'DEL MUNDO, KIKO', votes: 83361 },
      { name: 'LIM, IVY-LAGMAN', votes: 79321 },
      { name: 'FORBES, ALI', votes: 48253 },
      { name: 'HIPOL, BAYANI', votes: 29811 },
      { name: 'CAALAMAN, LOREVIE', votes: 11215 },
      { name: 'AQUINO, AWIN', votes: 9669 },
      { name: 'IBAÑEZ, JAMES', votes: 8194 },
      { name: 'ANDAL, NESTOR', votes: 7886 },
      { name: 'SERNIAS, FLOCERFIDA', votes: 4520 },
    ],
  },
  {
    id: 'councilor-5',
    label: 'Councilor — 5th District',
    seatsWon: 6,
    candidates: [
      { name: 'VISAYA, JOSEPH JOE', votes: 157034 },
      { name: 'MELENDEZ, AIKO', votes: 144225 },
      { name: 'VARGAS, ALFRED', votes: 134633 },
      { name: 'CASTELO, KARL', votes: 132607 },
      { name: 'LIBAN, SHAY', votes: 124249 },
      { name: 'MEDALLA, RAM', votes: 120283 },
      { name: 'PINEDA, ENZO', votes: 102314 },
      { name: 'QUEBAL, JONEL', votes: 81666 },
      { name: 'ORTIGAS, ANGEL', votes: 17706 },
      { name: 'SABE, ARPEE', votes: 10777 },
      { name: 'GADONG, KUYA J', votes: 9598 },
    ],
  },
  {
    id: 'councilor-6',
    label: 'Councilor — 6th District',
    seatsWon: 6,
    candidates: [
      { name: 'JUAN, DOC ELLIE', votes: 120687 },
      { name: 'PILAR, BANJO', votes: 119831 },
      { name: 'MATIAS, KRISTINE DONNY', votes: 118362 },
      { name: 'BERNARDO, VIC', votes: 107295 },
      { name: 'GENEROSO, VITO SOTTO', votes: 106186 },
      { name: 'MEDINA, COCOY', votes: 94817 },
      { name: 'SALUDES, LOUIE', votes: 49166 },
      { name: 'FRANCISCO, HELEN', votes: 20094 },
      { name: 'GOMEZ, OSCAR JR.', votes: 15375 },
    ],
  },
];
