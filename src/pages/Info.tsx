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
      <h2>Is this an official Quezon City Government website?</h2>
      <p>
        No. Better Quezon City is an independent, community-run transparency portal. It is not
        affiliated with or endorsed by the Quezon City Government. For official transactions, use{' '}
        <a href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">quezoncity.gov.ph</a> or{' '}
        <a href={OFFICIAL_LINKS.eServices} target="_blank" rel="noreferrer">QC E-Services</a>.
      </p>
      <h2>Where do the budget figures come from?</h2>
      <p>
        All budget amounts come live from the{' '}
        <a href="https://budget.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov.ph Budget API</a> —
        the same data behind budget.bettergov.ph and the{' '}
        <a href={BUDGET_PORTAL_URL} target="_blank" rel="noreferrer">Quezon City budget portal</a>. This
        site has no database of its own; figures are fetched as published in the 2027 NEP and House
        Bill 10858, and enacted budgets 2020–2026.
      </p>
      <h2>Why do the NEP and the House bill totals differ?</h2>
      <p>
        They are two versions of one budget: the NEP is the President&apos;s proposal, the House bill is
        Congress&apos;s version. We compare them line by line and never add them together. A project found
        in only one version is a candidate to check — not a confirmed insertion or deletion.
      </p>
      <h2>What does a dash (—) mean?</h2>
      <p>It means that document has no such line. It never means zero pesos.</p>
      <h2>Where do the service guides and news come from?</h2>
      <p>
        Guides and news articles are synced from the official Quezon City Government website
        (quezoncity.gov.ph) into this portal, so you can read them here without leaving the site.
        Each guide shows its source link and last-updated date from the city site. Budget figures
        are fetched live from the BetterGov.ph Budget API.
      </p>
      <h2>How do you avoid simply repeating the city government?</h2>
      <p>
        Mirrored city content is labeled <strong>“LGU-published”</strong> on the page itself:
        requirements, program descriptions, and achievement claims are the city government&apos;s
        own statements, presented here for readability without endorsement and without independent
        verification. Accountability records come from national sources instead — Commission on
        Audit opinions and reports, the DILG Full Disclosure Policy Portal, COMELEC election
        results (including defeated candidates), PSA census/PSGC figures, DBM salary schedules,
        BIR data, PhilGEPS awards, and the BetterGov.ph Budget API. Where only the LGU publishes a
        figure (for example, barangay registry counts), the page says so. Corrections with an
        authoritative source link are welcome via GitHub.
      </p>
      <h2>Is everything free for public use?</h2>
      <p>
        Yes — this is a transparency portal in all of its existence: no account, no paywall, no ads,
        no tracking (see the Privacy Policy). Reading, searching, and downloading the data tables
        (CSV buttons on the Procurement, BIR Taxes, Elections, and Former Officials pages) are free
        for public reuse. Please attribute the original source named on each page (e.g., COMELEC,
        COA, BIR, BetterGov.ph APIs, quezoncity.gov.ph for LGU-published text). The portal&apos;s own
        code is MIT-licensed (see the repository LICENSE); government records themselves belong to
        the publishing agency. Personal data is minimized: only public office contacts and
        publicly released records (e.g., SALN figures or redacted Ombudsman copies) are shown —
        never private home addresses or documents obtained outside public release.
      </p>
      <h2>How much does this portal cost?</h2>
      <p>
        Nothing to the public: it is volunteer-run and free to access — cost to the people of Quezon
        City is ₱0. If you support the work, you can support the maintainer through the link in the
        footer.
      </p>
      <h2>How do I report a problem or suggest a correction?</h2>
      <p>
        For city services and concerns, contact the city directly (see the Contact page, or dial QC
        Helpline 122). For this portal itself — wrong or outdated information, broken pages,
        datasets to add, verified records, or change requests — use the{' '}
        <Link to="/feedback">Send a Correction or Dataset</Link> page — public GitHub forms for
        ordinary submissions, or a direct email to the maintainer (
        <a href={`mailto:${MAINTAINER_EMAIL}`}>{MAINTAINER_EMAIL}</a>) when the matter is
        confidential. Submissions are checked against the cited source before anything is
        changed.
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
    { to: '/services', label: 'Services' },
    { to: '/bir', label: 'BIR Taxes in Quezon City (RDO finder, deadlines, calculators, zonal values)' },
    { to: '/government/former-officials', label: 'Former Officials — Documented Cases (court/Ombudsman records)' },
    { to: '/public-notices', label: 'Public Notices' },
    { to: '/government', label: 'Government' },
    { to: '/budget', label: 'Budget & Transparency' },
    { to: '/statistics', label: 'Statistics' },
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
