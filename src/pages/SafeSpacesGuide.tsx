import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';

/**
 * Portal-owned guide: the Anti-Bastos Law (RA 11313, "Safe Spaces Act" /
 * "Bawal Bastos Law"). People know it by its nickname, so the title leads
 * with "Anti-Bastos" and the law number/short title follow as aliases.
 *
 * Content is a plain-language summary of the official law text
 * (RA 11313, approved 17 April 2019, read from lawphil.net Dec 2026) and the
 * PCW primer/IRR. Section references are to the law itself so every claim can
 * be checked. This is general information, not legal advice.
 */

const SOURCES = {
  law: 'https://lawphil.net/statutes/repacts/ra2019/ra_11313_2019.html',
  pcwPrimer:
    'https://fo4b.dswd.gov.ph/wp-content/uploads/2026/05/PCW-Primer-RA11313-Safe-Spaces-Act-2020.pdf',
  irr: 'https://www.ombudsman.gov.ph/GAD/Laws%20and%20Mandates/IRR-of-RA-11313-Safe-Spaces-Act.pdf',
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

export function SafeSpacesGuide() {
  return (
    <div className="page">
      <div className="container">
        <p>
          <Link to="/services" className="back-link">
            ← Lahat ng gabay
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">Serbisyo · Kaligtasan at Karapatan</p>
        <h1>Anti-Bastos Law (RA 11313): ano ang saklaw at ano ang gagawin</h1>
        <p className="page-lede">
          Ang RA 11313 ay kilala rin bilang <strong>“Anti-Bastos”</strong>,{' '}
          <strong>“Bawal Bastos Law”</strong>, o <strong>Safe Spaces Act</strong> (opisyal na
          short title). Pinagbabawal nito ang gender-based sexual harassment sa kalsada at
          pampublikong lugar, online, sa workplace, at sa eskwelahan. Aprubado ito noong 17 Abril
          2019.
        </p>

        <div className="chart-card">
          <h2 className="page-h2">Ano ang saklaw</h2>
          <p>
            <strong>Halos lahat ng pampublikong lugar:</strong> kalsada, sidewalk, eskinita, parke,
            palengke, mall, restawran, terminal, pampublikong sasakyan (jeep, bus, taxi, tricycle,
            ride-hailing), paaralan, at mga opisina ng pamahalaan. Kasama rin ang online at ang
            workplace/eskwelahan.
          </p>
          <p>Sa kalsada at pampublikong lugar, kasama sa ipinagbabawal (Sec. 4):</p>
          <ul className="rules-list">
            <li>Catcalling, wolf-whistling, leering o mapang-asar na titig, panunukso.</li>
            <li>Misogynistic, transphobic, homophobic, at sexist na pananalita o slur.</li>
            <li>Paulit-ulit na komento sa itsura, o pagpilit humingi ng pangalan, detalye, o pupuntahan.</li>
            <li>
              Sekswal na komento o imbitasyon na hindi hinihingi, pampublikong pagmasturbate o
              paglalantad ng ari, groping, at anumang pisikal na paglapit na hindi kagustuhan.
            </li>
            <li>
              <strong>Mahalaga:</strong> bawal ito “regardless of the motive” - hindi kailangan
              patunayang may intensyon ang gumawa, at hindi depensa ang “feeling lang” ng biktima.
            </li>
          </ul>
          <p>
            <strong>Online (Sec. 12):</strong> hindi kagustuhang sekswal na mensahe o komento,
            cyberstalking, pag-upload ng larawan/video nang walang pahintulot, pagpapanggap ng
            pagkatao, at paninirang-puri - pinapangunahan ito ng PNP Anti-Cybercrime Group (Sec. 13).
          </p>
          <p>
            <strong>Workplace at eskwelahan (Sec. 16-25):</strong> may tungkulin ang employer at
            paaralan na magtatag ng committee (hal. CODI) at aksyunan ang reklamo sa loob ng 10 araw.
          </p>
        </div>

        <div className="chart-card" style={{ marginTop: '1rem' }}>
          <h2 className="page-h2">Ano ang gagawin kapag nangyari</h2>
          <Steps
            items={[
              'Lumayo agad sa lugar, kung kaya, at pumunta sa ligtas at abalang lugar.',
              'Kung may pulis, barangay tanod, o security guard na malapit: iulat agad. Sa ilalim ng batas, ASHE enforcers ang dapat tumanggap at puwedeng huliin ang gumawa kung nahuli sa akto, at dapat siyang dalhin sa pinakamalapit na istasyon ng PNP (Sec. 10).',
              'Pumunta sa PNP Women and Children Protection Desk (WCPD) - o kahit anong istasyon - para itala ang insidente at humingi ng kopya ng blotter. Dapat aksyunan ng WCPD ang LAHAT ng reklamong saklaw ng batas na ito (Sec. 32). Hindi dapat tanggihan.',
              'Kung menor de edad: pumunta sa barangay at sa BCPC (Barangay Council for the Protection of Children), at humingi ng kasamang guardian o social worker. Dapat silang tulungan, hindi pabalikin lang sa daan.',
              'Kung online: i-screenshot ang lahat (may petsa at pangalan ng account), huwag burahin ang mensahe, at iulat sa platform at sa PNP Anti-Cybercrime Group (pnpgov.ph / acg.pnp.gov.ph).',
              'Magpamedikal na pagsusuri kung may pisikal na akto (hinawakan, groping) para may medical record.',
              'Humingi ng tulong sa libreng abogado: PAO (Public Attorney’s Office), o CHR (Commission on Human Rights). Sa Quezon City, maaari ring tumawag sa QC Helpline 122 (public assistance) o sa Anti-Sexual Harassment Desk ng barangay o City Hall (kailangan itong itayo sa ilalim ng Sec. 10).',
              'Kung tinanggihan ng pulis o ng desk: ireklamo ang tumanggi - sa IAS ng PNP, sa Office of the Mayor, sa CHR, o sa 8888. Ilaan ang pangalan, petsa, at oras ng kausap.',
            ]}
          />
        </div>

        <div className="chart-card" style={{ marginTop: '1rem' }}>
          <h2 className="page-h2">Ano ang ihahanda</h2>
          <ul className="rules-list">
            <li>
              <strong>Valid ID</strong> (o birth certificate kung menor). Kung wala pang ID, tumanggap pa rin ang WCPD - huwag itong maging dahilan ng pagtanggi.
            </li>
            <li>
              <strong>Salaysay:</strong> kailan at saan nangyari, ano ang ginawa o sinabi, sino ang gumawa (kung kilala o nadescribe), at kung may saksi.
            </li>
            <li>
              <strong>Ebidensya:</strong> screenshot, video, litrato, damit kung may pisikal na akto, at pangalan ng guard/officer na sumagip.
            </li>
            <li>
              <strong>Blotter o record copy</strong> mula sa istasyon o barangay - hingin ito kahit gaano kaliit ang insidente.
            </li>
            <li>
              Para sa menor: <strong>magulang o guardian</strong> kung posible, pero obligasyon ng BCPC at WCPD na tumulong kahit walang kasama.
            </li>
          </ul>
        </div>

        <div className="chart-card" style={{ marginTop: '1rem' }}>
          <h2 className="page-h2">Multa at parusa (Sec. 11, 14, 15)</h2>
          <ul className="rules-list">
            <li>
              <strong>Berbal na harassment</strong> (catcalling, slur, komento): 1st offense ₱1,000 + 12 oras na community service kasama ang Gender Sensitivity Seminar; 2nd: arresto menor (6-10 araw) o ₱3,000; 3rd: arresto menor (11-30 araw) + ₱10,000.
            </li>
            <li>
              <strong>Mahalay na akto</strong> (paglalantad, public masturbation, groping, atbp.): 1st: ₱10,000 + 12 oras na community service; 2nd: arresto menor o ₱15,000; 3rd: arresto mayor (1 buwan) + ₱20,000.
            </li>
            <li>
              <strong>May hawak o pisikal na akto</strong>: 1st: arresto menor o ₱30,000; 2nd: arresto mayor o ₱50,000; 3rd: mas mabigat pa + ₱100,000.
            </li>
            <li>
              <strong>Online harassment:</strong> prision correccional o ₱100,000-₱500,000 (Sec. 14).
            </li>
            <li>
              <strong>Mas mabigat kung ang biktima ay menor de edad</strong> (o senior, PWD, buntis/nagpapasuso) - mas mataas ang parusa (Sec. 15).
            </li>
            <li>Ang LGU ay may kapangyarihang mag-ordinansa ng mas mabigat na parusa (Sec. 30).</li>
          </ul>
        </div>

        <div className="chart-card" style={{ marginTop: '1rem' }}>
          <h2 className="page-h2">Mga karaniwang tanong</h2>
          <ul className="rules-list">
            <li>
              <strong>Kailangan bang may pisikal na nangyari?</strong> Hindi. Ang mga salita, gesture, at pagtugis-tugis ay sakop na.
            </li>
            <li>
              <strong>“Feeling lang daw.”</strong> Walang basehan ito sa batas: ipinagbabawal ang akto “regardless of the motive” (Sec. 4).
            </li>
            <li>
              <strong>Kailangan bang may saksi?</strong> Hindi, pero nakakatulong ang ebidensya at saksi.
            </li>
            <li>
              <strong>Hanggang kailan puwedeng magreklamo?</strong> Berbal: 1 taon; mahalay na akto: 3 taon; may pisikal: 10 taon; online: walang preskripsyon (Sec. 36). Mas maagang magreport, mas malakas ang kaso.
            </li>
            <li>
              <strong>Puwede bang sa barangay lang? </strong> Maaaring magsimula sa barangay, pero para sa krimen, ang WCPD at prosecutors office ang may pangunahing papel - hindi kailangang matapos muna sa barangay.
            </li>
            <li>
              <strong>Anong karapatan ko?</strong> Confidentiality (Sec. 26), counselling (Sec. 28), at posibleng restraining order (Sec. 27).
            </li>
          </ul>
        </div>

        <p className="stat-note" style={{ marginTop: '1.25rem' }}>
          Pinagmulan:{' '}
          <a href={SOURCES.law} target="_blank" rel="noreferrer">
            opisyal na teksto ng RA 11313 <IconExternal size={14} />
          </a>{' '}
          ·{' '}
          <a href={SOURCES.pcwPrimer} target="_blank" rel="noreferrer">
            PCW primer <IconExternal size={14} />
          </a>{' '}
          ·{' '}
          <a href={SOURCES.irr} target="_blank" rel="noreferrer">
            IRR <IconExternal size={14} />
          </a>
          . Ang pahinang ito ay pangkalahatang impormasyon mula sa teksto ng batas - hindi legal
          advice, at hindi ito pumapalit sa abogado o awtoridad. Ang mga numero ng seksyon ay ayon
          sa batas mismo para ma-check ninyo.
        </p>
      </div>
    </div>
  );
}
