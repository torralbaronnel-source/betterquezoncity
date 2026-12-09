import { useEffect, useRef, useState } from 'react';
import { IconExternal } from '../components/icons';
import {
  formatCompactPhp,
  formatPhp,
  getAwardeeAggregate,
  getQcProcurementAggregate,
  getRelatedAwards,
  searchProcurement,
  type ProcurementContract,
  type ProcurementSort,
} from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { formatDate } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

const PAGE_SIZE = 20;

const SORT_LABELS: Record<ProcurementSort, string> = {
  'date-desc': 'Newest awards first',
  'date-asc': 'Oldest awards first',
  'amount-desc': 'Highest amount first',
  'amount-asc': 'Lowest amount first',
};

function downloadContractsCsv(rows: ProcurementContract[]) {
  downloadCsv(
    'quezon-city-procurement-page.csv',
    [
      'Reference ID',
      'Contract no.',
      'Award title',
      'Notice title',
      'Awardee',
      'Category',
      'Contract amount (PHP)',
      'Award date',
      'Status',
    ],
    rows.map((r) => [
      r.referenceId,
      r.contractNo,
      r.awardTitle || r.noticeTitle,
      r.noticeTitle,
      r.awardee,
      r.category,
      r.amount ?? '',
      r.date ?? '',
      r.status,
    ]),
  );
}

function ContractDialog({
  contract,
  onClose,
  onShowAwardee,
}: {
  contract: ProcurementContract | null;
  onClose: () => void;
  onShowAwardee: (name: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (contract && !dlg.open) dlg.showModal();
    if (!contract && dlg.open) dlg.close();
  }, [contract]);

  const related = useAsync(
    () =>
      contract
        ? getRelatedAwards(contract.noticeTitle)
        : Promise.resolve({ hits: [], combinedTotal: 0 }),
    [contract?.id],
  );
  const awardeeAgg = useAsync(
    () => (contract ? getAwardeeAggregate(contract.awardee) : Promise.resolve(null)),
    [contract?.awardee],
  );

  if (!contract) return <dialog ref={dialogRef} className="proc-dialog" aria-hidden="true" />;

  const siblings = related.data?.hits.filter((h) => h.id !== contract.id) ?? [];
  // Reference ID equals the contract number on ~92% of QC rows; show one
  // merged number then, and both only when they genuinely differ.
  const sameRefNo =
    contract.referenceId !== '' && contract.referenceId === contract.contractNo;
  const refFields: [string, string][] = sameRefNo
    ? [['Reference / Contract No.', contract.referenceId]]
    : [
        ...(contract.referenceId
          ? [['Reference ID', contract.referenceId] as [string, string]]
          : []),
        ...(contract.contractNo
          ? [['Contract no.', contract.contractNo] as [string, string]]
          : []),
      ];
  if (refFields.length === 0) refFields.push(['Reference / Contract No.', '—']);
  const fields: [string, string][] = [
    ...refFields,
    ['Amount', contract.amount != null ? formatCompactPhp(contract.amount) : '—'],
    ['Award date', formatDate(contract.date)],
    ['Status', contract.status || '—'],
    ['Category', contract.category || '—'],
    ['Area of delivery', contract.area || '—'],
    ['Procuring entity', 'CITY OF QUEZON (Quezon City Government)'],
  ];

  return (
    <dialog ref={dialogRef} className="proc-dialog" aria-labelledby="proc-dialog-title" onClose={onClose}>
      <div className="proc-dialog-head">
        <h2 id="proc-dialog-title">{contract.awardTitle || contract.noticeTitle || 'Contract details'}</h2>
        <button type="button" className="btn btn-outline" onClick={onClose} aria-label="Close details">
          Close
        </button>
      </div>

      <p className="proc-dialog-notice">{contract.noticeTitle}</p>

      <dl className="proc-fields">
        {fields.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div>
          <dt>Awardee</dt>
          <dd>
            {contract.awardee ? (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  onShowAwardee(contract.awardee);
                  onClose();
                }}
              >
                {contract.awardee}
              </button>
            ) : (
              '—'
            )}
            {awardeeAgg.data && (
              <span className="table-sub">
                Nationwide in PhilGEPS: {awardeeAgg.data.count.toLocaleString('en-PH')} contracts ·{' '}
                {formatCompactPhp(awardeeAgg.data.total)} total
              </span>
            )}
          </dd>
        </div>
      </dl>

      <h3 className="proc-h3">Other awards under this notice</h3>
      {related.loading && <p className="stat-note">Loading related awards…</p>}
      {related.error && (
        <p className="stat-note" role="alert">
          Related awards unavailable ({related.error}).
        </p>
      )}
      {!related.loading && related.data && siblings.length === 0 && (
        <p className="stat-note">
          This is the only award row published under this notice title in the dataset.
        </p>
      )}
      {siblings.length > 0 && (
        <>
          <p className="stat-note">
            {siblings.length + 1} awards on this notice · combined{' '}
            <span title={formatPhp(related.data?.combinedTotal ?? 0)}>
              {formatCompactPhp(related.data?.combinedTotal ?? 0)}
            </span>{' '}
            (this contract included). Amounts below are
            per-lot contract amounts as published.
          </p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Sibling award rows sharing the same notice title</caption>
              <thead>
                <tr>
                  <th scope="col">Awardee</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Award date</th>
                  <th scope="col">Contract no.</th>
                </tr>
              </thead>
              <tbody>
                {siblings.map((s) => (
                  <tr key={s.id}>
                    <th scope="row">{s.awardee || '—'}</th>
                    <td title={s.amount != null ? formatPhp(s.amount) : undefined}>
                      {s.amount != null ? formatCompactPhp(s.amount) : '—'}
                    </td>
                    <td>{formatDate(s.date)}</td>
                    <td>{s.contractNo || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="stat-note">
        <strong>Item-level breakdown:</strong> this dataset carries one amount per award row — it has
        no quantity or per-item price fields. To see what the amount covers item by item, look up the
        number above in the official{' '}
        <a href="https://www.philgeps.gov.ph" target="_blank" rel="noreferrer">
          PhilGEPS portal <IconExternal size={14} />
        </a>{' '}
        award notice.
      </p>
    </dialog>
  );
}

export function Procurement() {
  const aggregate = useAsync(getQcProcurementAggregate);
  const [draftQ, setDraftQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [category, setCategory] = useState('');
  const [awardee, setAwardee] = useState('');
  const [sort, setSort] = useState<ProcurementSort>('date-desc');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<ProcurementContract | null>(null);

  const search = useAsync(
    () =>
      searchProcurement({
        q: appliedQ,
        category: category || undefined,
        awardee: awardee || undefined,
        sort,
        offset: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      }),
    [appliedQ, category, awardee, sort, page],
  );

  // Category list comes from the unfiltered (org-only) facet distribution;
  // the current search response narrows it, so keep the widest list seen.
  // (Updated in an effect — not during render — merging by category name and
  // keeping the largest count seen, so labels never go stale or shrink.)
  const [allCategories, setAllCategories] = useState<{ name: string; count: number }[]>([]);
  useEffect(() => {
    if (!search.data) return;
    const incoming = search.data.categories;
    setAllCategories((prev) => {
      const merged = new Map(prev.map((c) => [c.name, c]));
      for (const c of incoming) {
        const existing = merged.get(c.name);
        if (!existing || c.count > existing.count) merged.set(c.name, c);
      }
      return [...merged.values()].sort((a, b) => b.count - a.count);
    });
  }, [search.data]);

  const filtering = appliedQ.trim() !== '' || category !== '' || awardee !== '';
  const effectiveTotal = filtering
    ? (search.data?.estimatedTotal ?? 0)
    : (aggregate.data?.count ?? search.data?.estimatedTotal ?? 0);
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / PAGE_SIZE));
  const hits = search.data?.hits ?? [];

  const clearFilters = () => {
    setDraftQ('');
    setAppliedQ('');
    setCategory('');
    setAwardee('');
    setPage(0);
  };

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Budget &amp; Transparency</p>
        <h1 className="page-title">Quezon City Procurement Contracts</h1>
        <p className="page-lede">
          PhilGEPS award records published by the Quezon City Government (organization:{' '}
          <strong>CITY OF QUEZON</strong>). Search contracts, awardees, and categories — click{' '}
          <strong>Details</strong> on a row to see the full award record and every other lot awarded
          under the same notice. Contract amounts are as published in PhilGEPS — they are award
          values, not disbursements.
        </p>

        <div className="cards" aria-label="Procurement totals">
          <article className="card">
            <p className="card-office">Contracts in dataset</p>
            <h3>{aggregate.data ? aggregate.data.count.toLocaleString('en-PH') : '—'}</h3>
            <p className="card-desc">
              {aggregate.data
                ? `${formatDate(aggregate.data.startDate)} – ${formatDate(aggregate.data.endDate)}`
                : 'Loading…'}
            </p>
          </article>
          <article className="card">
            <p className="card-office">Total contract value</p>
            <h3>{aggregate.data ? formatCompactPhp(aggregate.data.total) : '—'}</h3>
            <p className="card-desc">Sum of published contract amounts, all years in the dataset.</p>
          </article>
          <article className="card">
            <p className="card-office">Scope</p>
            <h3>City Government</h3>
            <p className="card-desc">
              Procuring entity “CITY OF QUEZON”. Barangay, school, and hospital awards are separate
              PhilGEPS organizations.
            </p>
          </article>
        </div>

        <form
          className="proc-controls"
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedQ(draftQ.trim());
            setPage(0);
          }}
        >
          <label className="proc-field proc-field-grow">
            <span>Search contracts</span>
            <input
              type="search"
              value={draftQ}
              onChange={(e) => setDraftQ(e.target.value)}
              placeholder="Title, awardee, contract no…"
            />
          </label>
          <label className="proc-field">
            <span>Category</span>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All categories</option>
              {allCategories.slice(0, 60).map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count.toLocaleString('en-PH')})
                </option>
              ))}
            </select>
          </label>
          <label className="proc-field">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as ProcurementSort);
                setPage(0);
              }}
            >
              {(Object.keys(SORT_LABELS) as ProcurementSort[]).map((k) => (
                <option key={k} value={k}>
                  {SORT_LABELS[k]}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {awardee && (
          <p className="proc-active-filter">
            Showing Quezon City contracts awarded to <strong>{awardee}</strong>{' '}
            <button type="button" className="link-btn" onClick={() => { setAwardee(''); setPage(0); }}>
              Clear awardee filter
            </button>
          </p>
        )}

        {search.loading && (
          <div className="skeleton" aria-busy="true" aria-label="Loading contracts">
            <span className="visually-hidden">Loading contracts…</span>
          </div>
        )}

        {search.error && (
          <div className="alert-error" role="alert">
            <p>
              <strong>Procurement search unavailable right now.</strong> {search.error} You can search
              the full PhilGEPS dataset on the{' '}
              <a href="https://transparency.bettergov.ph" target="_blank" rel="noreferrer">
                BetterGov transparency dashboard <IconExternal size={14} />
              </a>
              .
            </p>
            <button type="button" className="btn btn-primary" onClick={search.retry}>
              Try again
            </button>
          </div>
        )}

        {search.data && (
          <>
            <p className="stat-note" role="status">
              {filtering
                ? `${search.data.estimatedTotal.toLocaleString('en-PH')} estimated matches`
                : `${effectiveTotal.toLocaleString('en-PH')} contracts`}{' '}
              · Page {page + 1} of {totalPages.toLocaleString('en-PH')}
              {filtering && (
                <>
                  {' '}·{' '}
                  <button type="button" className="link-btn" onClick={clearFilters}>
                    Clear all filters
                  </button>
                </>
              )}
            </p>

            {hits.length === 0 ? (
              <p className="page-lede">No contracts match this search. Try a different keyword or category.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <caption>Quezon City Government PhilGEPS award records</caption>
                  <thead>
                    <tr>
                      <th scope="col">Award</th>
                      <th scope="col">Awardee</th>
                      <th scope="col">Category</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Award date</th>
                      <th scope="col">Status</th>
                      <th scope="col"><span className="visually-hidden">Details</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {hits.map((h) => (
                      <tr key={h.id}>
                        <th scope="row">
                          {h.awardTitle || h.noticeTitle || '—'}
                          {(h.noticeTitle || h.contractNo || h.referenceId) && (
                            <span className="table-sub">
                              {[
                                ...new Set(
                                  [
                                    h.noticeTitle !== h.awardTitle ? h.noticeTitle : '',
                                    h.contractNo,
                                    h.referenceId,
                                  ].filter(Boolean),
                                ),
                              ].join(' · ')}
                            </span>
                          )}
                        </th>
                        <td>
                          {h.awardee ? (
                            <button
                              type="button"
                              className="link-btn"
                              onClick={() => {
                                setAwardee(h.awardee);
                                setPage(0);
                              }}
                              aria-label={`Show all Quezon City contracts of ${h.awardee}`}
                            >
                              {h.awardee}
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>{h.category || '—'}</td>
                        <td title={h.amount != null ? formatPhp(h.amount) : undefined}>
                          {h.amount != null ? formatCompactPhp(h.amount) : '—'}
                        </td>
                        <td>{formatDate(h.date)}</td>
                        <td>{h.status || '—'}</td>
                        <td>
                          <button type="button" className="btn btn-outline btn-small" onClick={() => setSelected(h)}>
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="proc-pager">
              <button
                type="button"
                className="btn btn-outline"
                disabled={page === 0 || search.loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={page + 1 >= totalPages || hits.length < PAGE_SIZE || search.loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={hits.length === 0 || search.loading}
                onClick={() => downloadContractsCsv(hits)}
              >
                Download page as CSV
              </button>
            </div>
          </>
        )}

        <ContractDialog
          key={selected?.id ?? 'empty'}
          contract={selected}
          onClose={() => setSelected(null)}
          onShowAwardee={(name) => {
            setAwardee(name);
            setPage(0);
          }}
        />

        <p className="stat-note">
          Source: PhilGEPS records via the{' '}
          <a href="https://transparency.bettergov.ph" target="_blank" rel="noreferrer">
            BetterGov transparency search <IconExternal size={14} />
          </a>
          . Each row is one published award with one contract amount; the dataset has no per-item
          quantities or unit prices.
        </p>
      </div>
    </div>
  );
}
