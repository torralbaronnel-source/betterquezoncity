import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternal, IconMail, IconPhone, IconSearch } from '../components/icons';
import { BIR_COMMON_FORMS, BIR_ESERVICES, BIR_OFFICIAL_LINKS } from '../data/bir-content';
import { BARANGAY_NAMES, BARANGAY_RDO, BIR_RDOS, RR7A_OFFICE, barangaySearchText } from '../data/bir-rdos';
import { BIR_QC_PSGC_ANNUAL } from '../data/bir-psgc';
import { formatPhp } from '../lib/api';
import { downloadCsv } from '../lib/csv';
import {
  annualIncomeTax,
  annualTotalMillion,
  compareSelfEmployed,
  formatDeadlineDate,
  loadBirCollections,
  upcomingDeadlines,
  withholdingTax,
  type BirCategory,
  type PayrollPeriod,
} from '../lib/birTax';
import { loadZonalPayload, type QcZonalRow } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

function telHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function parseAmount(s: string): number {
  const v = Number(s.replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(v) && v > 0 ? v : 0;
}

const peso = (n: number) => formatPhp(Math.round(n * 100) / 100);

/* ------------------------------- A. RDO finder ------------------------------- */

function RdoFinder() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const all = useMemo(
    () =>
      Object.entries(BARANGAY_NAMES)
        .map(([slug, name]) => ({ slug, name, rdo: BARANGAY_RDO[slug] }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );
  const matches = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return [];
    const tokens = q.split(' ').filter(Boolean);
    return all
      .filter((b) => {
        const hay = normalizeSearch(barangaySearchText(b.slug, b.name));
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 10);
  }, [query, all]);
  const chosen = selected ? all.find((b) => b.slug === selected) : undefined;
  const chosenRdo = chosen ? BIR_RDOS.find((r) => r.code === chosen.rdo) : undefined;
  const chosenCount = chosenRdo
    ? all.filter((b) => b.rdo === chosenRdo.code).length
    : 0;

  return (
    <section aria-labelledby="rdo-finder-heading">
      <h2 id="rdo-finder-heading" className="page-h2">Find your Revenue District Office (RDO)</h2>
      <p className="page-lede">
        Quezon City is covered by four BIR district offices under Revenue Region No. 7A. Your RDO is
        set by your residence or head-office address (printed on Form 2303) — search your barangay
        to find the office, its phones, and its Client Support Section e-mail.
      </p>
      <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor="bir-barangay-search">
          Search barangay to find its BIR RDO
        </label>
        <span className="finder-icon finder-icon-dark" aria-hidden="true">
          <IconSearch size={20} />
        </span>
        <input
          id="bir-barangay-search"
          className="input toolbar-input"
          type="search"
          placeholder="Type your barangay — try “Commonwealth”, “Cubao area”, “Sikatuna”…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
        />
      </form>

      {query.trim() && !selected && (
        <div className="chip-row" role="listbox" aria-label="Matching barangays">
          {matches.length === 0 && <p className="stat-note">No barangay matches — try fewer words.</p>}
          {matches.map((b) => (
            <button
              key={b.slug}
              type="button"
              className="chip-btn"
              aria-selected="false"
              onClick={() => setSelected(b.slug)}
            >
              {b.name} · RDO {b.rdo}
            </button>
          ))}
        </div>
      )}

      {chosen && chosenRdo && (
        <div className="chart-card" aria-live="polite">
          <p className="card-office">Barangay {chosen.name}</p>
          <h3 style={{ margin: '0.25rem 0 0.5rem' }}>
            BIR RDO No. {chosenRdo.code} — {chosenRdo.name}
          </h3>
          <p>
            {chosenRdo.address}
            <br />
            {chosenRdo.phones.map((p) => (
              <span key={p}>
                <IconPhone size={14} aria-hidden="true" />{' '}
                <a href={telHref(p)}>{p}</a>
                {'  '}
              </span>
            ))}
            <br />
            <IconMail size={14} aria-hidden="true" />{' '}
            <a href={`mailto:${chosenRdo.email}`}>{chosenRdo.email}</a>
          </p>
          <p className="stat-note">
            This office covers {chosenCount} QC barangays (RAO No. 4-2019). Confirm your exact RDO in
            ORUS or on your Form 2303 before filing. Regional office: {RR7A_OFFICE.name},{' '}
            {RR7A_OFFICE.address} ({RR7A_OFFICE.phones.join(' / ')}).{' '}
            <Link to={`/government/barangay/${chosen.slug}`}>View the {chosen.name} barangay profile</Link>.
          </p>
        </div>
      )}

      <div className="cards">
        {BIR_RDOS.map((r) => {
          const count = all.filter((b) => b.rdo === r.code).length;
          return (
            <article key={r.code} className="card">
              <p className="card-office">RDO No. {r.code} · {count} barangays</p>
              <h3>{r.name}</h3>
              <p className="card-desc">
                {r.address}
                <br />
                {r.phones.join(' · ')}
                <br />
                <a href={`mailto:${r.email}`}>{r.email}</a>
              </p>
            </article>
          );
        })}
      </div>
      <p className="stat-note">
        Jurisdiction lists: BIR Revenue Administrative Order No. 4-2019. Addresses/telephones: BIR
        Citizen’s Charter 2024 directory. General BIR concerns: (02) 8538-3200 · contact_us@bir.gov.ph.
      </p>
    </section>
  );
}

/* ------------------------------ B. Deadlines ------------------------------ */

const DEADLINE_CATEGORIES: Array<'All' | BirCategory> = [
  'All',
  'Employees',
  'Self-employed & professionals',
  'Employers & businesses',
  'Property & one-time',
];

function DeadlineCalendar() {
  const [category, setCategory] = useState<(typeof DEADLINE_CATEGORIES)[number]>('All');
  const [shown, setShown] = useState(15);
  const all = useMemo(() => upcomingDeadlines(new Date(), 14), []);
  const filtered = useMemo(
    () => (category === 'All' ? all : all.filter((d) => d.category === category)),
    [all, category],
  );
  const visible = filtered.slice(0, shown);

  return (
    <section aria-labelledby="deadlines-heading">
      <h2 id="deadlines-heading" className="page-h2">Tax deadline calendar</h2>
      <p className="page-lede">
        Recurring deadlines for calendar-year taxpayers, generated from the standard NIRC due dates
        in the BIR Interactive Tax Calendar. Weekend due dates are moved to the next working day;
        holidays, eFPS group schedules, and extension circulars can move them further — the{' '}
        <a href={BIR_OFFICIAL_LINKS.taxReminder} target="_blank" rel="noreferrer">
          BIR Tax Reminder <IconExternal size={14} />
        </a>{' '}
        is authoritative.
      </p>
      <div className="chip-row" role="group" aria-label="Filter deadlines by taxpayer type">
        {DEADLINE_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="chip-btn"
            aria-pressed={category === c}
            onClick={() => {
              setCategory(c);
              setShown(15);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="result-count" aria-live="polite">
        {filtered.length} upcoming deadlines · showing {visible.length}
      </p>
      <ul className="deadline-list">
        {visible.map((d, i) => (
          <li key={`${d.standardIso}-${d.form}-${i}`} className="deadline-item">
            <span className="deadline-date">
              {new Intl.DateTimeFormat('en-PH', { month: 'short' }).format(d.date)}{' '}
              {d.date.getDate()}
            </span>
            <span>
              <strong>{d.form}</strong> — {d.title}
              <br />
              <span className="stat-note">
                {d.who} · due {formatDeadlineDate(d.date)}
                {d.moved ? ` (standard date ${d.standardIso} fell on a weekend)` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {filtered.length > shown && (
        <button type="button" className="btn btn-outline" onClick={() => setShown((s) => s + 15)}>
          Show more deadlines
        </button>
      )}
      <p className="stat-note">
        Property/ONETT taxes are transaction-based (e.g., capital gains tax within 30 days of sale;
        estate tax within one year from death) — see the eONETT guide below. Late filing/payment
        carries surcharges and interest under the NIRC.
      </p>
    </section>
  );
}

/* --------------------- B2. Tax season readiness --------------------- */

type TaxpayerKind = 'employee' | 'freelancer' | 'sole-proprietor' | 'corporation' | 'employer';

interface SeasonGuide {
  label: string;
  category: BirCategory;
  intro: string;
  closeSteps: string[];
  documents: string[];
}

const SEASON_GUIDES: Record<TaxpayerKind, SeasonGuide> = {
  employee: {
    label: 'Employee',
    category: 'Employees',
    intro: 'Kung sahod lang ang kita mo, kadalasan hindi ikaw ang magfa-file ng annual return. Ang employer ang magco-compute ng buwis na nabawas sa buong taon at magbibigay sa iyo ng Form 2316 — parang yearly na resibo ng sahod at buwis. Trabaho mo: basahin at i-check ito.',
    closeSteps: [
      'Bago mag-January 31, kunin ang Form 2316 sa employer mo. I-match ito sa payslips mo: buong sahod (gross), tax-free na benepisyo, kaltas na SSS/GSIS, PhilHealth, Pag-IBIG, at buwis na nabawas — dapat tugma lahat sa taon.',
      '“Substituted filing” means employer mo na ang nag-file para sa iyo. Pasok ka lang kung sahod lang ang kita mo, iisang employer, at kumpleto ang signed na 2316 mo. Hindi ito applicable kung nag-resign ka mid-year, nagpalit ng trabaho, o may iba pang kita (side job, negosyo, paupahan).',
      'Kung ikaw ang mag-file (Form 1700 kung sahod lang; Form 1701 kung may halo pang ibang kita), mag-file at magbayad bago o sa April 15 sa eBIRForms/eFPS — dalhin ang signed na kopya ng 2316 mo.',
      'Itago ang kopya ng 2316 at payslips kasama ang tax records mo. Ang records ay iniingatan ng limang taon (Sec. 235 ng Tax Code, binago ng EOPT Act).',
    ],
    documents: [
      'Form 2316 — isang kopya sa iyo, isang kopya sa employer (signed)',
      'Payslips kada buwan o summary ng sahod sa buong taon',
      'Resibo/sertipiko ng iba pang kita, kung meron (para sa may halo pang kita)',
      'Kopya ng return noong nakaraang taon, kung ikaw ang mag-file',
    ],
  },
  freelancer: {
    label: 'Freelancer / professional',
    category: 'Self-employed & professionals',
    intro: 'Ang babayaran mo sa April ay galing sa dalawang bagay: ang nabawas nang buwis ng clients mo (Form 2307 — parang resibo na may nabawas na buwis sa kinita mo) at ang binayad mo nang quarterly. Ayusin ito habang sariwa pa ang December.',
    closeSteps: [
      'Ilagay sa listahan lahat ng clients mo ngayong taon at i-match sa Form 2307 na natanggap mo. May kulang na 2307? Humingi ng duplicate sa client bago matapos ang taon — hindi na sa April.',
      'I-match ang kabuuang nabawas na nasa 2307s sa na-credit mo sa quarterly returns mo (1701Q). Ang hindi pag-match ang madalas na dahilan ng sulat mula sa BIR.',
      'Ayusin ang resibo ng gastos mo by category. Pumili nang maaga: itemized (lahat ng totoong gastos may resibo) o OSD — 40% automatic na bawas sa kita kahit walang resibo. Huwag sa April mag-decide; alam mo na dapat mula sa quarterly figures mo.',
      'Ang 8% option (fixed na 8% buwis sa kita lampas ₱250,000) — kung pinili mo ito, dapat sa first-quarter return pa lang ng taon nailagay. Hindi ito pwedeng piliin nang paurong sa April. Kung papalapit na sa ₱3,000,000 ang kita mo, i-check kung kailangan nang magpa-VAT.',
      'Mag-file ng annual return (1701/1701A) at magbayad bago o sa April 15 — bawas na ang quarterly payments mo at ang 2307 withholding.',
    ],
    documents: [
      'Form 2307 mula sa lahat ng clients (na-match na sa resibo/listahan ng kita mo)',
      'Listahan ng professional fees o sales book mo',
      'Mga resibo ng gastos (kung itemized ka) o computation ng OSD/8%',
      'Kopya ng quarterly returns + payment confirmations (1701Q, 2551Q/2550Q kung applicable)',
    ],
  },
  'sole-proprietor': {
    label: 'Sole proprietor / negosyo mo',
    category: 'Self-employed & professionals',
    intro: 'Kung calendar year ka (January–December ang taon ng negosyo mo), nagsasara ang libro ng December 31. Ang bilang ng stocks, ang utang ng customers sa iyo, at ang sales/purchases books ang magdidikta ng VAT o percentage tax at ng annual return mo.',
    closeSteps: [
      'Cut-off (pagsasara ng taon): i-record lahat ng benta, bili, at gastos ng taon sa tamang panahon. Ang January documents ay sa susunod na taon na.',
      'Bilangin ang stocks (physical count): signed count sheets, imbestigahan ang kulang/sobra, at i-match sa inventory book bago magsara.',
      'I-match sa libro: bank statements, utang ng customers sa iyo (receivables — kung sino ang may utang at gaano na katagal), utang mo sa iba (payables), at loans. Ihiwalay ang personal na kuha/gastos sa negosyo.',
      'Year-end adjustments (mga inaayos bago isara): depreciation (unti-unting nababawasan ang value ng equipment), prepaid na renta/kuryente (bayad na pero hindi pa nagamit), accrued na sahod (trabaho na ng empleyado pero hindi pa napasahod), at anumang bayarin na hindi pa na-record.',
      'I-match ang sales at purchases books mo sa quarterly VAT (2550Q) o percentage tax (2551Q) na na-file na, at bantayan ang ₱3,000,000 na limit ng VAT registration.',
      'Ihanda ang libro para sa audit/filing: journals at ledgers updated hanggang Dec 31; audited financial statements (report na sine-certify ng CPA) at attachments kung required sa taxpayer class mo — ipapasa via eAFS sa loob ng panahon na iaanunsyo ng BIR pagkatapos ng April return.',
      'I-register nang maaga ang books ng susunod na taon sa ORUS (may January deadlines ang loose-leaf binding at computerized books — i-check ang current ORUS schedule).',
    ],
    documents: [
      'Sales book (libro ng benta), purchases book (libro ng bili), disbursements journal (libro ng gastos/binayaran), general ledger (pangkalahatang libro — ‘yung nakarehistro)',
      'Count sheets ng stocks at inventory book',
      'Bank statements + reconciliations, listahan ng utang ng customers at utang mo',
      'Form 2307s na natanggap at na-issue; kopya ng quarterly returns + payment proofs',
      'Audited financial statements + schedules (kung required), eAFS acknowledgment pagkatapos mag-file',
    ],
  },
  corporation: {
    label: 'Corporation / partnership',
    category: 'Employers & businesses',
    intro: 'Ang April crunch, January problem pala: audit, withholding lists, at attachments sa BIR/SEC — lahat nakapila sa closing entries ng libro.',
    closeSteps: [
      'Kumuha ng auditor bago matapos ang taon at isara ang libro by kalagitnaan ng January — ang audit at audited-FS attachments ang pinakamahabang oras sa proseso.',
      'Tapusin ang year-end adjustments: depreciation, accruals/prepayments, inventory count kung meron, at balanse sa may-ari o kaanaks na company kung meron.',
      'Ayusin ang withholding: 2307s na natanggap at na-issue, expanded withholding sa suppliers (buwis na binawas mo sa bayad mo sa kanila), at ang alphalists (listahan ng mga taong binawasan ng buwis) — 1604-C/F due January 31; 1604-E sa March 1.',
      'Compute ang regular corporate income tax at i-check kung pasok sa Minimum Corporate Income Tax (MCIT — minimum na buwis ng corporation kahit lugi; i-confirm sa CPA/BIR kung paano ito applicable sa inyo). I-credit ang quarterly payments (1702Q) at withholding sa annual return (1702 series, due April 15 kung calendar year).',
      'Ihanda at ipasa ang audited financial statements: sa BIR eAFS sa loob ng panahon na iaanunsyo pagkatapos ng annual return (mga nakaraang taon: mga 15 araw), at sa SEC ayon sa staggered schedule nila per classification ng company.',
      'Itago ang books at records ng limang taon mula sa filing deadline (Sec. 235, binago ng EOPT Act RA 11976) — dapat available kung i-examine ng BIR.',
    ],
    documents: [
      'Audited financial statements + auditor’s report at schedules',
      'General ledger (pangkalahatang libro), subsidiary ledgers (libro bawat account, hal. bawat customer/supplier), bank reconciliations (pag-match ng bank statement sa libro), aging ng utang (listahan kung gaano na katagal ang utang ng customer o utang mo)',
      'Withholding certificates (2307 issued/received) at alphalists (1604-C/E/F)',
      'Quarterly returns + payment confirmations (1702Q, 2550Q, 1601 series)',
      'SEC filings (GIS — General Information Sheet, at financial statement submissions) at eAFS acknowledgment',
    ],
  },
  employer: {
    label: 'Employer (nagwa-withhold ng buwis)',
    category: 'Employers & businesses',
    intro: 'Ang employers ang may hawak ng January deadlines: compute ang buwis ng empleyado sa buong taon, ibigay ang 2316s, at i-file ang lists na tutugma sa i-claim ng empleyado.',
    closeSteps: [
      'I-annualize ang withholding ng empleyado sa katatapos lang na taon (compute ng buwis sa buong taon, hindi kada buwang hiwalay) at i-match ang listahan ng sahod (payroll records) sa monthly remittances (buwanang bayad sa BIR, Form 1601-C) na na-file na.',
      'Ibigay ang Form 2316 ng bawat empleyado bago o sa January 31; kolektahin ang signed duplicates para sa substituted filing (ang employer na ang nag-file para sa empleyado; due dulo ng February per BIR calendar — i-verify sa Tax Reminder).',
      'I-file ang annual information returns kasama ng alphalists (listahan ng mga binawasan ng buwis): 1604-C/F sa January 31 at 1604-E sa March 1 — para tumugma ang claim ng empleyado/payee sa file mo.',
      'Ibigay ang Form 2307 sa mga binayaran mo (suppliers, professionals) sa January 20 para sa nakaraang taon, at i-match sa expanded withholding remittances mo (0619-E/1601-EQ).',
      'Hulihin ang anumang nakaligtaang monthly/quarterly remittance (bayad sa BIR) bago mag-file ng annuals — may penalty ang bawat late return, at ang hindi pag-match ng alphalist ay lumalabas bilang deficiency (kulang na buwis) ng empleyado.',
    ],
    documents: [
      'Payroll registers at annualized withholding computations',
      'Signed Form 2316 copies (empleyado + employer duplicate)',
      'Alphalists para sa 1604-C/F at 1604-E; kopya ng 2307s na na-issue',
      'Payment proofs ng monthly/quarterly remittances (1601-C, 0619-E/F, 1601-EQ/FQ)',
    ],
  },
};

function SeasonReadiness() {
  const [kind, setKind] = useState<TaxpayerKind>('sole-proprietor');
  const guide = SEASON_GUIDES[kind];
  const nextDeadlines = useMemo(
    () => upcomingDeadlines(new Date(), 14).filter((d) => d.category === guide.category).slice(0, 5),
    [guide.category],
  );

  const downloadChecklist = () => {
    const lines = [
      `QC TAX SEASON CHECKLIST — ${guide.label.toUpperCase()} (pagsasara ng libro, calendar year)`,
      'Source: Better Quezon City BIR guide (deadlines ayon sa NIRC/BIR Tax Calendar; i-verify sa BIR Tax Reminder bago mag-file).',
      '',
      guide.intro,
      '',
      'MGA HAKBANG SA PAGSASARA NG LIBRO',
      ...guide.closeSteps.map((s, i) => `${i + 1}. ${s}`),
      '',
      'MGA DOKUMENTONG KAKAILANGANIN',
      ...guide.documents.map((d) => `- ${d}`),
      '',
      'MGA SUSUNOD MONG DEADLINE',
      ...nextDeadlines.map((d) => `- ${formatDeadlineDate(d.date)} — ${d.form}: ${d.title}`),
      '',
      'Ingatan ang libro at records ng limang taon (Sec. 235 ng Tax Code, binago ng EOPT Act). Mag-file at magbayad lang sa opisyal na BIR channels (eFPS/eBIRForms/ePay).',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qc-tax-season-checklist-${kind}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section aria-labelledby="season-heading">
      <h2 id="season-heading" className="page-h2">Tax season na — ayusin at isara ang libro</h2>
      <p className="page-lede">
        Iisang season lang ang December hanggang April: kung malinis mong isasara ang libro sa December–January,
        ang April annual return ay pag-aayos na lang ng papel — hindi paghuhukay. Pumili ng uri mo bilang taxpayer
        para makita ang checklist, mga dokumentong kakailanganin, at mga susunod mong deadline mula sa calendar sa itaas.
      </p>

      <div className="chip-row" role="group" aria-label="Pumili ng taxpayer type">
        {(Object.keys(SEASON_GUIDES) as TaxpayerKind[]).map((k) => (
          <button
            key={k}
            type="button"
            className="chip-btn"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
          >
            {SEASON_GUIDES[k].label}
          </button>
        ))}
      </div>

      <div className="chart-card">
        <h3>{guide.label}: checklist sa pagsasara ng libro</h3>
        <p>{guide.intro}</p>
        <ol className="rules-list numbered-list">
          {guide.closeSteps.map((s) => (
            <li key={s.slice(0, 48)}>{s}</li>
          ))}
        </ol>
        <h3 style={{ marginTop: '1.25rem' }}>Mga dokumentong kakailanganin</h3>
        <ul className="rules-list">
          {guide.documents.map((d) => (
            <li key={d.slice(0, 48)}>{d}</li>
          ))}
        </ul>
        <h3 style={{ marginTop: '1.25rem' }}>Mga susunod mong deadline</h3>
        {nextDeadlines.length ? (
          <ul className="rules-list">
            {nextDeadlines.map((d, i) => (
              <li key={`${d.standardIso}-${d.form}-${i}`}>
                <strong>{formatDeadlineDate(d.date)}</strong> — {d.form}: {d.title}
                {d.moved ? <span className="stat-note"> (natapat sa weekend ang regular na petsa)</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="stat-note">Wala pang deadline ng ganitong uri sa susunod na 14 na buwan — tingnan ang buong calendar sa itaas.</p>
        )}
        <button type="button" className="btn btn-outline" onClick={downloadChecklist}>
          I-download ang checklist (.txt) — para sa bookkeeper o CPA mo
        </button>
        <p className="stat-note">
          Ang deadlines dito ay sumusunod sa regular na petsa ng Tax Code (NIRC) sa BIR Interactive Tax Calendar.
          Kung weekend ang petsa, lilipat sa susunod na working day; puwede pang gumalaw dahil sa holidays o extension —
          ang BIR Tax Reminder ang masusunod. Ang annual returns ay sa eFPS kung enrolled ka, o sa offline eBIRForms
          kung hindi, ayon sa RMC No. 20-2026; ang audited financial statements ay ipinapasa sa eAFS sa loob ng panahong
          iaanunsyo ng BIR pagkatapos ng April filing (mga nakaraang taon: mga 15 araw), at ang SEC submissions ay
          ayon sa staggered schedule ng SEC. Gabay lang ito at hindi tax advice — i-confirm ang classification mo
          (audit threshold, fiscal year, eFPS mandate) sa RDO mo o sa CPA.
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- C. Calculators ----------------------------- */

function AmountField({
  id,
  label,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return (
    <div className="bir-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="input"
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="stat-note">{hint}</span>}
    </div>
  );
}

const ANNUAL_TABLE: Array<[string, string]> = [
  ['Not over ₱250,000', '0%'],
  ['₱250,000 – ₱400,000', '15% of excess over ₱250,000'],
  ['₱400,000 – ₱800,000', '₱22,500 + 20% of excess over ₱400,000'],
  ['₱800,000 – ₱2,000,000', '₱102,500 + 25% of excess over ₱800,000'],
  ['₱2,000,000 – ₱8,000,000', '₱402,500 + 30% of excess over ₱2,000,000'],
  ['Over ₱8,000,000', '₱2,202,500 + 35% of excess over ₱8,000,000'],
];

function Calculators() {
  const [taxableIncome, setTaxableIncome] = useState('');
  const [grossSales, setGrossSales] = useState('');
  const [period, setPeriod] = useState<PayrollPeriod>('monthly');
  const [pay, setPay] = useState('');

  const income = parseAmount(taxableIncome);
  const incomeTax = annualIncomeTax(income);
  const comparison = compareSelfEmployed(parseAmount(grossSales));
  const withheld = withholdingTax(period, parseAmount(pay));

  return (
    <section aria-labelledby="calculators-heading">
      <h2 id="calculators-heading" className="page-h2">Tax calculators (estimates)</h2>
      <p className="page-lede">
        Quick estimates from the official TRAIN tables (RR No. 8-2018; RR No. 11-2018 Annex E).
        Nothing you type leaves your browser. For filing, use BIR’s own tools and forms — these
        results are guidance only, not tax advice.
      </p>

      <div className="bir-calc-grid">
        <div className="chart-card">
          <h3>Annual income tax — graduated rates (2023 onwards)</h3>
          <AmountField
            id="calc-annual"
            label="Annual taxable income (₱)"
            value={taxableIncome}
            onChange={setTaxableIncome}
            hint="Taxable income after deductions/exemptions — e.g., for purely compensation earners, gross less non-taxable benefits and mandatory contributions."
          />
          <p aria-live="polite">
            Income tax due: <strong>{income > 0 ? peso(incomeTax) : '—'}</strong>
            {income > 0 && (
              <>
                {' '}
                (≈ {(incomeTax / income * 100).toFixed(1)}% effective rate)
              </>
            )}
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Sec. 24(A)(2)(a) schedule, 2023 onwards</caption>
              <tbody>
                {ANNUAL_TABLE.map(([range, due]) => (
                  <tr key={range}>
                    <th scope="row">{range}</th>
                    <td>{due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="chart-card">
          <h3>Withholding tax on compensation (per payslip)</h3>
          <div className="bir-field">
            <label htmlFor="calc-period">Payroll period</label>
            <select
              id="calc-period"
              className="input"
              value={period}
              onChange={(e) => setPeriod(e.target.value as PayrollPeriod)}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="semi-monthly">Semi-monthly (15/30)</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <AmountField
            id="calc-pay"
            label="Taxable compensation for the period (₱)"
            value={pay}
            onChange={setPay}
            hint="Net of mandatory contributions (SSS/GSIS, PhilHealth, Pag-IBIG) and non-taxable benefits/de minimis allowances."
          />
          <p aria-live="polite">
            Estimated withholding tax: <strong>{parseAmount(pay) > 0 ? peso(withheld) : '—'}</strong>
          </p>
          <p className="stat-note">
            Simplified: supplementary pay, multiple employers, and minimum-wage-earner rules change
            the result.{' '}
            <a href={BIR_OFFICIAL_LINKS.wtCalculator} target="_blank" rel="noreferrer">
              Use BIR’s official withholding tax calculator <IconExternal size={14} />
            </a>
            .
          </p>
        </div>

        <div className="chart-card">
          <h3>Freelancers & sole proprietors: 8% vs graduated + OSD</h3>
          <AmountField
            id="calc-self"
            label="Annual gross sales / receipts (₱)"
            value={grossSales}
            onChange={setGrossSales}
            hint="Pure self-employment income, non-VAT. Mixed earners (with salary) tax salary at graduated rates separately."
          />
          {parseAmount(grossSales) > 0 && (
            <div className="table-wrap" aria-live="polite">
              <table className="data-table">
                <caption>Estimated annual tax under each option</caption>
                <thead>
                  <tr>
                    <th scope="col">Option</th>
                    <th scope="col">Estimated tax</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">8% option (over ₱250,000){comparison.eligible8 ? '' : ' — not available over ₱3M'}</th>
                    <td>{comparison.eligible8 ? peso(comparison.tax8) : '—'}</td>
                  </tr>
                  <tr>
                    <th scope="row">Graduated + 40% OSD + 3% percentage tax</th>
                    <td>{peso(comparison.graduatedTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          <p className="stat-note">
            The 8% option replaces both graduated income tax and the 3% percentage tax, but must be
            elected in the first-quarter return (or Form 1901/1905 update) and is unavailable once
            gross sales exceed the ₱3,000,000 VAT threshold or if VAT-registered (RR No. 8-2018;
            threshold is CPI-adjusted every three years under the EOPT Act — verify the current
            amount with BIR).{' '}
            <a href={BIR_OFFICIAL_LINKS.rr8Digest} target="_blank" rel="noreferrer">
              RR No. 8-2018 digest <IconExternal size={14} />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------- D. Forms & eServices ------------------------- */

function FormsAndEServices() {
  const [q, setQ] = useState('');
  const forms = useMemo(() => {
    const needle = normalizeSearch(q);
    if (!needle) return BIR_COMMON_FORMS;
    return BIR_COMMON_FORMS.filter((f) =>
      normalizeSearch(`${f.form} ${f.title} ${f.who} ${f.when}`).includes(needle),
    );
  }, [q]);

  return (
    <section aria-labelledby="forms-heading">
      <h2 id="forms-heading" className="page-h2">Forms & BIR eServices guide</h2>
      <p className="page-lede">
        What to file, where, and how — explained here; the actual registration, filing, and payment
        always happen on official BIR portals. This site never asks for your TIN credentials.
      </p>

      <h3 className="page-h2" style={{ fontSize: '1.25rem' }}>Online services</h3>
      <div className="cards two-cards">
        {BIR_ESERVICES.map((s) => (
          <article key={s.short} className="card">
            <p className="card-office">{s.short}</p>
            <h3>{s.name}</h3>
            <p className="card-desc">{s.what}</p>
            <ol className="rules-list">
              {s.steps.map((step) => (
                <li key={step.slice(0, 48)}>{step}</li>
              ))}
            </ol>
            <a className="card-link" href={s.url} target="_blank" rel="noreferrer">
              Open on bir.gov.ph <IconExternal size={16} />
            </a>
          </article>
        ))}
      </div>

      <h3 className="page-h2" style={{ fontSize: '1.25rem' }}>Most-used forms</h3>
      <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor="bir-form-search">
          Search BIR forms
        </label>
        <span className="finder-icon finder-icon-dark" aria-hidden="true">
          <IconSearch size={20} />
        </span>
        <input
          id="bir-form-search"
          className="input toolbar-input"
          type="search"
          placeholder="Search forms — try “1701”, “withholding”, “estate”…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </form>
      <div className="table-wrap">
        <table className="data-table">
          <caption>{forms.length} commonly used BIR forms — download PDFs from the BIR Forms library</caption>
          <thead>
            <tr>
              <th scope="col">Form</th>
              <th scope="col">Title</th>
              <th scope="col">Who files</th>
              <th scope="col">When</th>
            </tr>
          </thead>
          <tbody>
            {forms.map((f) => (
              <tr key={f.form + f.title}>
                <th scope="row">{f.form}</th>
                <td>{f.title}</td>
                <td>{f.who}</td>
                <td>{f.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="stat-note">
        <a href={BIR_OFFICIAL_LINKS.forms} target="_blank" rel="noreferrer">
          BIR Forms library (official PDFs) <IconExternal size={14} />
        </a>{' '}
        · Always confirm you have the latest form revision inside eBIRForms/ORUS before using a
        downloaded PDF.
      </p>
    </section>
  );
}

/* --------------------------- E. QC collections --------------------------- */

function BirCollections() {
  const data = useAsync(loadBirCollections);
  const years = data.data?.years ?? [];
  const max = Math.max(...years.map(annualTotalMillion), 1);
  const latest = years[years.length - 1];
  const latestMax = Math.max(...(latest?.monthlyMillionPhp ?? [1]), 1);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <section aria-labelledby="collections-heading">
      <h2 id="collections-heading" className="page-h2">BIR collections credited to Quezon City</h2>
      <p className="page-lede">
        Monthly national taxes collected under the Quezon City collection district, 2020–2024 —
        from the Bureau of Internal Revenue via the BetterGov.ph Open Data Portal.{' '}
        <strong>These are not income of the Quezon City LGU</strong> and include taxes of QC-based
        taxpayers across all tax types.
      </p>
      {data.loading && <p aria-busy="true">Loading BIR collections…</p>}
      {data.data && (
        <>
          <div className="chart-card">
            {years.map((y) => {
              const total = annualTotalMillion(y);
              return (
                <div key={y.year} className="bar-row">
                  <span className="bar-label">{y.year}</span>
                  <span className="bar-track" aria-hidden="true">
                    <span className="bar-fill bar-nep" style={{ width: `${(total / max) * 100}%` }} />
                  </span>
                  <span className="bar-value">₱{(total / 1000).toFixed(1)}B</span>
                </div>
              );
            })}
            <p className="stat-note">
              Annual totals (₱ millions in source data). {data.data.live
                ? 'Loaded live from the BetterGov.ph Open Data API (dataset 20).'
                : 'Showing the committed snapshot (live API unreachable right now).'}{' '}
              <a href={BIR_OFFICIAL_LINKS.collections} target="_blank" rel="noreferrer">
                Dataset 20 <IconExternal size={14} />
              </a>{' '}
              ·{' '}
              <a href={BIR_OFFICIAL_LINKS.collectionsPsgc} target="_blank" rel="noreferrer">
                BIR regional/provincial collections (dataset 8) <IconExternal size={14} />
              </a>
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadCsv(
                  'qc-bir-collections-2020-2024.csv',
                  ['year', 'month', 'amount_million_php'],
                  years.flatMap((y) =>
                    y.monthlyMillionPhp.map((v, i) => [
                      y.year,
                      ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
                      v,
                    ]),
                  ),
                )
              }
            >
              Download collections (CSV) — free for public reuse with source attribution
            </button>
          </div>
          {latest && (
            <div className="chart-card">
              <h3>Monthly pattern, {latest.year} (₱M)</h3>
              {latest.monthlyMillionPhp.map((v, i) => (
                <div key={monthNames[i]} className="bar-row">
                  <span className="bar-label">{monthNames[i]}</span>
                  <span className="bar-track" aria-hidden="true">
                    <span className="bar-fill bar-house" style={{ width: `${(v / latestMax) * 100}%` }} />
                  </span>
                  <span className="bar-value">{v.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</span>
                </div>
              ))}
              <p className="stat-note">
                Spikes around quarterly/annual filing months (April, October) are normal. Large
                Taxpayers Service collections are reported separately at national level and are not
                in the city row.
              </p>
            </div>
          )}
          <div className="chart-card">
            <h3>Long view 2005–2024 (BIR PSGC annual series)</h3>
            <p className="stat-note">
              Annual collections credited to Quezon City, 2005–2024 (₱ millions), from BIR&apos;s
              PSGC regional/provincial series via BetterGov Open Data dataset 8. The 2020–2024
              annual totals match the monthly series above to within ₱0.01M rounding — same BIR
              source, two vintages.
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <caption>QC BIR collections by year, 2005–2024 (₱ millions)</caption>
                <tbody>
                  {BIR_QC_PSGC_ANNUAL.map((y) => (
                    <tr key={y.year}>
                      <th scope="row">{y.year}</th>
                      <td>{y.amountMillionPhp.toLocaleString('en-PH')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                downloadCsv(
                  'qc-bir-collections-psgc-2005-2024.csv',
                  ['year', 'amount_million_php'],
                  BIR_QC_PSGC_ANNUAL.map((y) => [y.year, y.amountMillionPhp]),
                )
              }
            >
              Download PSGC annual series (CSV)
            </button>
          </div>
        </>
      )}
    </section>
  );
}

/* ---------------------------- F. Zonal values ---------------------------- */

const ZONAL_DO: Record<number, string> = {
  28: 'DO 037-2024',
  38: 'DO 033-2024',
  39: 'DO 007-2024',
  40: 'DO 035-2024',
};
const ZONAL_EFFECTIVITY: Record<number, string> = {
  28: '1 May 2024',
  38: '11 Apr 2024',
  39: '17 Feb 2024',
  40: '19 Apr 2024',
};
const ZONAL_CLASSES = ['RR', 'CR', 'RC', 'CC', 'PS', 'I', 'X', 'GL', 'GP', 'A', 'CL', 'APD'];

function ZonalLookup() {
  const data = useAsync(loadZonalPayload);
  const items = data.data?.items ?? [];
  const [brgy, setBrgy] = useState('');
  const [streetQ, setStreetQ] = useState('');
  const [cls, setCls] = useState('');
  const [area, setArea] = useState('');
  const [price, setPrice] = useState('');
  const [picked, setPicked] = useState<QcZonalRow | null>(null);

  const groups = useMemo(() => {
    const map = new Map<string, { bn: string; r: number }>();
    for (const it of items) {
      if (!map.has(it.bn)) map.set(it.bn, { bn: it.bn, r: it.r });
    }
    return [...map.values()].sort((a, b) => a.bn.localeCompare(b.bn));
  }, [items]);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(streetQ);
    return items.filter(
      (it) =>
        (!brgy || it.bn === brgy) &&
        (!cls || it.c === cls) &&
        (!needle || normalizeSearch(`${it.s} ${it.v}`).includes(needle)),
    );
  }, [items, brgy, cls, streetQ]);
  const visible = filtered.slice(0, 100);

  const areaSqm = parseAmount(area);
  const sellingPrice = parseAmount(price);
  const zonalBasis = picked ? picked.z * areaSqm : 0;
  const taxBasis = Math.max(zonalBasis, sellingPrice);
  const cgt = taxBasis * 0.06;
  const dst = taxBasis * 0.015;

  return (
    <section aria-labelledby="zonal-heading">
      <h2 id="zonal-heading" className="page-h2">BIR zonal values — Quezon City (2024 schedules)</h2>
      <p className="page-lede">
        The BIR minimum ₱/sqm values used to compute capital gains tax and documentary stamp tax on
        property sales/transfers. Search by barangay, street/subdivision/condominium, or class.
        Extracted from the current 2024 Department Order schedules of RDOs 28, 38, 39, and 40
        (official files via bir.gov.ph/zonal-values); older revisions are excluded.
      </p>
      {data.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Loading zonal values">
          <span className="visually-hidden">Loading zonal values…</span>
        </div>
      )}
      {data.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>Zonal values unavailable right now.</strong> {data.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={data.retry}>
            Try again
          </button>
        </div>
      )}
      {data.data && (
        <>
          <p className="result-count" aria-live="polite">
            {filtered.length.toLocaleString('en-PH')} schedule rows match
            {brgy ? ` in ${brgy}` : ' in Quezon City'} · showing {visible.length}
          </p>
          <div className="bir-calc-grid bir-zonal-controls">
            <div className="bir-field">
              <label htmlFor="zonal-brgy">Barangay (schedule group)</label>
              <select id="zonal-brgy" className="input" value={brgy} onChange={(e) => setBrgy(e.target.value)}>
                <option value="">All Quezon City barangays</option>
                {groups.map((g) => (
                  <option key={g.bn} value={g.bn}>
                    {g.bn} (RDO {g.r})
                  </option>
                ))}
              </select>
            </div>
            <div className="bir-field">
              <label htmlFor="zonal-class">Classification</label>
              <select id="zonal-class" className="input" value={cls} onChange={(e) => setCls(e.target.value)}>
                <option value="">All classes</option>
                {ZONAL_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="bir-field">
              <label htmlFor="zonal-street">Street / subdivision / condo</label>
              <input
                id="zonal-street"
                className="input"
                type="search"
                placeholder="e.g. Quirino Highway, Amaia, Maginhawa…"
                value={streetQ}
                onChange={(e) => setStreetQ(e.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            style={{ marginBottom: '1rem' }}
            onClick={() =>
              downloadCsv(
                'qc-zonal-values-filtered.csv',
                ['rdo', 'barangay_group', 'street_subdivision_condominium', 'vicinity', 'classification', 'zonal_php_per_sqm', 'department_order'],
                filtered.map((it) => [it.r, it.bn, it.s, it.v, it.c, it.z, ZONAL_DO[it.r] ?? '']),
              )
            }
          >
            Download filtered zonal rows (CSV) — free for public reuse with attribution to BIR
          </button>
          <div className="table-wrap">
            <table className="data-table">
              <caption>2024 zonal values (₱ per square meter) — verify against the official RDO schedule before paying</caption>
              <thead>
                <tr>
                  <th scope="col">Barangay</th>
                  <th scope="col">Street / subdivision / condominium</th>
                  <th scope="col">Vicinity</th>
                  <th scope="col">Class</th>
                  <th scope="col">₱/sqm</th>
                  <th scope="col">Schedule</th>
                  <th scope="col">Estimate</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((it, i) => (
                  <tr key={`${it.bn}-${it.s}-${it.c}-${i}`}>
                    <th scope="row">{it.bn}</th>
                    <td>{it.s}</td>
                    <td>{it.v || '—'}</td>
                    <td>{it.c}</td>
                    <td>{it.z.toLocaleString('en-PH')}</td>
                    <td>
                      RDO {it.r} · {ZONAL_DO[it.r] ?? ''}
                    </td>
                    <td>
                      <button type="button" className="linklike" onClick={() => setPicked(it)}>
                        Use row
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={7}>No rows match — clear the street search or pick another barangay/class.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="chart-card" aria-live="polite">
            <h3>Transfer-tax estimator (capital-asset sale only)</h3>
            {picked ? (
              <p>
                Using: <strong>{picked.s}</strong>, {picked.bn} ({picked.c}) —{' '}
                <strong>₱{picked.z.toLocaleString('en-PH')}/sqm</strong> ({ZONAL_DO[picked.r]}, eff.{' '}
                {ZONAL_EFFECTIVITY[picked.r]}).
              </p>
            ) : (
              <p className="stat-note">Pick “Use row” on a schedule row to estimate from its zonal value.</p>
            )}
            <div className="bir-calc-grid">
              <AmountField id="zonal-area" label="Lot / floor area (sqm)" value={area} onChange={setArea} />
              <AmountField
                id="zonal-price"
                label="Gross selling price (₱, optional)"
                value={price}
                onChange={setPrice}
                hint="Tax base = higher of selling price, assessor FMV, and zonal value."
              />
            </div>
            {picked && areaSqm > 0 && (
              <p>
                Zonal basis: <strong>{peso(zonalBasis)}</strong> · Taxable basis:{' '}
                <strong>{peso(taxBasis)}</strong> · Est. capital gains tax (6%):{' '}
                <strong>{peso(cgt)}</strong> · Est. documentary stamp tax (1.5%):{' '}
                <strong>{peso(dst)}</strong> · Combined:{' '}
                <strong>{peso(cgt + dst)}</strong>{' '}
                <span className="stat-note">
                  (plus creditable withholding/VAT if the property is an ordinary asset, and QC
                  transfer tax — process via eONETT at the jurisdictional RDO.)
                </span>
              </p>
            )}
            <p className="stat-note">
              Classes: RR residential · CR commercial · RC/CC residential/commercial condominium ·
              PS parking slot · I industrial · X institutional · GL government land · GP general
              purposes · A agricultural · CL cemetery · APD area for priority development. Escopa
              I–IV share one combined schedule in DO 035-2024. Official schedules:{' '}
              <a href={BIR_OFFICIAL_LINKS.zonal} target="_blank" rel="noreferrer">
                bir.gov.ph/zonal-values <IconExternal size={14} />
              </a>
              . Note: under RA 12001, approved LGU Schedules of Market Values replace zonal values
              as they are issued — confirm the currently applicable basis with the RDO/assessor.
            </p>
          </div>
        </>
      )}
    </section>
  );
}

/* --------------------------------- Page --------------------------------- */

export function BirPage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Services · Taxes</p>
        <h1>BIR Taxes in Quezon City</h1>
        <p className="page-lede">
          Which BIR office covers your barangay, when taxes are due, what the rates are, which forms
          to use, how much tax is collected in QC, and the zonal value of a property — explained
          inside this portal from official BIR sources. This is <strong>not</strong> a BIR website:
          registration, filing, and payment happen only on official BIR portals linked below.
        </p>
        <nav className="chip-row" aria-label="Sections on this page">
          <a className="chip-btn" href="#rdo-finder-heading">RDO finder</a>
          <a className="chip-btn" href="#deadlines-heading">Deadlines</a>
          <a className="chip-btn" href="#season-heading">Maghanda sa tax season</a>
          <a className="chip-btn" href="#calculators-heading">Calculators</a>
          <a className="chip-btn" href="#forms-heading">Forms & eServices</a>
          <a className="chip-btn" href="#collections-heading">QC collections</a>
          <a className="chip-btn" href="#zonal-heading">Zonal values</a>
        </nav>

        <RdoFinder />
        <DeadlineCalendar />
        <SeasonReadiness />
        <Calculators />
        <FormsAndEServices />
        <BirCollections />
        <ZonalLookup />

        <h2 className="page-h2">Sources & notes</h2>
        <ul className="rules-list">
          <li>
            RDO jurisdictions: BIR Revenue Administrative Order No. 4-2019 (
            <a href={BIR_OFFICIAL_LINKS.rao2019} target="_blank" rel="noreferrer">PDF</a>); RDO
            directory: BIR Citizen’s Charter 2024 (
            <a href={BIR_OFFICIAL_LINKS.citizenCharter} target="_blank" rel="noreferrer">PDF</a>).
          </li>
          <li>
            Deadlines: BIR Interactive Tax Calendar announced by RMC No. 110-2025 (
            <a href={BIR_OFFICIAL_LINKS.rmc110Digest} target="_blank" rel="noreferrer">digest</a>),
            verified in the{' '}
            <a href={BIR_OFFICIAL_LINKS.taxReminder} target="_blank" rel="noreferrer">BIR Tax Reminder</a>.
            Rates: RR No. 8-2018 (
            <a href={BIR_OFFICIAL_LINKS.rr8Digest} target="_blank" rel="noreferrer">digest</a>) and
            RR No. 11-2018 Annex E (
            <a href={BIR_OFFICIAL_LINKS.rr11AnnexE} target="_blank" rel="noreferrer">table</a>).
          </li>
          <li>
            Collections: BetterGov.ph Open Data Portal API — dataset 20 (BIR Tax Collection Data){' '}
            <a href={BIR_OFFICIAL_LINKS.collections} target="_blank" rel="noreferrer">data.bettergov.ph/datasets/20</a>{' '}
            and dataset 8 (BIR Regional Collection Statistics). Amounts are as published by BIR.
          </li>
          <li>
            Zonal values: BIR 2024 Department Orders (RDO 28 DO 037-2024; RDO 38 DO 033-2024; RDO 39
            DO 007-2024; RDO 40 DO 035-2024) from{' '}
            <a href={BIR_OFFICIAL_LINKS.zonal} target="_blank" rel="noreferrer">bir.gov.ph/zonal-values</a>{' '}
            (BetterGov Open Data dataset 17). Superseded schedule revisions in the same workbooks
            are excluded; rows with “NOTE” values or ₱0 are skipped.
          </li>
          <li>
            The BIR API Marketplace (api.bir.gov.ph) offers TIN/taxpayer APIs to authorized users
            only (NDA + API agreement required) — this public portal deliberately does not integrate
            them and never collects taxpayer credentials or TINs.
          </li>
        </ul>
      </div>
    </div>
  );
}
