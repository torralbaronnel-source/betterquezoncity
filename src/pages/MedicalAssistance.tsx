import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { safeHref } from '../lib/url';

/**
 * /medical-assistance — step-by-step guide to the four main medical/financial
 * assistance channels for QC residents (QC SSDD, DOH MAIFIP, DSWD AICS,
 * PCSO MAP). Compiled for this portal from official program pages; program
 * rules, requirements, and available funds change — each section links its
 * official source. Verified Dec 2026 against: quezoncity.gov.ph medical
 * assistance guide (synced in this portal), DSWD AICS FAQ, PCSO MAP page and
 * Citizen's Charter summaries, DOH MAIFIP issuances/pages.
 */

const OFFICIAL = {
  qcEServices: 'https://qceservices.quezoncity.gov.ph/',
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

export function MedicalAssistancePage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services · Medical Assistance</p>
        <h1>Medical assistance: saan unang pupunta?</h1>
        <p className="page-lede">
          Step-by-step ang proseso ng apat na pangunahing financial assistance programs para sa
          medical expenses — kung saan unang pupunta, anong documents ang ipapasa, sino ang
          kakausapin, at paano makukuha ang assistance. Mahalagang distinction: hindi
          pare-pareho ang paraan ng pag-release. May assistance na <strong>Letter of Guarantee
          (LOG)</strong>, may guarantee letter o medical assistance endorsement, at may
          direktang payment arrangement sa hospital.
        </p>
        <nav className="chip-row" aria-label="Sections on this page">
          <a className="chip-btn" href="#qc-ssdd">QC SSDD</a>
          <a className="chip-btn" href="#doh-maifip">DOH MAIFIP</a>
          <a className="chip-btn" href="#dswd-aics">DSWD AICS</a>
          <a className="chip-btn" href="#pcso-map">PCSO MAP</a>
          <a className="chip-btn" href="#workflow">Suggested order</a>
          <a className="chip-btn" href="#malasakit">Malasakit Center</a>
        </nav>

        <section aria-labelledby="qc-ssdd">
          <h2 id="qc-ssdd" className="page-h2">1. QC Medical Assistance — SSDD</h2>
          <p className="page-lede">
            Quezon City Government, para sa qualified QC residents. Eligible ang resident of
            Quezon City na may QCitizen ID, ayon sa official QC guide.
          </p>
          <div className="chart-card">
            <h3>Requirements (karaniwan)</h3>
            <ul className="rules-list">
              <li>QCitizen ID o photocopy ng valid government ID ng pasyente o representative/claimant</li>
              <li>Barangay Certificate of Indigency ng pasyente (validity 3–6 months, orihinal o certified true copy)</li>
              <li>
                Medical Certificate (outpatient) o Clinical Abstract (confined), may kumpletong pangalan,
                pirma, at license number ng attending doctor (issued within 3 months)
              </li>
              <li>
                Para sa gamot/supplies: latest prescription ng doktor; para sa laboratories: laboratory
                request na may price quotation; para sa hospital confinement: hospital Statement of Account
              </li>
              <li>Kung authorized representative: authorization letter na nagsasaad ng relasyon sa pasyente</li>
            </ul>
            <h3 style={{ marginTop: '1.25rem' }}>Process</h3>
            <Steps
              items={[
                'Pumunta sa Information Desk ng District Action Center na malapit sa inyo (o sa SSDD) at sabihing mag-aapply ng medical assistance para sa hospital bill, gamot, laboratory, o procedure.',
                'Ipresenta ang requirements at sumailalim sa intake interview — susuriin ang medical documents, financial situation, at eligibility ng pasyente.',
                'Isumite ang documentary requirements. Sasabihan kayo kung may kulang o kailangang itama.',
                'Kapag approved, bibigyan ng kaukulang assistance document o endorsement ayon sa arrangement ng QC at ng ospital/provider.',
                'Iproseso sa hospital billing: dalhin ang approved document sa billing o cashier ng ospital para ma-apply sa eligible bill.',
              ]}
            />
            <p className="stat-note">
              Buong official guide: <Link to="/services/how-do-i-get-medical-assistance-non-covid">How To Request For Medical Assistance (QC guide)</Link>
              {' · '}Official application: <a href={safeHref(OFFICIAL.qcEServices)} target="_blank" rel="noreferrer">QC E-Services <IconExternal size={14} /></a>
            </p>
          </div>
        </section>

        <section aria-labelledby="doh-maifip">
          <h2 id="doh-maifip" className="page-h2">2. DOH — MAIFIP</h2>
          <p className="page-lede">
            Department of Health. Ito ang assistance na karaniwang inaasikaso sa loob mismo ng
            ospital sa pamamagitan ng Medical Social Service.
          </p>
          <div className="chart-card">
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
              DSWD, PCSO at PhilHealth sa iisang lugar.
            </p>
          </div>
        </section>

        <section aria-labelledby="dswd-aics">
          <h2 id="dswd-aics" className="page-h2">3. DSWD — AICS Medical Assistance</h2>
          <p className="page-lede">
            Department of Social Welfare and Development. Puwedeng mag-apply kahit hindi
            taga-Quezon City, basta pasok sa assessment at requirements.
          </p>
          <div className="chart-card">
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
          </div>
        </section>

        <section aria-labelledby="pcso-map">
          <h2 id="pcso-map" className="page-h2">4. PCSO — Medical Assistance Program (MAP)</h2>
          <p className="page-lede">
            Philippine Charity Sweepstakes Office. May online application system ang PCSO, kaya
            hindi kinakailangang magsimula sa personal na pagpunta sa branch.
          </p>
          <div className="chart-card">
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
          </div>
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

        <h2 className="page-h2">Mga source at notes</h2>
        <ul className="rules-list">
          <li>
            QC SSDD: <Link to="/services/how-do-i-get-medical-assistance-non-covid">official QC guide (LGU-published)</Link>{' '}
            at <a href={safeHref(OFFICIAL.qcEServices)} target="_blank" rel="noreferrer">QC E-Services <IconExternal size={14} /></a>.
          </li>
          <li>
            DSWD AICS:{' '}
            <a href={safeHref(OFFICIAL.dswdAicsFaq)} target="_blank" rel="noreferrer">
              DSWD AICS FAQs <IconExternal size={14} />
            </a>{' '}
            (kasama ang ≥₱10,000 Social Case Study Report rule at availment frequency).
          </li>
          <li>
            PCSO MAP:{' '}
            <a href={safeHref(OFFICIAL.pcsoMap)} target="_blank" rel="noreferrer">
              PCSO Medical Assistance Program <IconExternal size={14} />
            </a>{' '}
            at online portal <a href={safeHref(OFFICIAL.pcsoOnline)} target="_blank" rel="noreferrer">onlinemap.pcso.gov.ph <IconExternal size={14} /></a>.
          </li>
          <li>
            DOH MAIFIP: DOH hospital Medical Social Service / Malasakit Center at DOH regional offices;
            implementing guidelines sa ilalim ng FY2026 GAA (AO 2026-0031).
          </li>
          <li>
            Listahan ng ospital na may Malasakit Center sa QC: PCSO List of Malasakit Centers
            Nationwide (huling complete published list, Nov 2022) — kumpirmahin sa ospital ang
            kasalukuyang status. Addresses/contacts ng government hospitals: <Link to="/services/government-owned-hospitals-in-quezon-city">QC guide (LGU-published)</Link>.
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
