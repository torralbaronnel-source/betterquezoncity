import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BUDGET_PORTAL_URL, MAINTAINER_EMAIL, OFFICIAL_LINKS } from '../data/qc';

export type InfoKind = 'faq' | 'terms' | 'privacy' | 'accessibility' | 'sitemap';

const TITLES: Record<InfoKind, string> = {
  faq: 'Frequently Asked Questions',
  terms: 'Terms of Use',
  privacy: 'Privacy Policy',
  accessibility: 'Accessibility',
  sitemap: 'Sitemap',
};

function FaqContent() {
  return (
    <>
      <h2>Opisyal ba itong website ng Quezon City Government?</h2>
      <p>
        Hindi. Ang Better Quezon City ay isang independent, community-run na transparency portal.
        Hindi ito affiliated o endorsed ng Quezon City Government. Para sa opisyal na transactions,
        gamitin ang{' '}
        <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a> o{' '}
        <a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">QC E-Services</a>.
      </p>
      <h2>Saan galing ang budget figures?</h2>
      <p>
        Lahat ng budget amounts ay live na kinukuha mula sa{' '}
        <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov.ph Budget API</a> —
        ang parehong data sa likod ng budget.bettergov.ph at ng{' '}
        <a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">Quezon City budget portal</a>. Walang
        sariling database ang site na ito; ang figures ay kinukuha ayon sa inilathala sa 2027 NEP at
        House Bill 10858, at enacted budgets 2020–2026.
      </p>
      <h2>Bakit magkaiba ang totals ng NEP at ng House bill?</h2>
      <p>
        Dalawang version ito ng iisang budget: ang NEP ay proposal ng Presidente, ang House bill ay
        version ng Congress. Iniikompara namin ito line by line at hindi kailanman pinagsasama-sama.
        Ang project na makikita lang sa isang version ay candidate na i-check — hindi ito kumpirmadong
        insertion o deletion.
      </p>
      <h2>Ano ang ibig sabihin ng dash (—)?</h2>
      <p>Ibig sabihin, walang ganung line sa dokumentong iyon. Hindi ito kailanman nangangahulugang zero pesos.</p>
      <h2>Saan galing ang service guides at news?</h2>
      <p>
        Ang guides at news articles ay naka-sync mula sa opisyal na website ng Quezon City Government
        (quezoncity.gov.ph) papunta sa portal na ito, para mabasa mo rito nang hindi umaalis sa site.
        Bawat guide ay may source link at last-updated date mula sa city site. Ang budget figures ay
        live na kinukuha mula sa BetterGov.ph Budget API.
      </p>
      <h2>Paano ninyo iniiwasang ulitin lang ang sinasabi ng city government?</h2>
      <p>
        Ang naka-mirror na city content ay may label na <strong>“LGU-published”</strong> sa page mismo:
        ang requirements, program descriptions, at achievement claims ay sariling pahayag ng city
        government, ipinakita rito para madaling basahin nang walang endorsement at walang independent
        verification. Ang accountability records ay mula sa national sources — Commission on Audit
        opinions at reports, DILG Full Disclosure Policy Portal, COMELEC election results (kasama ang
        mga natalong kandidato), PSA census/PSGC figures, DBM salary schedules, BIR data, PhilGEPS
        awards, at BetterGov.ph Budget API. Kung LGU lang ang naglalathala ng figure (halimbawa,
        barangay registry counts), sinasabi ito sa page. Tumatanggap kami ng corrections na may
        authoritative source link sa pamamagitan ng GitHub.
      </p>
      <h2>Libre ba ang lahat para sa public use?</h2>
      <p>
        Oo — transparency portal ito sa buong pagkatao nito: walang account, walang paywall, walang
        ads, walang tracking (tingnan ang Privacy Policy). Libre ang pagbabasa, pag-search, at
        pag-download ng data tables (CSV buttons sa Procurement, BIR Taxes, Elections, at Former
        Officials pages) para sa public reuse. Pakilagyan ng attribution ang orihinal na source na
        nakasaad sa bawat page (hal. COMELEC, COA, BIR, BetterGov.ph APIs, quezoncity.gov.ph para sa
        LGU-published text). Ang sariling code ng portal ay MIT-licensed (tingnan ang repository
        LICENSE); ang government records mismo ay pag-aari ng publishing agency. Minimized ang
        personal data: public office contacts at publicly released records lang ang ipinapakita
        (hal. SALN figures o redacted Ombudsman copies) — hindi kailanman private home addresses o
        documents na nakuha sa labas ng public release.
      </p>
      <h2>Magkano ang gastos sa portal na ito?</h2>
      <p>
        Walang gastos ang publiko: volunteer-run ito at libre ang access — ₱0 ang gastos ng mga taga-
        Quezon City. Kung gusto mong suportahan ang trabaho, puwede mong suportahan ang maintainer sa
        pamamagitan ng link sa footer.
      </p>
      <h2>Paano ako magre-report ng problema o magsu-suggest ng correction?</h2>
      <p>
        Para sa city services at concerns, kontakin ang city nang diretso (tingnan ang Contact page,
        o i-dial ang QC Helpline 122). Para sa portal mismo — maling o lumang information, sirang
        pages, datasets na idadagdag, verified records, o change requests — gamitin ang{' '}
        <Link to="/feedback">Send a Correction or Dataset</Link> page — public GitHub forms para sa
        ordinary submissions, o direktang e-mail sa maintainer (
        <a href={`mailto:${MAINTAINER_EMAIL}`}>{MAINTAINER_EMAIL}</a>) kung confidential ang usapan.
        Chine-check ang submissions laban sa cited source bago baguhin ang anuman.
      </p>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <h2>Independent portal</h2>
      <p>
        Better Quezon City is an independent civic project. It is not an official website of the
        Quezon City Government, the National Government, or BetterGov.ph, and it does not speak for
        any of them.
      </p>
      <h2>Information accuracy</h2>
      <p>
        Public information is sourced from official government portals (city and national) and the
        BetterGov.ph Budget API. Content synced from quezoncity.gov.ph is the Quezon City
        Government&apos;s own publication, labeled as such on each page; claims in it are not
        endorsed or independently verified by this portal. Budget amounts are as published in the
        cited documents — they are appropriations and proposals, not spending. Always verify
        figures against the source documents linked on each page before quoting them.
      </p>
      <h2>Free public use &amp; reuse</h2>
      <p>
        This portal is a free public transparency resource: no account, payment, or tracking is
        required to read or download anything. Data tables offered for download (CSV) may be
        reused freely with attribution to the original source agency/API named on the page (for
        example COMELEC, COA, BIR, PSA, PhilGEPS, BetterGov.ph). Text synced from
        quezoncity.gov.ph remains the Quezon City Government&apos;s publication — attribute it
        there. The portal&apos;s own code is MIT-licensed (
        <a
          href="https://github.com/torralbaronnel-source/betterquezoncity/blob/main/LICENSE"
          target="_blank"
          rel="noreferrer"
        >
          LICENSE
        </a>
        ); official records belong to the publishing agency. Personal data is minimized to public
        office contacts and publicly released records only.
      </p>
      <h2>External links</h2>
      <p>
        This portal links to official city pages and services. We do not control those sites and are
        not responsible for their content or availability.
      </p>
      <h2>No warranties</h2>
      <p>
        The portal is provided as-is, without warranties of any kind. The maintainers may change or
        remove content at any time.
      </p>
    </>
  );
}

function PrivacyContent() {
  return (
    <>
      <h2>What this site collects</h2>
      <p>
        This portal has <strong>no accounts, no analytics, no advertising trackers, and no cookies of
        its own</strong>. There is no server database storing your data, because there is no backend
        at all.
      </p>
      <h2>Third-party requests</h2>
      <p>To display live information, your browser contacts these public services:</p>
      <ul>
        <li>
          <strong>BetterGov.ph Budget API</strong> (budget.bettergov.ph) — budget figures and notices
        </li>
        <li>
          <strong>BetterGov transparency search</strong> (search2.bettergov.ph) — PhilGEPS
          procurement records on the Procurement page; searches are sent only when you use that page
        </li>
        <li>
          <strong>juris-assets.bettergov.ph</strong> — House member portraits on the Government page
        </li>
        <li>
          <strong>BetterGov.ph Open Data Portal API</strong> (data.bettergov.ph) — BIR collection
          figures read only when you open the BIR Taxes page; amounts you type into the BIR
          calculators never leave your browser
        </li>
        <li>
          <strong>Open-Meteo</strong> — Quezon City weather
        </li>
        <li>
          <strong>open.er-api.com</strong> — USD/PHP exchange rate
        </li>
        <li>
          <strong>quezoncity.gov.ph</strong> — images inside guide and news articles (featured
          images are hosted locally on this site)
        </li>
        <li>
          <strong>Google Fonts</strong> — the Atkinson Hyperlegible typeface
        </li>
        <li>
          <strong>OpenStreetMap</strong> — the embedded city map
        </li>
      </ul>
      <p>
        As with any web request, these providers may see your IP address and browser information.
        Links to official sites (including Facebook) are only opened when you click them.
      </p>
      <h2>Contact channels</h2>
      <p>
        Phone and email links on this site open your own phone/mail apps — any data you share there
        goes to the city office or provider you contacted, not to this portal.
      </p>
    </>
  );
}

function AccessibilityContent() {
  return (
    <>
      <p>
        This portal aims to meet WCAG 2.1 AA practices for public information:
      </p>
      <ul>
        <li>A &ldquo;skip to main content&rdquo; link and landmark navigation (header, nav, main, footer)</li>
        <li>High-contrast navy/blue palette (text contrast at least 4.5:1) with visible focus rings</li>
        <li>Touch and click targets of at least 44×44 pixels</li>
        <li>Semantic headings, tables with captions and header cells, and text alternatives for data</li>
        <li>Honor for <code>prefers-reduced-motion</code> — animations are disabled for users who request it</li>
        <li>Atkinson Hyperlegible typeface, designed for readers with low vision</li>
      </ul>
      <p>
        For the city government&apos;s own accessibility statement, see{' '}
        <a href="https://quezoncity.gov.ph/accessibility-statement/" target="_blank" rel="noreferrer">
          Quezon City Government — Accessibility Statement
        </a>
        .
      </p>
    </>
  );
}

function SitemapContent() {
  const internal: { to: string; label: string }[] = [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Search' },
    { to: '/services', label: 'Services' },
    { to: '/services/medical-assistance', label: 'Medical Assistance (all programs)' },
    { to: '/pwd-verification', label: 'PWD ID Verification' },
    { to: '/bir', label: 'BIR Taxes in Quezon City (RDO finder, deadlines, calculators, zonal values)' },
    { to: '/government', label: 'Government' },
    { to: '/government/barangays', label: 'Barangay Directory (142)' },
    { to: '/government/vice-mayor', label: 'Vice Mayor' },
    { to: '/government/city-secretary', label: 'City Secretary to the Sanggunian' },
    { to: '/government/council-measures', label: 'Council Measures (ordinances & resolutions)' },
    { to: '/government/elections', label: '2025 Election Results' },
    { to: '/government/former-officials', label: 'Former Officials — Documented Cases (court/Ombudsman records)' },
    { to: '/government/impeachment-court', label: 'Impeachment Court Record (2026 Senate verdict)' },
    { to: '/departments', label: 'Department Directory' },
    { to: '/health-centers', label: 'Health Centers Directory' },
    { to: '/budget', label: 'Budget & Transparency' },
    { to: '/procurement', label: 'Procurement Contracts' },
    { to: '/public-notices', label: 'Public Notices' },
    { to: '/statistics', label: 'Statistics' },
    { to: '/data-sources', label: 'Data Sources & Freshness' },
    { to: '/news', label: 'City News' },
    { to: '/contact', label: 'Contact' },
    { to: '/feedback', label: 'Send a Correction or Dataset' },
    { to: '/faq', label: 'FAQ' },
    { to: '/terms', label: 'Terms of Use' },
    { to: '/privacy', label: 'Privacy Policy' },
    { to: '/accessibility', label: 'Accessibility' },
    { to: '/sitemap', label: 'Sitemap' },
  ];
  return (
    <>
      <h2>Pages on this portal</h2>
      <p className="stat-note">
        Machine-readable sitemap para sa search engines:{' '}
        <a href="/sitemap.xml">sitemap.xml</a> (may lastmod ang mga na-sync na pahina).
      </p>
      <ul className="sitemap-list">
        {internal.map((p) => (
          <li key={p.to}>
            <Link to={p.to}>{p.label}</Link>
          </li>
        ))}
      </ul>
      <h2>Official resources</h2>
      <h3>BetterGov.ph transparency tools (volunteer-run, free public data — not government websites)</h3>
      <ul className="sitemap-list">
        <li><a href="https://bettergov.ph/" target="_blank" rel="noreferrer">BetterGov.ph portal</a> — volunteer-run national portal: services, guides, and news</li>
        <li><a href="https://transparency.bettergov.ph/" target="_blank" rel="noreferrer">BetterGov Transparency Portal</a> — search procurement (PhilGEPS), DPWH projects, budget, and BIR tax collections in one place</li>
        <li><a href="https://budget.bettergov.ph" target="_blank" rel="noreferrer">BetterGov Budget Portal (national)</a> — GAA 2020–2026, NEP 2027, House bill, hearings · <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">Budget API docs</a></li>
        <li><a href="https://data.bettergov.ph/" target="_blank" rel="noreferrer">BetterGov Open Data Portal</a> — public datasets incl. BIR collections (dataset 20), BIR regional collections (8), BIR zonal values (17) · <a href="https://data.bettergov.ph/docs" target="_blank" rel="noreferrer">Open Data API docs</a></li>
        <li><a href="https://saln.bettergov.ph/" target="_blank" rel="noreferrer">SALN Tracker PH</a> — publicly released SALNs of national officials (aggregator; originals from Ombudsman/House/Senate)</li>
        <li><a href="https://bettergov.ph/guides" target="_blank" rel="noreferrer">BetterGov Guides</a> — plain-language filing guides (e.g., BIR Form 1701A)</li>
        <li><a href="https://juris.ph/" target="_blank" rel="noreferrer">Juris.ph</a> — search Supreme Court decisions and Republic Acts</li>
        <li><a href="https://dynasties.bettergov.ph/" target="_blank" rel="noreferrer">Dynasties (BetterGov research)</a> — dataset on political dynasties in election results</li>
        <li><a href="https://lgu.bettergov.ph/" target="_blank" rel="noreferrer">BetterGov LGU project</a> (lgu.bettergov.ph)</li>
        <li><a href="https://about.bettergov.ph/" target="_blank" rel="noreferrer">About BetterGov.ph / all projects</a></li>
      </ul>
      <h3>Quezon City Government (official LGU)</h3>
      <ul className="sitemap-list">
        <li><a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">Quezon City Government (official)</a></li>
        <li><a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">QC E-Services</a></li>
        <li><a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">Quezon City Budget Portal (FY2027) — this community</a></li>
      </ul>
      <h3>National government (official)</h3>
      <ul className="sitemap-list">
        <li><a href="https://www.gov.ph/" target="_blank" rel="noreferrer">Gov.PH</a> — official portal of the Republic of the Philippines</li>
        <li><a href="https://www.officialgazette.gov.ph/" target="_blank" rel="noreferrer">Official Gazette</a> — laws, issuances, and official publications</li>
        <li><a href="https://www.coa.gov.ph/reports/annual-audit-reports/" target="_blank" rel="noreferrer">Commission on Audit — Annual Audit Reports</a></li>
        <li><a href="https://comelec.gov.ph/" target="_blank" rel="noreferrer">Commission on Elections (COMELEC)</a> · <a href="https://2025electionresults.comelec.gov.ph/" target="_blank" rel="noreferrer">2025 results dashboard</a></li>
        <li><a href="https://www.dbm.gov.ph/" target="_blank" rel="noreferrer">Department of Budget and Management (DBM)</a> — national budget documents</li>
        <li><a href="https://fdpp.dilg.gov.ph/" target="_blank" rel="noreferrer">DILG Full Disclosure Policy Portal</a> — LGU budget/procurement postings</li>
        <li><a href="https://psa.gov.ph/" target="_blank" rel="noreferrer">Philippine Statistics Authority (PSA)</a> — census &amp; PSGC</li>
        <li><a href="https://www.bir.gov.ph/" target="_blank" rel="noreferrer">Bureau of Internal Revenue (BIR)</a> — taxes, forms, RDOs</li>
        <li><a href="https://philgeps.gov.ph/" target="_blank" rel="noreferrer">PhilGEPS</a> — Philippine Government Electronic Procurement System</li>
        <li><a href="https://www.ombudsman.gov.ph/" target="_blank" rel="noreferrer">Office of the Ombudsman</a> — SALN copies &amp; complaints</li>
        <li><a href="https://elibrary.judiciary.gov.ph/" target="_blank" rel="noreferrer">Supreme Court E-Library</a> — decisions &amp; jurisprudence</li>
        <li><a href="https://sb.judiciary.gov.ph/" target="_blank" rel="noreferrer">Sandiganbayan</a> — anti-graft court decisions</li>
        <li><a href="https://data.gov.ph" target="_blank" rel="noreferrer">Open Data Philippines</a></li>
        <li><a href="https://www.foi.gov.ph" target="_blank" rel="noreferrer">Freedom of Information</a> — request government records</li>
        <li><a href="https://blgf.gov.ph" target="_blank" rel="noreferrer">BLGF Portal</a> — local treasury/finance</li>
      </ul>
    </>
  );
}

const CONTENT: Record<InfoKind, ReactNode> = {
  faq: <FaqContent />,
  terms: <TermsContent />,
  privacy: <PrivacyContent />,
  accessibility: <AccessibilityContent />,
  sitemap: <SitemapContent />,
};

export function InfoPage({ kind }: { kind: InfoKind }) {
  return (
    <div className="page">
      <div className="container narrow">
        <p className="eyebrow eyebrow-dark">Better Quezon City</p>
        <h1>{TITLES[kind]}</h1>
        <div className="prose">{CONTENT[kind]}</div>
      </div>
    </div>
  );
}
