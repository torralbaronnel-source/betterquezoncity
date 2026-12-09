import { Link } from 'react-router-dom';
import { IconArrowRight, IconExternal } from '../components/icons';

const REPO_URL = 'https://github.com/torralbaronnel-source/betterquezoncity';

interface SubmissionType {
  eyebrow: string;
  title: string;
  desc: string;
  template: string;
}

const SUBMISSION_TYPES: SubmissionType[] = [
  {
    eyebrow: 'Correction',
    title: 'Wrong or outdated information',
    desc: 'A name, number, date, contact detail, or roster on a page is incorrect or stale. Include the page link, what is shown now, and the correct information with its source.',
    template: 'data_correction.md',
  },
  {
    eyebrow: 'Broken',
    title: 'Broken page or feature',
    desc: 'A page, link, search, filter, or download does not work. Include the page link, what happened, and what you expected to happen.',
    template: 'bug_report.md',
  },
  {
    eyebrow: 'Dataset',
    title: 'Suggest a dataset',
    desc: 'A public dataset for Quezon City — CSV, API, or official database — that the portal should carry. Link the publisher or source and describe what it covers.',
    template: 'dataset_submission.md',
  },
  {
    eyebrow: 'Public record',
    title: 'Fact-checked news or record to add',
    desc: 'A verified report or public record — court or Ombudsman order, COA/COMELEC/PSA release, official resolution, or newsroom report — that documents an official record. Link the article or document.',
    template: 'news_record.md',
  },
  {
    eyebrow: 'Request',
    title: 'Request a change or new page',
    desc: 'A page, section, or improvement to add or change — for example, missing SK officials for a barangay, or a service guide that is hard to follow.',
    template: 'feature_request.md',
  },
];

export function FeedbackPage() {
  return (
    <div className="page">
      <div className="container">
        <p className="eyebrow eyebrow-dark">Community</p>
        <h1>Send a Correction or Dataset</h1>
        <p className="page-lede">
          This portal is checked against public records. Wrong information, broken pages,
          datasets to add, verified records, and change requests can be sent below. Each form
          goes to the portal&apos;s public GitHub tracker — a free GitHub account is needed to
          submit.
        </p>
        <p className="stat-note">
          Nothing is published from a submission alone. Each item is checked against the cited
          official or public source first, and unverified claims are not added. Do not send
          private personal data (home addresses or phone numbers of private individuals, TINs,
          IDs, or documents that are not public releases) — submissions are public. For city
          government services and concerns, use the <Link to="/contact">Contact page</Link> or
          QC Helpline 122 instead; this form is for improving this portal&apos;s own pages and
          data.
        </p>

        <div className="cards">
          {SUBMISSION_TYPES.map((s) => (
            <article key={s.template} className="card">
              <p className="card-office">{s.eyebrow}</p>
              <h3>{s.title}</h3>
              <p className="card-desc">{s.desc}</p>
              <a
                className="card-link"
                href={`${REPO_URL}/issues/new?template=${s.template}`}
                target="_blank"
                rel="noreferrer"
              >
                Open the form <IconExternal size={16} />
              </a>
            </article>
          ))}
          <article className="card">
            <p className="card-office">Browse</p>
            <h3>See existing submissions</h3>
            <p className="card-desc">
              Corrections and requests already sent by the community, with their status.
            </p>
            <a className="card-link" href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
              View issues <IconArrowRight size={16} />
            </a>
          </article>
        </div>

        <h2 className="page-h2">How checking works</h2>
        <ol className="measure-list">
          <li>
            <strong>Source first.</strong> Every correction, dataset, or record needs a link to
            an official or public source (quezoncity.gov.ph, COMELEC, COA, PSA, DBM, PhilGEPS,
            court/Ombudsman orders, or a newsroom report).
          </li>
          <li>
            <strong>Checked before publishing.</strong> The cited source is opened and compared
            with the portal text. Figures are never estimated; a dash is never read as zero.
          </li>
          <li>
            <strong>Recorded in the changelog.</strong> Accepted changes are credited in the
            project documentation with the source cited, so the correction stays traceable.
          </li>
        </ol>
      </div>
    </div>
  );
}
