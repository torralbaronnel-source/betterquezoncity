import { formatPhp } from '../lib/api';
import { DBM_LBC_172_URL, DBM_NBC_601_URL, EO64_URL, LGC_TITLE3_URL, type SalaryEntry } from '../data/salaries';
import { IconExternal } from './icons';

/**
 * Prescribed monthly compensation for an elected position, from the
 * official salary schedule (EO 64 third tranche, effective Jan 1, 2026).
 * Shows the grade's Step 1–Step 8 range; actual pay depends on the
 * incumbent's step, allowances, and deductions.
 */
export function SalaryInfo({
  label,
  entry,
  legalBasis,
}: {
  label: string;
  entry: SalaryEntry;
  legalBasis: string;
}) {
  return (
    <section aria-labelledby="salary-heading">
      <h2 id="salary-heading" className="page-h2">
        Monthly Compensation (Prescribed by Law)
      </h2>
      <div className="card">
        <p className="card-office">{label} · Salary Grade {entry.grade}</p>
        <p className="card-desc">
          <strong className="salary-amount">
            {formatPhp(entry.step1)} – {formatPhp(entry.step8)} / month
          </strong>{' '}
          (Steps 1–8, 2026 salary schedule). {legalBasis}
          {entry.scheduled2027 && (
            <>
              {' '}
              <strong>
                Scheduled Jan 1, 2027 (EO 64 fourth/final tranche): {formatPhp(entry.scheduled2027.step1)}{' '}
                – {formatPhp(entry.scheduled2027.step8)} / month
              </strong>{' '}
              (Steps 1–8; subject to the DBM implementing circular and the LGU adoption schedule).
            </>
          )}
        </p>
        <p className="stat-note">
          Prescribed basic salary before allowances, bonuses, and deductions; the actual step
          depends on years of service. Sources:{' '}
          <a href={DBM_NBC_601_URL} target="_blank" rel="noreferrer">
            DBM National Budget Circular No. 601 (2026) <IconExternal size={14} />
          </a>
          ,{' '}
          <a href={DBM_LBC_172_URL} target="_blank" rel="noreferrer">
            DBM Local Budget Circular No. 172 (LGU implementation) <IconExternal size={14} />
          </a>
          ,{' '}
          <a href={EO64_URL} target="_blank" rel="noreferrer">
            EO No. 64 (s. 2024) salary schedule <IconExternal size={14} />
          </a>
          , and the{' '}
          <a href={LGC_TITLE3_URL} target="_blank" rel="noreferrer">
            Local Government Code (RA 7160) <IconExternal size={14} />
          </a>
          .
        </p>
      </div>
    </section>
  );
}
