import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal } from '../components/icons';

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
              <div className="toolbar" style={{ marginTop: '0.5rem' }}>
                <input
                  id="pwd-id-input"
                  className="input toolbar-input"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="Hal. 05-001-0000001"
                  value={pwdId}
                  onChange={(e) => setPwdId(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  I-verify sa DOH ↗
                </button>
                <a
                  className="btn btn-outline"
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
                <strong>“No records found”?</strong> I-double-check ang digits na tinipa. Kung wala
                pa rin, sabihin nang magalang at i-suggest na ipaayos muna ng cardholder sa issuing
                LGU (MSWDO) ang record — ayon mismo sa mensahe ng DOH: “Please proceed to your issuing
                LGU for assistance.” Huwag i-assume na peke agad ang card.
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
