import { Link } from 'react-router-dom';
import { HISTORY } from '../../data/qc';

export default function HistorySection() {
  return (
    <section className="section" aria-labelledby="history-heading">
            <div className="container">
              <p className="eyebrow eyebrow-dark">Brief history</p>
              <h2 id="history-heading">From dream capital to the country&apos;s largest city</h2>
              <ol className="timeline">
                {HISTORY.map((h) => (
                  <li key={`${h.year}-${h.title}`}>
                    <span className="timeline-year">{h.year}</span>
                    <div>
                      <h3>{h.title}</h3>
                      <p>{h.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="section-foot">
                Source:{' '}
                <Link to="/inside/about-the-city-government/history/">
                  Quezon City Government — History
                </Link>
              </p>
            </div>
          </section>
  );
}
