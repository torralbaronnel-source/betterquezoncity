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
    intro: 'Most purely-compensation employees do not file their own annual return — the employer annualizes withholding and issues Form 2316. Your job is to check it.',
    closeSteps: [
      'By 31 January, get your Form 2316 from your employer and check it against your payslips: gross compensation, non-taxable benefits, mandatory contributions (SSS/GSIS, PhilHealth, Pag-IBIG), and tax withheld should all match the year’s records.',
      'Substituted filing only covers you if you qualify (pure compensation income, one employer, complete 2316 signed). If you resigned mid-year, changed employers, or have other income (freelance, business, rental), substituted filing does not apply.',
      'If you must file yourself (Form 1700 for pure compensation, 1701 for mixed income), file and pay on or before 15 April via eBIRForms/eFPS as applicable — bring your signed 2316 duplicate.',
      'Keep your 2316 copies and payslips with your tax records (books and records are generally kept five years under Sec. 235, as amended by the EOPT Act).',
    ],
    documents: [
      'Form 2316 (employer copy + your copy, signed)',
      'Monthly payslips / payroll summary for the year',
      'Proof of other income, if any (certificates, receipts) for mixed-income filers',
      'Previous year’s return copy, if filing your own AITR',
    ],
  },
  freelancer: {
    label: 'Freelancer / professional',
    category: 'Self-employed & professionals',
    intro: 'Your clients’ withholding certificates (Form 2307) and your quarterly payments decide your April annual return — reconcile them while December is fresh.',
    closeSteps: [
      'List every client engagement for the year and match it to Form 2307 certificates received (creditable withholding). Missing 2307? Request duplicates from clients before year-end, not in April.',
      'Reconcile the 2307 total withheld against what you credited in your quarterly returns (1701Q) — mismatches are a common cause of BIR discrepancy letters.',
      'File your expense receipts by category. Whether you itemize or take the 40% Optional Standard Deduction, the choice and documents should already be settled — decide with your quarterly figures, not at filing time.',
      'Remember the 8% option (if elected) had to be elected in the first-quarter return for the year and cannot be elected retroactively in April. If gross receipts are approaching ₱3,000,000, review VAT registration duties.',
      'File the annual return (1701/1701A) and pay on or before 15 April, crediting quarterly payments and 2307 withholding.',
    ],
    documents: [
      'Form 2307 certificates from all clients (reconciled to receipts/ledger)',
      'Sales/receipts book or spreadsheet of professional fees',
      'Expense invoices/receipts (for itemized deductions) or OSD computation',
      'Quarterly return copies + payment confirmations (1701Q, 2551Q/2550Q as applicable)',
    ],
  },
  'sole-proprietor': {
    label: 'Sole proprietor / single proprietorship',
    category: 'Self-employed & professionals',
    intro: 'Calendar-year sole proprietors close the books at 31 December — inventory, receivables, and the sales/purchases books drive both VAT/percentage tax and the annual return.',
    closeSteps: [
      'Cut-off at 31 December: record all sales, purchases, and expenses of the year in the correct period; move January documents to next year’s books.',
      'Physical inventory count (for merchandising/trading): count sheets signed, variances investigated and reconciled to the inventory book before closing.',
      'Reconcile bank accounts, receivables (aging), payables, and loans to the ledger. Separate personal draws/expenses from business accounts.',
      'Year-end adjustments: depreciation, prepaid rent/utilities, accrued salaries, and unrecorded liabilities.',
      'Reconcile the sales and purchases books to the quarterly VAT (2550Q) or percentage tax (2551Q) returns already filed, and monitor the ₱3,000,000 VAT threshold.',
      'Prepare the books for audit/filing: journals and ledgers updated to 31 December; audited financial statements and attachments if required for your taxpayer class, submitted via eAFS within the period BIR announces after the April return.',
      'Register next year’s books early via ORUS (loose-leaf binding / computerized-books acknowledgment deadlines fall in January — confirm the current ORUS schedule for your books).',
    ],
    documents: [
      'Sales book, purchases book, disbursements journal, general ledger (as registered)',
      'Inventory count sheets and inventory book',
      'Bank statements + reconciliations, receivables/payables listings',
      'Form 2307s received and issued; quarterly return copies with payment proofs',
      'Audited financial statements + schedules (when required), eAFS acknowledgment after filing',
    ],
  },
  corporation: {
    label: 'Corporation / partnership',
    category: 'Employers & businesses',
    intro: 'The April crunch is really a January problem: audit fieldwork, withholding alphalists, and SEC/BIR attachments all queue behind the closing entries.',
    closeSteps: [
      'Engage your auditor before year-end and close the books by mid-January — audit fieldwork and the audited-FS attachments are the longest lead-time items.',
      'Complete year-end adjustments: depreciation, impairment, accruals/prepayments, inventory count if applicable, and related-party balances.',
      'Reconcile withholding: 2307s received/issued, expanded withholding on suppliers, and compensation withholding alphalists (1604-C/F due 31 January; 1604-E on 1 March).',
      'Compute regular corporate income tax and check Minimum Corporate Income Tax applicability; credit quarterly payments (1702Q) and creditable withholding in the annual return (1702 series, due 15 April for calendar-year corporations).',
      'Prepare and submit audited financial statements and attachments: BIR eAFS within the period BIR announces after the annual return (recent years: about 15 days), and SEC reportorial requirements on the SEC’s staggered schedule by company classification.',
      'Keep books and accounting records for five years from the filing deadline (Sec. 235, as amended by the EOPT Act, RA 11976), available for BIR examination.',
    ],
    documents: [
      'Audited financial statements + auditor’s report and schedules',
      'General ledger, subsidiary ledgers, bank reconciliations, aging of receivables/payables',
      'Withholding certificates (2307 issued/received) and alphalists (1604-C/E/F)',
      'Quarterly returns + payment confirmations (1702Q, 2550Q, 1601 series)',
      'SEC filings (GIS, FS submissions) and eAFS acknowledgment',
    ],
  },
  employer: {
    label: 'Employer (withholding agent)',
    category: 'Employers & businesses',
    intro: 'Employers carry the January deadlines: annualize withholding, issue 2316s, and file the alphalists that match what employees will claim.',
    closeSteps: [
      'Annualize compensation withholding for the just-ended year and reconcile payroll registers to the monthly remittances (1601-C) already filed.',
      'Issue each employee’s Form 2316 on or before 31 January; collect signed duplicates for substituted filing (submission due end of February per the BIR calendar — verify in Tax Reminder).',
      'File the annual information returns with alphalists: 1604-C/F on 31 January and 1604-E on 1 March, so employee/payeed claims match your filings.',
      'Issue Form 2307 to payees for creditable withholding on the preceding year by 20 January, and reconcile to your expanded-withholding remittances (0619-E/1601-EQ).',
      'Catch up any skipped monthly/quarterly remittance before filing the annuals — penalties accrue per return, and alphalist mismatches surface as employee deficiency assessments.',
    ],
    documents: [
      'Payroll registers and annualized withholding computations',
      'Signed Form 2316 copies (employee + employer duplicate)',
      'Alphalists for 1604-C/F and 1604-E; 2307 copies issued',
      'Monthly/quarterly remittance proofs (1601-C, 0619-E/F, 1601-EQ/FQ)',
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
      `QUEZON CITY TAX SEASON CHECKLIST — ${guide.label.toUpperCase()} (closing the books, calendar year)`,
      'Source: Better Quezon City BIR guide (bir deadlines per NIRC/BIR Tax Calendar; verify in BIR Tax Reminder before filing).',
      '',
      guide.intro,
      '',
      'CLOSING STEPS',
      ...guide.closeSteps.map((s, i) => `${i + 1}. ${s}`),
      '',
      'DOCUMENTS TO GATHER',
      ...guide.documents.map((d) => `- ${d}`),
      '',
      'NEXT DEADLINES FOR THIS TAXPAYER TYPE',
      ...nextDeadlines.map((d) => `- ${formatDeadlineDate(d.date)} — ${d.form}: ${d.title}`),
      '',
      'Keep books/records five years (Sec. 235 NIRC, as amended by the EOPT Act). File and pay only through official BIR channels (eFPS/eBIRForms/ePay).',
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
      <h2 id="season-heading" className="page-h2">Tax season readiness — closing the books</h2>
      <p className="page-lede">
        December to April is one season: close the books cleanly in December–January, and the April annual return
        becomes assembly, not archaeology. Pick your taxpayer type for a closing checklist, the documents to gather,
        and your next deadlines from the calendar above.
      </p>

      <div className="chip-row" role="group" aria-label="Choose taxpayer type">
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
        <h3>{guide.label}: closing checklist</h3>
        <p>{guide.intro}</p>
        <ol className="rules-list numbered-list">
          {guide.closeSteps.map((s) => (
            <li key={s.slice(0, 48)}>{s}</li>
          ))}
        </ol>
        <h3 style={{ marginTop: '1.25rem' }}>Documents to gather</h3>
        <ul className="rules-list">
          {guide.documents.map((d) => (
            <li key={d.slice(0, 48)}>{d}</li>
          ))}
        </ul>
        <h3 style={{ marginTop: '1.25rem' }}>Your next deadlines</h3>
        {nextDeadlines.length ? (
          <ul className="rules-list">
            {nextDeadlines.map((d, i) => (
              <li key={`${d.standardIso}-${d.form}-${i}`}>
                <strong>{formatDeadlineDate(d.date)}</strong> — {d.form}: {d.title}
                {d.moved ? <span className="stat-note"> (standard date {d.standardIso} fell on a weekend)</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="stat-note">No deadline of this type in the next 14 months — see the full calendar above.</p>
        )}
        <button type="button" className="btn btn-outline" onClick={downloadChecklist}>
          Download this checklist (.txt) — for your bookkeeper
        </button>
        <p className="stat-note">
          Deadlines follow the standard NIRC dates in the BIR Interactive Tax Calendar (weekends moved to the next
          working day; holidays/extensions can move them — BIR Tax Reminder is authoritative). Annual returns use eFPS
          for enrolled taxpayers and the offline eBIRForms package otherwise, per RMC No. 20-2026 guidelines; audited-FS
          attachments go through eAFS within the period BIR announces after the April filing (recent years: about 15
          days), and SEC submissions follow the SEC’s staggered schedule. This guide is general information, not tax
          advice — confirm your class (audit thresholds, fiscal year, eFPS mandate) with your RDO or a CPA.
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
          <a className="chip-btn" href="#season-heading">Tax season prep</a>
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
