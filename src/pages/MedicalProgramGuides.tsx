import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { safeHref } from '../lib/url';
import type { ReactNode } from 'react';

/**
 * Per-program medical assistance guides (portal-owned Services entries).
 * Each program has its own process, so each gets its own guide page under
 * /services/<slug>, categorized Health + Assistance. Content verified
 * against official pages (Dec 2026) — see sources notes on each page.
 * The combined overview lives at /services/medical-assistance
 * (see MedicalAssistance.tsx).
 */

const OFFICIAL = {
  dswdAicsFaq: 'https://aics.dswd.gov.ph/about-us/faqs/',
  pcsoMap: 'https://www.pcso.gov.ph/ProgramsAndServices/CAD/MedicalAccessProgram.aspx',
  pcsoOnline: 'https://onlinemap.pcso.gov.ph/',
} as const;

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="rules-list numbered-list">
      {items.map((s) => (
        <li key={s.slice(0, 48)}>{s}</li>
      ))}
    </ol>
  );
}

function ProgramShell({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div className="page">
      <div className="container">
        <p>
          <Link to="/services/medical-assistance" className="back-link">
            ← Medical assistance guide
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">Services · Medical Assistance</p>
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
        <div className="chart-card">
          {children}
          <p className="stat-note" style={{ marginTop: '1.25rem' }}>
            May anomaly sa proseso? Tingnan ang{' '}
            <Link to="/services/medical-assistance#sumbong">Saan magsumbong</Link> sa overview guide.
            {' · '}
            <Link to="/services/medical-assistance">Saan unang pupunta? (lahat ng programs)</Link>
            {' · '}
            <Link to="/services">All service guides</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function MaifipGuide() {
  return (
    <ProgramShell
      title="DOH MAIFIP: medical assistance sa ospital"
      lede="Department of Health. Ito ang assistance na karaniwang inaasikaso sa loob mismo ng ospital sa pamamagitan ng Medical Social Service."
    >
      <Steps
        items={[
          'Pumunta sa Medical Social Service ng ospital. Hanapin ang Medical Social Worker o ang Malasakit Center kung mayroon ang ospital.',
          'Humingi ng medical assistance assessment at sabihing gusto ninyong mag-apply sa ilalim ng MAIFIP (Medical Assistance for Indigent and Financially Incapacitated Patients).',
          'Kunin ang hospital documents — karaniwang kailangan ang Clinical Abstract, Statement of Account, prescription, o laboratory request, depende sa assistance.',
          'Social worker assessment: susuriin ang financial capacity, medical necessity, at eligibility ng pasyente (dito inilalabas ang Certificate of Eligibility/Indigency).',
          'Evaluation at approval: kapag qualified, ipoproseso ang assistance ayon sa available funds at hospital arrangement.',
          'Hospital billing application: kung approved, ipapakita ang kaukulang authorization o guarantee document sa billing section.',
        ]}
      />
      <p className="stat-note">
        <strong>Tip:</strong> Kung nasa government hospital ang pasyente, itanong agad kung may
        Malasakit Center. Maaari nitong pagsamahin ang pag-asikaso ng assistance mula sa DOH,
        DSWD, PCSO at PhilHealth sa iisang lugar. Ang MAIFIP ay pangunahing para sa DOH hospitals
        at participating facilities — kumpirmahin sa hospital social worker ang kasalukuyang
        proseso at available funds.
      </p>
    </ProgramShell>
  );
}

export function AicsGuide() {
  return (
    <ProgramShell
      title="DSWD AICS: medical assistance"
      lede="Department of Social Welfare and Development. Puwedeng mag-apply kahit hindi taga-Quezon City, basta pasok sa assessment at requirements."
    >
      <Steps
        items={[
          'Kumuha ng medical documents sa ospital: Clinical Abstract o Medical Certificate, at ang latest Statement of Account (para sa hospital bill).',
          'Pumunta sa pinakamalapit na DSWD Field Office / SWAD / satellite office (para sa NCR, itanong ang kasalukuyang AICS processing site at schedule sa DSWD Field Office NCR).',
          'Magpa-interview at assessment: iinterbyuhin ang pasyente o representative tungkol sa krisis, kita, kakayahang magbayad, at hinihinging assistance.',
          'Ipasa ang requirements: valid ID, medical documents, hospital bill, at iba pang supporting documents (orihinal o certified true copy).',
          'Hintayin ang evaluation: susuriin ng social worker kung qualified at kung magkano ang maaaring ibigay (base sa assessment at rekomendasyon ng social worker).',
          'Kunin ang approved assistance: depende sa proseso, maaaring ibigay ang guarantee letter o ibang assistance instrument na gagamitin sa hospital billing.',
        ]}
      />
      <p className="stat-note">
        <strong>Importanteng tandaan:</strong> Kapag ₱10,000 pataas ang assistance na hinihingi,
        kinakailangan ang Social Case Study Report mula sa C/LSWDO, Medical Social Service ng
        ospital, o rehistradong social worker. Kumpirmahin sa processing office ang eksaktong
        requirements para sa kasalukuyang transaction. Dalas ng availment (ayon sa DSWD FAQ):
        hospital bill — isang beses kada confinement; gamot at laboratory — isang beses kada
        tatlong buwan. Official FAQ:{' '}
        <a href={safeHref(OFFICIAL.dswdAicsFaq)} target="_blank" rel="noreferrer">
          DSWD AICS FAQs <IconExternal size={14} />
        </a>
      </p>
    </ProgramShell>
  );
}

export function PcsoGuide() {
  return (
    <ProgramShell
      title="PCSO Medical Assistance Program (MAP): online application"
      lede="Philippine Charity Sweepstakes Office. May online application system ang PCSO, kaya hindi kinakailangang magsimula sa personal na pagpunta sa branch."
    >
      <Steps
        items={[
          'Mag-register sa PCSO website: piliin ang E-Services → Online MAP Application, punan ang personal information at email, at i-validate ang registration sa pamamagitan ng email.',
          'Mag-login gamit ang OTP: ilagay ang pangalan, birthday, at email, pagkatapos ay ilagay ang one-time password na ipapadala sa email.',
          'Piliin ang Partner Health Facility (PHF) kung saan naka-confine o nagpapagamot ang pasyente; piliin din ang lungsod at nature of request (confinement, gamot, dialysis, laboratory, atbp.).',
          'Kumuha ng queue number (Get Queuing Number), pagkatapos ay i-upload ang requirements bilang PDF scans (max 2MB bawat file) at i-submit ang application. Maagang mag-apply — ang online system ay nagbubukas ng umaga at nagsasara pag puno na ang quota ng araw; kung hindi umabot, ulitin kinabukasan.',
          'Ihanda ang requirements: MAP Application Form, ID ng pasyente, Medical Abstract o Medical Certificate, at Hospital Bill/Statement of Account (o quotation, depende sa klase ng assistance). May additional documents depende sa uri.',
          'Hintayin ang evaluation at approval ng PCSO (karaniwang may email notification sa status ng application).',
          'Ibigay ang Guarantee Letter sa ospital: kapag approved, ang PCSO Guarantee Letter ay naka-address sa Partner Health Facility at ginagamit ayon sa approved assistance; dalhin din ang printed MAP form.',
        ]}
      />
      <p className="stat-note">
        <strong>Importanteng tandaan:</strong> Kung discharged na ang pasyente, maaaring
        kailanganin ang notarized Promissory Note na pirmado ng pasyente o authorized
        representative at kinikilala ng ospital. Official application:{' '}
        <a href={safeHref(OFFICIAL.pcsoMap)} target="_blank" rel="noreferrer">
          PCSO Medical Assistance Program <IconExternal size={14} />
        </a>{' '}
        · Online portal:{' '}
        <a href={safeHref(OFFICIAL.pcsoOnline)} target="_blank" rel="noreferrer">
          onlinemap.pcso.gov.ph <IconExternal size={14} />
        </a>
      </p>
    </ProgramShell>
  );
}
