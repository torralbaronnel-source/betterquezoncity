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
import { telHref } from '../lib/url';
import { buildIcs, downloadIcs } from '../lib/ics';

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
      <h2 id="rdo-finder-heading" className="page-h2">Hanapin ang RDO (Revenue District Office) mo</h2>
      <p className="page-lede">
        Sakop ang Quezon City ng apat na BIR district offices sa ilalim ng Revenue Region No. 7A. Ang RDO mo
        ay ayon sa tinitirhan mo o head office mo (nakasulat sa Form 2303) — i-search ang barangay mo
        para makita ang opisina, mga telepono, at e-mail ng Client Support Section nito.
      </p>
      <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor="bir-barangay-search">
          I-search ang barangay para mahanap ang BIR RDO nito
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
        <div className="chip-row" role="listbox" aria-label="Mga katugmang barangay">
          {matches.length === 0 && <p className="stat-note">Walang barangay na tumugma — bawasan ang mga salita sa search.</p>}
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
            Sakop ng opisina itong {chosenCount} barangays ng QC (RAO No. 4-2019). I-confirm ang eksaktong RDO mo sa
            ORUS o sa Form 2303 mo bago mag-file. Regional office: {RR7A_OFFICE.name},{' '}
            {RR7A_OFFICE.address} ({RR7A_OFFICE.phones.join(' / ')}).{' '}
            <Link to={`/government/barangay/${chosen.slug}`}>Tingnan ang profile ng Barangay {chosen.name}</Link>.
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
        Mga listahan ng sakop: BIR Revenue Administrative Order No. 4-2019. Addresses/telephone: BIR
        Citizen’s Charter 2024 directory. Para sa pangkalahatang BIR concerns: (02) 8538-3200 · contact_us@bir.gov.ph.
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

const DEADLINE_CATEGORY_LABELS: Record<(typeof DEADLINE_CATEGORIES)[number], string> = {
  All: 'Lahat',
  Employees: 'Mga empleyado',
  'Self-employed & professionals': 'Self-employed at professionals',
  'Employers & businesses': 'Mga employer at negosyo',
  'Property & one-time': 'Ari-arian at one-time',
};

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
      <h2 id="deadlines-heading" className="page-h2">Calendar ng deadline ng buwis</h2>
      <p className="page-lede">
        Mga paulit-ulit na deadline para sa calendar-year taxpayers, mula sa regular na due dates ng NIRC
        sa BIR Interactive Tax Calendar. Kung weekend ang due date, lilipat sa susunod na working day;
        puwede pang gumalaw dahil sa holidays, eFPS group schedules, at extension circulars — ang{' '}
        <a href={BIR_OFFICIAL_LINKS.taxReminder} target="_blank" rel="noreferrer">
          BIR Tax Reminder <IconExternal size={14} />
        </a>{' '}
        ang masusunod.
      </p>
      <div className="chip-row" role="group" aria-label="Salain ang deadlines ayon sa uri ng taxpayer">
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
            {DEADLINE_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>
      <p className="result-count" aria-live="polite">
        {filtered.length} na paparating na deadline · nakikita ang {visible.length}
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
                {d.who} · deadline {formatDeadlineDate(d.date)}
                {d.moved ? ` (natapat sa weekend ang regular na petsa)` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {filtered.length > shown && (
        <button type="button" className="btn btn-outline" onClick={() => setShown((s) => s + 15)}>
          Magpakita pa ng deadlines
        </button>
      )}{' '}
      <button
        type="button"
        className="btn btn-outline"
        onClick={() =>
          downloadIcs(
            'better-quezon-city-bir-deadlines.ics',
            buildIcs(
              filtered.map((d) => ({
                uid: `bir-${d.form.replace(/\W+/g, '')}-${d.standardIso}`,
                date: d.date,
                summary: `${d.form}: ${d.title}`,
                description: `${d.who}. Standard date: ${d.standardIso}${d.moved ? ' (moved to the next working day)' : ''}. Verify with the BIR Tax Reminder: https://www.bir.gov.ph/Tax-Reminder`,
              })),
              'BIR deadlines — Better Quezon City',
            ),
          )
        }
      >
        I-download ang calendar (.ics)
      </button>
      <p className="stat-note">
        Ang Property/ONETT taxes ay per-transaction (hal. capital gains tax sa loob ng 30 araw mula sa benta;
        estate tax sa loob ng isang taon mula sa pagkamatay) — tingnan ang eONETT guide sa ibaba. Ang
        late na filing/bayad ay may surcharge at interes ayon sa NIRC.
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
      <h2 id="calculators-heading" className="page-h2">Mga calculator ng buwis (tantiya lang)</h2>
      <p className="page-lede">
        Mabilis na tantiya mula sa opisyal na TRAIN tables (RR No. 8-2018; RR No. 11-2018 Annex E).
        Walang umaalis sa browser mo sa mga tina-type mo. Para sa filing, gamitin ang sariling tools
        at forms ng BIR — gabay lang ang results dito, hindi tax advice.
      </p>

      <div className="bir-calc-grid">
        <div className="chart-card">
          <h3>Annual income tax — graduated rates (mula 2023)</h3>
          <AmountField
            id="calc-annual"
            label="Taunang taxable income (₱)"
            value={taxableIncome}
            onChange={setTaxableIncome}
            hint="Kita na bubuwisan pagkatapos ng mga bawas/exemptions — halimbawa, para sa sahod lang ang kita: gross na binawasan ng tax-free benefits at mandatory contributions."
          />
          <p aria-live="polite">
            Buwis na babayaran: <strong>{income > 0 ? peso(incomeTax) : '—'}</strong>
            {income > 0 && (
              <>
                {' '}
                (≈ {(incomeTax / income * 100).toFixed(1)}% — totoong porsyento ng kita mo ang buwis)
              </>
            )}
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Talahanayan ng Sec. 24(A)(2)(a), mula 2023</caption>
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
          <h3>Buwis na binawas sa sahod (withholding tax, kada payslip)</h3>
          <div className="bir-field">
            <label htmlFor="calc-period">Panahon ng sahod</label>
            <select
              id="calc-period"
              className="input"
              value={period}
              onChange={(e) => setPeriod(e.target.value as PayrollPeriod)}
            >
              <option value="daily">Araw-araw</option>
              <option value="weekly">Lingguhan</option>
              <option value="semi-monthly">Semi-monthly (15/30)</option>
              <option value="monthly">Buwanan</option>
            </select>
          </div>
          <AmountField
            id="calc-pay"
            label="Sahod na bubuwisan sa panahong ito (₱)"
            value={pay}
            onChange={setPay}
            hint="Neto na pagkatapos ibawas ang mandatory contributions (SSS/GSIS, PhilHealth, Pag-IBIG) at tax-free benefits/de minimis allowances."
          />
          <p aria-live="polite">
            Tantiyang buwis na ibabawas: <strong>{parseAmount(pay) > 0 ? peso(withheld) : '—'}</strong>
          </p>
          <p className="stat-note">
            Pinasimple ito: ang supplementary pay, maraming employer, at minimum-wage rules ay nakakaapekto sa resulta.{' '}
            <a href={BIR_OFFICIAL_LINKS.wtCalculator} target="_blank" rel="noreferrer">
              Gamitin ang opisyal na withholding tax calculator ng BIR <IconExternal size={14} />
            </a>
            .
          </p>
        </div>

        <div className="chart-card">
          <h3>Freelancer at sole proprietor: 8% kumpara sa graduated + OSD</h3>
          <AmountField
            id="calc-self"
            label="Taunang gross sales / resibo (₱)"
            value={grossSales}
            onChange={setGrossSales}
            hint="Kita mula sa negosyo/propesyon lang, non-VAT. Kung may sahod ka rin (mixed income), hiwalay na bubuwisan ang sahod sa graduated rates."
          />
          {parseAmount(grossSales) > 0 && (
            <div className="table-wrap" aria-live="polite">
              <table className="data-table">
                <caption>Tantiyang taunang buwis sa bawat option</caption>
                <thead>
                  <tr>
                    <th scope="col">Option</th>
                    <th scope="col">Tantiyang buwis</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">8% option (over ₱250,000){comparison.eligible8 ? '' : ' — hindi puwede lagpas ₱3M'}</th>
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
            Pinapalitan ng 8% option ang graduated income tax at ang 3% percentage tax, pero dapat piliin ito sa
            first-quarter return (o sa Form 1901/1905 update) at hindi ito puwede kapag lumagpas na sa
            ₱3,000,000 VAT threshold ang gross sales o kung VAT-registered ka (RR No. 8-2018; ang
            threshold ay ina-adjust ayon sa CPI bawat tatlong taon sa ilalim ng EOPT Act — i-verify sa BIR ang kasalukuyang halaga).{' '}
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
      <h2 id="forms-heading" className="page-h2">Mga form at gabay sa BIR eServices</h2>
      <p className="page-lede">
        Ano ang ipa-file, saan, at paano — ipinaliwanag dito; ang aktwal na registration, filing, at bayad ay
        lagi sa opisyal na BIR portals. Hindi kailanman humihingi ang site na ito ng TIN credentials mo.
      </p>

      <h3 className="page-h2" style={{ fontSize: '1.25rem' }}>Online services ng BIR</h3>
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
              Buksan sa bir.gov.ph <IconExternal size={16} />
            </a>
          </article>
        ))}
      </div>

      <h3 className="page-h2" style={{ fontSize: '1.25rem' }}>Mga pinakaginagamit na form</h3>
      <form className="toolbar" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="visually-hidden" htmlFor="bir-form-search">
          Mag-search ng BIR forms
        </label>
        <span className="finder-icon finder-icon-dark" aria-hidden="true">
          <IconSearch size={20} />
        </span>
        <input
          id="bir-form-search"
          className="input toolbar-input"
          type="search"
          placeholder="Mag-search ng form — subukan ang “1701”, “withholding”, “estate”…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </form>
      <div className="table-wrap">
        <table className="data-table">
          <caption>{forms.length} na karaniwang ginagamit na BIR forms — i-download ang PDFs sa BIR Forms library</caption>
          <thead>
            <tr>
              <th scope="col">Form</th>
              <th scope="col">Title</th>
              <th scope="col">Sino ang magfa-file</th>
              <th scope="col">Kailan</th>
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
          BIR Forms library (opisyal na PDFs) <IconExternal size={14} />
        </a>{' '}
        · I-confirm lagi na pinakabagong revision ang form sa eBIRForms/ORUS bago gamitin ang na-download na PDF.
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
      <h2 id="collections-heading" className="page-h2">Buwis na nakolekta ng BIR na naka-credit sa Quezon City</h2>
      <p className="page-lede">
        Buwanang national taxes na nakolekta sa ilalim ng Quezon City collection district, 2020–2024 —
        mula sa Bureau of Internal Revenue sa pamamagitan ng BetterGov.ph Open Data Portal.{' '}
        <strong>Hindi ito kita ng Quezon City LGU</strong> at kasama rito ang buwis ng QC-based taxpayers sa lahat ng tax types.
      </p>
      {data.loading && <p aria-busy="true">Kinukuha ang BIR collections…</p>}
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
              Taunang kabuuan (₱ millions sa source data). {data.data.live
                ? 'Live na kinuha mula sa BetterGov.ph Open Data API (dataset 20).'
                : 'Ipinapakita ang naka-save na snapshot (hindi maabot ang live API ngayon).'}{' '}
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
              I-download ang collections (CSV) — libre para sa public reuse, may attribution sa source
            </button>
          </div>
          {latest && (
            <div className="chart-card">
              <h3>Buwanang pattern, {latest.year} (₱M)</h3>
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
                Normal ang pagtaas tuwing quarterly/annual filing months (April, October). Ang collections ng Large
                Taxpayers Service ay hiwalay na nire-report sa national level at wala sa city row.
              </p>
            </div>
          )}
          <div className="chart-card">
            <h3>Mahabang view 2005–2024 (BIR PSGC annual series)</h3>
            <p className="stat-note">
              Taunang collections na naka-credit sa Quezon City, 2005–2024 (₱ millions), mula sa PSGC
              regional/provincial series ng BIR sa pamamagitan ng BetterGov Open Data dataset 8. Ang
              2020–2024 annual totals ay tumutugma sa monthly series sa itaas hanggang ₱0.01M rounding —
              iisang BIR source, dalawang vintages.
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <caption>QC BIR collections ayon sa taon, 2005–2024 (₱ millions)</caption>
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
      <h2 id="zonal-heading" className="page-h2">Zonal values ng BIR — Quezon City (2024 schedules)</h2>
      <p className="page-lede">
        Ang minimum ₱/sqm values ng BIR na ginagamit sa pag-compute ng capital gains tax at documentary stamp
        tax sa benta/transfer ng property. Mag-search ayon sa barangay, street/subdivision/condominium,
        o class. Kinuha mula sa kasalukuyang 2024 Department Order schedules ng RDOs 28, 38, 39, at 40
        (opisyal na files sa bir.gov.ph/zonal-values); hindi kasama ang mas lumang revisions.
      </p>
      {data.loading && (
        <div className="skeleton" aria-busy="true" aria-label="Kinukuha ang zonal values">
          <span className="visually-hidden">Kinukuha ang zonal values…</span>
        </div>
      )}
      {data.error && (
        <div className="alert-error" role="alert">
          <p>
            <strong>Hindi available ang zonal values ngayon.</strong> {data.error}
          </p>
          <button type="button" className="btn btn-primary" onClick={data.retry}>
            Try again
          </button>
        </div>
      )}
      {data.data && (
        <>
          <p className="result-count" aria-live="polite">
            {filtered.length.toLocaleString('en-PH')} schedule rows ang tumugma
            {brgy ? ` in ${brgy}` : ' sa Quezon City'} · nakikita ang {visible.length}
          </p>
          <div className="bir-calc-grid bir-zonal-controls">
            <div className="bir-field">
              <label htmlFor="zonal-brgy">Barangay (grupo ng schedule)</label>
              <select id="zonal-brgy" className="input" value={brgy} onChange={(e) => setBrgy(e.target.value)}>
                <option value="">Lahat ng barangays ng Quezon City</option>
                {groups.map((g) => (
                  <option key={g.bn} value={g.bn}>
                    {g.bn} (RDO {g.r})
                  </option>
                ))}
              </select>
            </div>
            <div className="bir-field">
              <label htmlFor="zonal-class">Classification (uri)</label>
              <select id="zonal-class" className="input" value={cls} onChange={(e) => setCls(e.target.value)}>
                <option value="">Lahat ng uri</option>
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
            I-download ang nasala ng zonal rows (CSV) — libre para sa public reuse, may attribution sa BIR
          </button>
          <div className="table-wrap">
            <table className="data-table">
              <caption>2024 zonal values (₱ kada square meter) — i-verify sa opisyal na RDO schedule bago magbayad</caption>
              <thead>
                <tr>
                  <th scope="col">Barangay</th>
                  <th scope="col">Street / subdivision / condominium</th>
                  <th scope="col">Vicinity</th>
                  <th scope="col">Uri</th>
                  <th scope="col">₱/sqm</th>
                  <th scope="col">Schedule</th>
                  <th scope="col">Tantiya</th>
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
                        Gamitin ang row
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={7}>Walang tumugmang rows — i-clear ang street search o pumili ng ibang barangay/uri.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="chart-card" aria-live="polite">
            <h3>Tantiya ng transfer tax (benta ng capital asset lang)</h3>
            {picked ? (
              <p>
                Gamit: <strong>{picked.s}</strong>, {picked.bn} ({picked.c}) —{' '}
                <strong>₱{picked.z.toLocaleString('en-PH')}/sqm</strong> ({ZONAL_DO[picked.r]}, eff.{' '}
                {ZONAL_EFFECTIVITY[picked.r]}).
              </p>
            ) : (
              <p className="stat-note">Pindutin ang “Gamitin ang row” sa isang schedule row para makataya mula sa zonal value nito.</p>
            )}
            <div className="bir-calc-grid">
              <AmountField id="zonal-area" label="Lawak ng lupa / sahig (sqm)" value={area} onChange={setArea} />
              <AmountField
                id="zonal-price"
                label="Presyo ng benta (₱, optional)"
                value={price}
                onChange={setPrice}
                hint="Tax base = mas mataas sa selling price, assessor FMV, at zonal value."
              />
            </div>
            {picked && areaSqm > 0 && (
              <p>
                Zonal basis: <strong>{peso(zonalBasis)}</strong> · Taxable basis:{' '}
                <strong>{peso(taxBasis)}</strong> · Tantiyang capital gains tax (6%):{' '}
                <strong>{peso(cgt)}</strong> · Tantiyang documentary stamp tax (1.5%):{' '}
                <strong>{peso(dst)}</strong> · Kabuuan:{' '}
                <strong>{peso(cgt + dst)}</strong>{' '}
                <span className="stat-note">
                  (plus creditable withholding/VAT kung ordinary asset ang property, at QC transfer tax — iproseso sa eONETT sa may sakop na RDO.)
                </span>
              </p>
            )}
            <p className="stat-note">
              Mga class code: RR residential · CR commercial · RC/CC residential/commercial condominium ·
              PS parking slot · I industrial · X institutional · GL government land · GP general
              purposes · A agricultural · CL cemetery · APD area for priority development. Escopa
              I–IV share one combined schedule in DO 035-2024. Official schedules:{' '}
              <a href={BIR_OFFICIAL_LINKS.zonal} target="_blank" rel="noreferrer">
                bir.gov.ph/zonal-values <IconExternal size={14} />
              </a>
              . Note: ayon sa RA 12001, ang approved na LGU Schedules of Market Values ang pumapalit sa zonal values
              habang nailalabas ang mga ito — i-confirm sa RDO/assessor kung alin ang kasalukuyang applicable na basis.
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
        <h1>Buwis (BIR) sa Quezon City</h1>
        <p className="page-lede">
          Aling BIR office ang sumasakop sa barangay mo, kailan due ang buwis, magkano ang rates, anong
          mga form ang gagamitin, magkano ang nakokolektang buwis sa QC, at zonal value ng
          property — ipinaliwanag dito sa portal mula sa opisyal na BIR sources. <strong>Hindi ito</strong>
          BIR website: ang registration, filing, at bayad ay sa opisyal na BIR portals lang, naka-link sa ibaba.
        </p>
        <nav className="chip-row" aria-label="Mga section sa page na ito">
          <a className="chip-btn" href="#rdo-finder-heading">Hanapin ang RDO mo</a>
          <a className="chip-btn" href="#deadlines-heading">Mga deadline</a>
          <a className="chip-btn" href="#season-heading">Maghanda sa tax season</a>
          <a className="chip-btn" href="#calculators-heading">Mga calculator</a>
          <a className="chip-btn" href="#forms-heading">Mga form at eServices</a>
          <a className="chip-btn" href="#collections-heading">Nakolektang buwis sa QC</a>
          <a className="chip-btn" href="#zonal-heading">Zonal values</a>
        </nav>

        <RdoFinder />
        <DeadlineCalendar />
        <SeasonReadiness />
        <Calculators />
        <FormsAndEServices />
        <BirCollections />
        <ZonalLookup />

        <h2 className="page-h2">Mga source at notes</h2>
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
            and dataset 8 (BIR Regional Collection Statistics). Ang amounts ay ayon sa inilathala ng BIR.
          </li>
          <li>
            Zonal values: BIR 2024 Department Orders (RDO 28 DO 037-2024; RDO 38 DO 033-2024; RDO 39
            DO 007-2024; RDO 40 DO 035-2024) from{' '}
            <a href={BIR_OFFICIAL_LINKS.zonal} target="_blank" rel="noreferrer">bir.gov.ph/zonal-values</a>{' '}
            (BetterGov Open Data dataset 17). Superseded schedule revisions in the same workbooks
            are excluded; rows with “NOTE” values or ₱0 are skipped.
          </li>
          <li>
            Ang BIR API Marketplace (api.bir.gov.ph) ay nag-aalok ng TIN/taxpayer APIs sa authorized users lang
            (kailangan ng NDA + API agreement) — sinadyang hindi ito i-integrate ng public portal na ito
            at hindi ito kailanman nangongolekta ng taxpayer credentials o TINs.
          </li>
        </ul>
      </div>
    </div>
  );
}
