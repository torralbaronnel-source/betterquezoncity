import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';
import { safeHref } from '../lib/url';

/**
 * /pwd-verification — helper page for business owners/cashiers verifying
 * PWD ID cards against the DOH Philippine Registry for Persons with
 * Disability (PRPWD) ID Verification page.
 *
 * The DOH page cannot be embedded (X-Frame-Options: SAMEORIGIN) or queried
 * cross-origin (no CORS headers; Cloudflare bot protection), and this portal
 * is frontend-only by design (no backend/proxy). So the tool instead opens
 * the official DOH verification page in a new tab, optionally with the ID
 * number pre-filled in the query (the DOH form itself is a GET form). The
 * ID is never stored, logged, or sent anywhere by this portal — it goes
 * only from the visitor's browser to pwd.doh.gov.ph.
 */

const DOH_VERIFY_BASE = 'https://pwd.doh.gov.ph/tbl_pwd_id_verificationlist.php';

function openDohVerification(pwdId: string): void {
  const params = new URLSearchParams({
    cmd: 'search',
    t: 'tbl_pwd_id_verification',
    x_pwd_id_number: pwdId,
    btnsubmit: 'Search',
  });
  window.open(`${DOH_VERIFY_BASE}?${params.toString()}`, '_blank', 'noopener,noreferrer');
}

export function PwdVerificationPage() {
  const [pwdId, setPwdId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = pwdId.trim().replace(/\s+/g, '');
    if (!value) {
      setError('Ilagay muna ang ID number na nakasulat sa PWD card.');
      return;
    }
    setError(null);
    openDohVerification(value);
    setPwdId(''); // do not keep the ID on screen longer than needed
  };

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services · Business</p>
        <h1>I-verify ang PWD ID</h1>
        <p className="page-lede">
          Para sa business owners at cashiers: i-check kung tunay at tugma ang PWD ID card na
          ipinipresenta para sa discount, gamit ang official <strong>DOH Philippine Registry for
          Persons with Disability (PRPWD)</strong> ID Verification. Ang verification ay
          ginagawa sa DOH page mismo — magbubukas ito sa bagong tab. Ang ID number ay hindi
          iniimbak o ipinapadala ng portal na ito kahit saan.
        </p>

        <section aria-labelledby="pwd-tool-h">
          <h2 id="pwd-tool-h" className="page-h2">Verification tool</h2>
          <div className="chart-card">
            <form onSubmit={onSubmit}>
              <label htmlFor="pwd-id-input">
                <strong>ID Number sa PWD card</strong>
              </label>
              <p id="pwd-id-hint" className="stat-note" style={{ marginTop: '0.25rem' }}>
                I-type nang eksakto ayon sa card (kasama ang dashes). Format ng DOH: RR-PPMM-BBB-NNNNNNN
                — kung 5 digits lang ang sequential number sa card, subukan munang lagyan ng “00” sa unahan
                ng sequential part (hal. 05-001-0000001).
              </p>
              <div className="toolbar" style={{ marginTop: '0.5rem' }}>
                <input
                  id="pwd-id-input"
                  className="input toolbar-input"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-describedby="pwd-id-hint"
                  aria-invalid={error ? true : undefined}
                  style={{ minHeight: '3.5rem', fontSize: '1.125rem' }}
                  placeholder="Hal. 05-001-0000001"
                  value={pwdId}
                  onChange={(e) => setPwdId(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ minHeight: '3.5rem', fontSize: '1.05rem' }}>
                  I-verify sa DOH ↗
                </button>
                <a
                  className="btn btn-outline"
                  style={{ minHeight: '3.5rem', display: 'inline-flex', alignItems: 'center' }}
                  href={DOH_VERIFY_BASE}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buksan ang DOH page <IconExternal size={14} />
                </a>
              </div>
            </form>
            {error && (
              <p role="alert" className="stat-note">
                {error}
              </p>
            )}
            <p className="stat-note">
              Paano ito gumagana: ang button ay magbubukas ng DOH ID Verification page na may
              naka-prefill nang ID number mula sa input mo. Doon mismo lalabas ang resulta ng DOH.
              Kung ayaw mong ilagay ang ID dito, pindutin ang “Buksan ang DOH page” at i-type ang ID
              number doon. Huwag i-bookmark o i-share ang pre-filled link — ang ID number ay nasa URL.
            </p>
          </div>
        </section>

        <section aria-labelledby="pwd-how-h">
          <h2 id="pwd-how-h" className="page-h2">Paano basahin ang resulta</h2>
          <div className="chart-card">
            <ol className="rules-list numbered-list">
              <li>
                <strong>Magpaalam muna.</strong> Sabihin sa cardholder na ibe-verify ang ID sa DOH
                registry — sa presensiya niya, at huwag kunin o i-photocopy ang card para lang
                i-verify.
              </li>
              <li>
                <strong>Ilagay ang ID number eksakto ayon sa card</strong> (kasama ang dashes kung
                mayroon), pagkatapos ay buksan ang DOH verification sa button sa itaas.
              </li>
              <li>
                <strong>Ikumpara ang resulta sa card.</strong> Masked ang pangalan sa resulta ng DOH
                (hal. “C*******”), kaya i-match ang mga natitirang letra/petsa ng kapanganakan/sex sa
                card at sa taong kaharap. Basahin din ang <strong>PWD ID Status</strong> — kung may
                nakalagay na “Died” na petsa, hindi na ito magagamit ng ibang tao.
              </li>
              <li>
                <strong>“No records found”?</strong> Hindi ito ibig sabihin na peke ang card. Ayon sa
                DOH: maaaring hindi pa na-upload ng issuing LGU ang record, o mali ang format ng ID
                number na na-type. I-check muna ang digits at format (kasama ang “00” trick para sa
                5-digit sequential numbers), tapos makipag-ugnayan sa <strong>PDAO ng LGU na
                nag-issue</strong> — sila ang makakapag-confirm kung naka-register na ang ID sa DOH
                registry o kung paano ito ilalagay nang tama.
              </li>
            </ol>
          </div>
        </section>

        <section aria-labelledby="pwd-privacy-h">
          <h2 id="pwd-privacy-h" className="page-h2">Privacy at maayos na practice</h2>
          <div className="chart-card">
            <ul className="rules-list">
              <li>Ang PWD ID number ay personal identifier at ang disability status ay sensitive information — i-verify lang sa mismong transaction at sa presensiya ng cardholder.</li>
              <li>Huwag i-record, i-photocopy, o i-screenshot ang ID number at resulta maliban kung talagang kailangan ng inyong records para sa discount reporting — at itago ito nang secure.</li>
              <li>Huwag ipadala ang ID number sa chat, email, o social media. Ang verification tool na ito ay hindi nagse-save ng anumang inilalagay mo.</li>
              <li>Ang tool na ito ay gabay lang at hindi ito ang DOH, BIR, o DTI — ang official verification ay nasa DOH page, at ang discount rules ay ayon sa batas at sa inyong manager/accountant.</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="pwd-fallback-h">
          <h2 id="pwd-fallback-h" className="page-h2">Kung hindi ma-access ang DOH site</h2>
          <div className="chart-card">
            <p>
              Ang DOH verification page ay maaaring mabagal o maharangan sa ilang network. Hindi mo
              kailangang pumunta sa DOH para lang mag-verify — puwede ring tumawag o bumisita sa
              issuing office:
            </p>
            <ul className="rules-list">
              <li>
                <strong>QC PDAO (Persons with Disability Affairs Office):</strong> (02) 8988-4242
                locals 8123 / 7809, PDAO@quezoncity.gov.ph — Ground Floor, Community Center, QC Hall
                Compound, Diliman; may PDAO desks din sa District Action Offices (walk-in PWD ID
                registration/verification services).
              </li>
              <li>
                <strong>Hindi QC ang nag-issue ng card?</strong> Ang PDAO/MSWDO ng LGU na nag-issue —
                sila ang nagre-register ng PWDs sa DOH registry at makakapag-confirm ng format at
                registration status (ayon sa DOH).
              </li>
              <li>
                <strong>Mahalagang malaman:</strong> Ayon sa DOH, wala itong inilabas na memorandum na
                nag-uutos sa establishments na i-validate muna sa registry bago bigyan ng PWD
                discount. Ang registry check ay tool laban sa pekeng IDs — ang kawalan ng record ay
                hindi nangangahulugang invalid ang card (tulad ng nakalagay sa itaas).
              </li>
            </ul>
          </div>
        </section>

        <h2 className="page-h2">Mga source at notes</h2>
        <ul className="rules-list">
          <li>
            Official verification:{' '}
            <a href={DOH_VERIFY_BASE} target="_blank" rel="noreferrer">
              DOH PRPWD ID Verification (pwd.doh.gov.ph) <IconExternal size={14} />
            </a>{' '}
            — Department of Health, Philippine Registry for Persons with Disability.
          </li>
          <li>
            Ang PWD ID ay inilalabas ng LGU (MSWDO) ng lugar ng paninirahan at naka-register sa
            national registry ng DOH; ang verification ay laban sa registry na iyon.
          </li>
          <li>
            Bakit hindi naka-embed ang DOH page dito? Hinaharangan ng DOH site ang cross-origin
            fetch at iframe embedding (X-Frame-Options/CORS), at frontend-only ang portal na ito
            kaya walang server proxy. Ang pre-filled new-tab link ang pinakamalapit na magagawa
            nang hindi dumadaan sa amin ang ID number.
          </li>
          <li>
            DOH guidance sa “no records found” at ID format: DOH advisory via{' '}
            <a href={safeHref('https://caro.doh.gov.ph/mahalagang-paalala-para-sa-mga-pwd-id-holders/')} target="_blank" rel="noreferrer">
              DOH CAR — Paalala para sa PWD ID holders <IconExternal size={14} />
            </a>{' '}
            (i-verify ang format, makipag-ugnayan sa PDAO ng issuing LGU).
          </li>
          <li>
            QC PDAO: <a href="https://quezoncity.gov.ph/departments/persons-with-disability-affairs-office/" target="_blank" rel="noreferrer">
              quezoncity.gov.ph — Persons with Disability Affairs Office <IconExternal size={14} />
            </a>{' '}
            ((02) 8988-4242 locals 8123/7809, PDAO@quezoncity.gov.ph).
          </li>
          <li>
            Na-verify ang DOH page behavior noong December 2026 (masked results, “No records found —
            Please proceed to your issuing LGU for assistance”). Kung magbago ang DOH page, ang
            button ay maaaring hindi na mag-prefill — buksan na lang ang DOH page at mano-manong
            i-type ang ID number.
          </li>
          <li>
            Kaugnay: <Link to="/bir">BIR taxes sa QC</Link> · <Link to="/services">All service guides</Link> ·{' '}
            <Link to="/contact">Contact QC Government</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
