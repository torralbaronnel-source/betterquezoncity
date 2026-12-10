import { Link } from 'react-router-dom';
import { IconArrowRight, IconExternal, IconMail } from '../components/icons';
import { MAINTAINER_EMAIL } from '../data/qc';

const REPO_URL = 'https://github.com/torralbaronnel-source/betterquezoncity';

const CONFIDENTIAL_MAILTO = `mailto:${MAINTAINER_EMAIL}?subject=${encodeURIComponent(
  'Better Quezon City — confidential submission',
)}&body=${encodeURIComponent(
  'Category: (correction / broken page / dataset / record / request)\n\nPage link:\n\nDetails:\n\nSource link (official/public record):\n\nName (optional):',
)}`;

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
        <h1>Magpadala ng Correction o Dataset</h1>
        <p className="page-lede">
          Chine-check ang portal na ito laban sa public records. Puwedeng ipadala sa ibaba ang
          maling information, sirang pages, datasets na idadagdag, verified records, at change
          requests. Bawat form ay napupunta sa public GitHub tracker ng portal — kailangan ng
          libreng GitHub account para makapag-submit.
        </p>
        <p className="stat-note">
          Walang naipalalathala mula sa submission lang. Bawat item ay chine-check muna laban sa
          cited na opisyal o public source, at hindi idinaragdag ang unverified claims. Huwag
          magpadala ng pribadong personal data (home addresses o phone numbers ng pribadong
          indibidwal, TINs, IDs, o documents na hindi public releases) — public ang GitHub
          submissions. Kung confidential ang usapan, diretso na lang mag-e-mail sa maintainer sa
          ibaba; hindi ipinopost sa public tracker ang e-mail submissions. Para sa city government
          services at concerns, gamitin ang <Link to="/contact">Contact page</Link> o QC Helpline
          122; ang forms na ito ay para sa pagpapabuti ng sariling pages at data ng portal.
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
            <p className="card-office">Confidential</p>
            <h3>Mag-e-mail nang diretso sa maintainer</h3>
            <p className="card-desc">
              Para sa submissions na hindi dapat public. Hindi ipinopost sa public tracker ang
              e-mail; parehong source-checking ang ilalapat bago maglathala, at hindi kailanman
              ipinapalathala ang e-mail mismo.
            </p>
            <a className="card-link" href={CONFIDENTIAL_MAILTO}>
              <IconMail size={16} /> {MAINTAINER_EMAIL}
            </a>
          </article>
          <article className="card">
            <p className="card-office">Browse</p>
            <h3>Tingnan ang existing submissions</h3>
            <p className="card-desc">
              Mga correction at request na naipadala na ng community, kasama ang status nila.
            </p>
            <a className="card-link" href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer">
              View issues <IconArrowRight size={16} />
            </a>
          </article>
        </div>

        <p className="stat-note">
          Ang reklamo laban sa officials ay sa Ombudsman, COMELEC, o korte — ang e-mail sa itaas
          ay para sa corrections at data para sa portal na ito.
        </p>

        <h2 className="page-h2">Paano gumagana ang checking</h2>
        <ol className="measure-list">
          <li>
            <strong>Source muna.</strong> Bawat correction, dataset, o record ay kailangan ng link
            sa opisyal o public source (quezoncity.gov.ph, COMELEC, COA, PSA, DBM, PhilGEPS,
            court/Ombudsman orders, o newsroom report).
          </li>
          <li>
            <strong>Chine-check bago ilathala.</strong> Binubuksan ang cited source at inihahambing
            sa portal text. Hindi kailanman tinataya ang figures; ang dash ay hindi kailanman
            binabasa bilang zero.
          </li>
          <li>
            <strong>Naitatala sa changelog.</strong> Ang tinanggap na pagbabago ay kini-credit sa
            documentation ng proyekto kasama ang cited source, para manatiling traceable ang correction.
          </li>
        </ol>
      </div>
    </div>
  );
}
