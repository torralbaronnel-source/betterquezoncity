import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { safeHref } from '../lib/url';

/**
 * /services/medical-assistance — overview guide (portal-owned Services
 * entry, see scripts/portal-guides.json). Each program has its own guide:
 * QC SSDD is the synced LGU guide; DOH MAIFIP, DSWD AICS, and PCSO MAP are
 * dedicated portal guides (MedicalProgramGuides.tsx). This page keeps the
 * shared guidance: suggested order of application and the QC hospitals
 * with Malasakit Centers. Verified Dec 2026 against official pages.
 */

const OFFICIAL = {
  qcEServices: 'https://qceservices.quezoncity.gov.ph/',
  dswdAics: 'https://aics.dswd.gov.ph/about-us/faqs/',
  pcsoMap: 'https://www.pcso.gov.ph/ProgramsAndServices/CAD/MedicalAccessProgram.aspx',
} as const;

const COMPLAINTS = [
  {
    title: 'Sa ospital mismo (unang hakbang)',
    body: 'Idulog muna sa Medical Social Service, Malasakit Center desk, Patient Relations, o Billing ng ospital. Humingi ng itemized Statement of Account, kopya ng computation ng PhilHealth deduction at ng assistance, at written explanation kung bakit hindi tugma. Itala ang petsa, oras, at pangalan ng kausap.',
  },
  {
    title: 'QC SSDD assistance',
    body: 'Balikan ang District Action Center o SSDD office kung saan nag-apply; para sa QC government concerns, tumawag sa QC Helpline 122.',
  },
  {
    title: 'DOH MAIFIP at reklamo laban sa ospital',
    body: 'DOH trunkline (02) 8651-7800 o callcenter@doh.gov.ph. Para sa reklamo laban sa ospital/facility (billing abuse, patient rights), ang DOH Health Facilities and Services Regulatory Bureau (HFSRB) ang nag-iimbestiga — hfsrb.doh.gov.ph.',
  },
  {
    title: 'DSWD AICS',
    body: 'Public Assistance and Complaints Desk (PACD) sa CIU/SWAD office kung saan nag-apply, o email ciu.co@dswd.gov.ph. Hotlines: (02) 8962-2813 / (02) 8951-7433, inquiry@dswd.gov.ph.',
  },
  {
    title: 'PCSO MAP / Guarantee Letter',
    body: 'Charity Assistance Department: (02) 8426-3475 / (02) 8366-3328, cad@pcso.gov.ph; NCR Department (02) 8706-6692, ncr@pcso.gov.ph. Puwede rin ang online feedback sa pcso.gov.ph.',
  },
  {
    title: 'PhilHealth billing/coverage anomalies',
    body: 'PhilHealth Action Center hotline (02) 8662-2588 (24/7) o actioncenter@philhealth.gov.ph; kung may PCARES representative sa ospital, doon din puwedeng humingi ng tulong sa bill recomputation.',
  },
  {
    title: 'Kung walang nangyari sa ospital/ahensya',
    body: 'Presidential Complaint Center hotline 8888, ARTA complaints@arta.gov.ph (1-ARTA / 2782), Contact Center ng Bayan 0908-881-6565. Kung may paniningil/kurakot na hinihingi ang kawani, puwedeng magreklamo sa Office of the Ombudsman (ombudsman.gov.ph).',
  },
];

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="rules-list numbered-list">
      {items.map((s) => (
        <li key={s.slice(0, 48)}>{s}</li>
      ))}
    </ol>
  );
}

const PROGRAMS = [
  {
    to: '/services/how-do-i-get-medical-assistance-non-covid',
    office: 'Quezon City Government',
    title: 'QC Medical Assistance — SSDD',
    desc: 'Para sa qualified QC residents (may QCitizen ID): District Action Center intake, requirements, at proseso ng approval.',
  },
  {
    to: '/services/doh-maifip-medical-assistance',
    office: 'Department of Health',
    title: 'DOH MAIFIP',
    desc: 'Inaasikaso sa loob ng ospital sa pamamagitan ng Medical Social Service / Malasakit Center.',
  },
  {
    to: '/services/dswd-aics-medical-assistance',
    office: 'Department of Social Welfare and Development',
    title: 'DSWD AICS Medical Assistance',
    desc: 'Sa DSWD Field Office/SWAD inaasikaso; puwede kahit hindi taga-QC basta pasok sa assessment.',
  },
  {
    to: '/services/pcso-medical-assistance-program',
    office: 'Philippine Charity Sweepstakes Office',
    title: 'PCSO Medical Assistance Program (MAP)',
    desc: 'Online application; Guarantee Letter para sa Partner Health Facility kapag approved.',
  },
];

export function MedicalAssistancePage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services · Medical Assistance</p>
        <h1>Medical assistance: saan unang pupunta?</h1>
        <p className="page-lede">
          Apat na pangunahing financial assistance programs ang tumutulong sa medical expenses,
          at bawat isa ay may sariling proseso — buksan ang guide ng bawat program para sa
          step-by-step, requirements, at official links. Mahalagang distinction: hindi
          pare-pareho ang paraan ng pag-release. May assistance na <strong>Letter of Guarantee
          (LOG)</strong>, may guarantee letter o medical assistance endorsement, at may
          direktang payment arrangement sa hospital.
        </p>
        <nav className="chip-row" aria-label="Sections on this page">
          <a className="chip-btn" href="#programs">Programs</a>
          <a className="chip-btn" href="#workflow">Suggested order</a>
          <a className="chip-btn" href="#malasakit">Malasakit Center</a>
          <a className="chip-btn" href="#sumbong">Saan magsumbong</a>
        </nav>

        <section aria-labelledby="programs">
          <h2 id="programs" className="page-h2">Ang apat na programs</h2>
          <div className="cards">
            {PROGRAMS.map((p) => (
              <Link key={p.to} className="card link-card" to={p.to}>
                <p className="card-office">{p.office}</p>
                <h3>{p.title}</h3>
                <p className="card-desc">{p.desc}</p>
                <span className="card-link">Buksan ang guide</span>
              </Link>
            ))}
          </div>
          <p className="stat-note">
            Official application ng QC:{' '}
            <a href={safeHref(OFFICIAL.qcEServices)} target="_blank" rel="noreferrer">
              QC E-Services <IconExternal size={14} />
            </a>
          </p>
        </section>

        <section aria-labelledby="workflow">
          <h2 id="workflow" className="page-h2">Saan dapat unang pumunta?</h2>
          <p className="page-lede">
            Kung ang pasyente ay kasalukuyang naka-confine, ito ang practical na pagkakasunod-sunod
            na maaari ninyong sundin:
          </p>
          <div className="chart-card">
            <Steps
              items={[
                'Hospital Medical Social Service / Malasakit Center — magpa-assess muna para malaman kung anong assistance ang available sa mismong ospital.',
                'DOH MAIFIP — itanong kung eligible ang pasyente at kung paano makakuha ng medical assistance endorsement o guarantee document.',
                'PCSO MAP — mag-submit ng application para sa karagdagang medical assistance.',
                'DSWD AICS — magpa-assess para sa karagdagang tulong sa natitirang hospital expenses.',
                'QC SSDD — kung QC resident, tingnan din ang eligibility sa sariling medical assistance program ng lungsod.',
              ]}
            />
            <p className="stat-note">
              Hindi ito mandatory order. I-coordinate sa hospital social worker ang applications dahil
              may kanya-kanyang eligibility, available funds, at rules laban sa duplicate coverage ng
              parehong gastos.
            </p>
          </div>
        </section>

        <section aria-labelledby="malasakit">
          <h2 id="malasakit" className="page-h2">Malasakit Center</h2>
          <div className="chart-card">
            <p>
              Kung nasa government hospital kayo, itanong kung may Malasakit Center. Sa ilalim ng
              RA 11463, ito ang one-stop-shop mechanism para sa assistance ng DOH, PhilHealth, PCSO
              at DSWD. Hindi ibig sabihin na awtomatikong approved ang lahat, pero mas madali ang
              coordination dahil may mga kinatawan ng mga ahensiya sa iisang assistance center.
            </p>
            <h3 style={{ marginTop: '1.25rem' }}>Mga ospital sa Quezon City na may Malasakit Center</h3>
            <p className="stat-note">
              Ayon sa PCSO/DOH listahan ng Malasakit Centers, ang mga ospital sa Quezon City na may
              center: East Avenue Medical Center, Lung Center of the Philippines, National
              Children&apos;s Hospital, National Kidney and Transplant Institute, Novaliches District
              Hospital, Philippine Children&apos;s Medical Center, Philippine Heart Center, Philippine
              Orthopedic Center, PNP General Hospital (Camp Crame), Quirino Memorial Medical Center,
              at Veterans Memorial Medical Center. Kumpirmahin sa ospital (Medical Social Service /
              Malasakit desk) ang kasalukuyang operasyon bago bumiyahe — maaaring magbago ang listahan.
            </p>
            <ul className="rules-list">
              <li>
                <strong>DOH / national government hospitals:</strong> East Avenue Medical Center, Lung
                Center of the Philippines, National Children&apos;s Hospital, National Kidney and
                Transplant Institute (NKTI), Philippine Children&apos;s Medical Center (PCMC),
                Philippine Heart Center, Philippine Orthopedic Center, Quirino Memorial Medical
                Center (QMMC), at Veterans Memorial Medical Center — dito karaniwang inaasikaso ang
                DOH MAIFIP sa mismong ospital.
              </li>
              <li>
                <strong>LGU hospital:</strong> Novaliches District Hospital ang nasa listahan bilang
                may Malasakit Center. Ang iba pang QC LGU hospitals (Quezon City General Hospital,
                Rosario Maclang Bautista General Hospital) ay walang nakalistang Malasakit Center —
                itanong sa kanilang Medical Social Service o billing kung paano inaasikaso ang
                assistance.
              </li>
              <li>
                <strong>Private hospitals:</strong> walang Malasakit Center sa private hospitals
                (government hospitals lang ang may center sa ilalim ng RA 11463). Gayunman, puwedeng
                may Medical Social Service/Billing desk para sa endorsements, at ang PCSO Guarantee
                Letter ay magagamit lang kung ang ospital ay Partner Health Facility ng PCSO —
                makikita ito sa dropdown ng PCSO Online MAP. Ang DSWD AICS ay inaasikaso sa DSWD
                Field Office/SWAD, hindi sa ospital mismo.
              </li>
              <li>
                <strong>QC SSDD</strong> ay hindi hospital-based: sa District Action Center o SSDD
                inaasikaso, para sa qualified QC residents.
              </li>
            </ul>
            <p className="stat-note">
              Hindi alam kung aling ospital ang lalapitan? Tingnan ang{' '}
              <Link to="/health-centers">Health Centers Directory</Link> at ang{' '}
              <Link to="/services/government-owned-hospitals-in-quezon-city">government hospitals guide</Link>.
            </p>
          </div>
        </section>

        <section aria-labelledby="sumbong">
          <h2 id="sumbong" className="page-h2">Kung may anomaly sa pagkuha ng assistance</h2>
          <p className="page-lede">
            Kung may paniningil na hindi tugma sa bill, pagtanggi, delay, o anumang irregularidad
            sa pagkuha ng assistance sa ospital, ito ang mga opisyal na channels kung saan
            puwedeng magsumbong. <strong>Hindi ito ang portal na ito</strong> — ang{' '}
            <Link to="/feedback">feedback page</Link> ng Better Quezon City ay para lang sa
            corrections sa portal mismo.
          </p>
          <div className="chart-card">
            <ul className="rules-list">
              {COMPLAINTS.map((c) => (
                <li key={c.title}>
                  <strong>{c.title}.</strong> {c.body}
                </li>
              ))}
            </ul>
            <p className="stat-note">
              Tip sa pagreklamo: dalhin ang itemized Statement of Account, resibo, medical
              abstract/discharge summary, at anumang written explanation ng ospital/ahensya.
              Isama sa sulat ang pangalan ng ospital, petsa ng confinement/transaction, halaga ng
              assistance o guarantee letter, at maikling salaysay ng nangyari.
            </p>
          </div>
        </section>

        <h2 className="page-h2">Mga source at notes</h2>
        <ul className="rules-list">
          <li>
            QC SSDD: <Link to="/services/how-do-i-get-medical-assistance-non-covid">official QC guide (LGU-published)</Link>
            {' '}at <a href={safeHref(OFFICIAL.qcEServices)} target="_blank" rel="noreferrer">QC E-Services <IconExternal size={14} /></a>.
          </li>
          <li>DOH MAIFIP, DSWD AICS, at PCSO MAP: bawat program guide ay may sariling official sources sa ibaba ng page nito.</li>
          <li>
            Listahan ng ospital na may Malasakit Center sa QC: PCSO List of Malasakit Centers
            Nationwide (huling complete published list, Nov 2022) — kumpirmahin sa ospital ang
            kasalukuyang status. Addresses/contacts ng government hospitals: <Link to="/services/government-owned-hospitals-in-quezon-city">QC guide (LGU-published)</Link>.
          </li>
          <li>
            Complaint channels: DSWD Citizen&apos;s Charter (PACD, ciu.co@dswd.gov.ph, hotlines),
            PCSO Citizen&apos;s Charter (Charity Assistance Department, 8888), DOH trunkline/HFSRB,
            PhilHealth Action Center (8662-2588, actioncenter@philhealth.gov.ph), ARTA/PCC 8888 —
            na-verify December 2026; kumpirmahin pa rin sa ahensya bago gamitin.
          </li>
          <li>
            Na-verify laban sa mga official pages na ito noong December 2026. Ang rules, documentary
            requirements, at available funds ay nagbabago — kumpirmahin lagi sa ospital o sa ahensya
            bago bumiyahe o magsumite. Ang gabay na ito ay general information, hindi approval o
            eligibility guarantee.
          </li>
        </ul>
      </div>
    </div>
  );
}
