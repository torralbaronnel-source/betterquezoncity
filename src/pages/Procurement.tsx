import { useState } from 'react';
import { IconExternal } from '../components/icons';
import {
  formatCompactPhp,
  formatPhp,
  getQcProcurementAggregate,
  searchProcurement,
  type ProcurementSort,
} from '../lib/api';
import { formatDate } from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';

const PAGE_SIZE = 20;

const SORT_LABELS: Record<ProcurementSort, string> = {
  'date-desc': 'Newest awards first',
  'date-asc': 'Oldest awards first',
  'amount-desc': 'Highest amount first',
  'amount-asc': 'Lowest amount first',
};

function downloadCsv(rows: { title: string; awardee: string; category: string; amount: number | null; date: string | null; status: string }[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    'Award title,Awardee,Category,Contract amount (PHP),Award date,Status',
    ...rows.map((r) =>
      [r.title, r.awardee, r.category, r.amount ?? '', r.date ?? '', r.status].map((v) => esc(String(v))).join(','),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `quezon-city-procurement-page.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function Procurement() {
  const aggregate = useAsync(getQcProcurementAggregate);
  const [draftQ, setDraftQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<ProcurementSort>('date-desc');
  const [page, setPage] = useState(0);

  const search = useAsync(
    () =>
      searchProcurement({
        q: appliedQ,
        category: category || undefined,
        sort,
        offset: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      }),
    [appliedQ, category, sort, page],
  );

  // Category list comes from the unfiltered (org-only) facet distribution;
  // the current search response narrows it, so keep the widest list seen.
  const [allCategories, setAllCategories] = useState<{ name: string; count: number }[]>([]);
  if (search.data && search.data.categories.length > allCategories.length) {
    setAllCategories(search.data.categories);
  }

  const filtering = appliedQ.trim() !== '' || category !== '';
  const effectiveTotal = filtering
    ? (search.data?.estimatedTotal ?? 0)
    : (aggregate.data?.count ?? search.data?.estimatedTotal ?? 0);
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / PAGE_SIZE));
  const hits = search.data?.hits ?? [];

  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Budget &amp; Transparency</p>
        <h1 className="page-title">Quezon City Procurement Contracts</h1>
        <p className="page-lede">
          PhilGEPS award records published by the Quezon City Government (organization:{' '}
          <strong>CITY OF QUEZON</strong>). Search contracts, awardees, and categories, and download a
          page as CSV. Contract amounts are as published in PhilGEPS — they are award values, not
          disbursements.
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
                    </tr>
                  </thead>
                  <tbody>
                    {hits.map((h) => (
                      <tr key={h.id}>
                        <th scope="row">
                          {(h.awardTitle || h.noticeTitle || '—')}
                          {(h.noticeTitle || h.contractNo || h.referenceId) && (
                            <span className="table-sub">
                              {[h.noticeTitle !== h.awardTitle ? h.noticeTitle : '', h.contractNo, h.referenceId]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          )}
                        </th>
                        <td>{h.awardee || '—'}</td>
                        <td>{h.category || '—'}</td>
                        <td>{h.amount != null ? formatPhp(h.amount) : '—'}</td>
                        <td>{formatDate(h.date)}</td>
                        <td>{h.status || '—'}</td>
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
                disabled={hits.length === 0}
                onClick={() =>
                  downloadCsv(
                    hits.map((h) => ({
                      title: h.awardTitle || h.noticeTitle,
                      awardee: h.awardee,
                      category: h.category,
                      amount: h.amount,
                      date: h.date,
                      status: h.status,
                    })),
                  )
                }
              >
                Download page as CSV
              </button>
            </div>
          </>
        )}

        <p className="stat-note">
          Source: PhilGEPS records via the BetterGov.ph transparency search (
          <a href="https://transparency.bettergov.ph" target="_blank" rel="noreferrer">
            transparency.bettergov.ph <IconExternal size={14} />
          </a>
          ). Dataset coverage is as published by PhilGEPS; the live index may lag official postings.
          For the complete national search (all organizations, awardees, areas, and categories), use
          the transparency dashboard.
        </p>
      </div>
    </div>
  );
}
