import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { QcGuide } from '../lib/qcContent';

/**
 * "Ano ang kailangan mo?" wizard on /services: two quick choices lead to the
 * right guides instead of scrolling 148 entries. Every slug below must exist
 * in the qc-guides snapshot (checked at render: unknown slugs are dropped, and
 * a need whose guides all vanish hides itself).
 */
interface WizardNeed {
  label: string;
  slugs: string[];
}

interface WizardCategory {
  id: string;
  label: string;
  emoji: string;
  needs: WizardNeed[];
}

const WIZARD: WizardCategory[] = [
  {
    id: 'tulong',
    label: 'Tulong pinansyal at medikal',
    emoji: '🏥',
    needs: [
      {
        label: 'Bayad sa ospital, gamot, o laboratory',
        slugs: [
          'medical-assistance',
          'how-do-i-get-medical-assistance-non-covid',
          'doh-maifip-medical-assistance',
          'dswd-aics-medical-assistance',
          'pcso-medical-assistance-program',
          'how-to-avail-of-free-medicines',
        ],
      },
      {
        label: 'Libing o pagkamatay sa pamilya',
        slugs: [
          'how-to-request-for-burial-funeral-assistance',
          'how-to-avail-of-the-qc-death-benefit-welfare-assistance',
          'how-to-get-burial-permit',
          'how-to-get-a-death-certificate',
        ],
      },
      {
        label: 'PWD, senior, solo parent, o ibang benepisyo',
        slugs: [
          'how-to-apply-for-pwd-id',
          'how-to-apply-for-senior-citizen-card',
          'how-to-apply-for-solo-parent',
          'how-to-apply-for-social-welfare-assistance-for-indigent-pwd',
          'how-to-claim-social-welfare-assistance-for-indigent-senior-citizens',
          'how-to-avail-of-free-philhealth-coverage-for-indigent-qcitizens',
        ],
      },
      {
        label: 'Edukasyong pinansyal para sa estudyante',
        slugs: [
          'how-to-apply-for-educational-assistance-for-indigent-children-and-youth',
          'how-to-apply-for-educational-assistance-for-solo-parents-beneficiary-and-cwd',
          'how-to-avail-of-free-therapy-services-for-cwds',
        ],
      },
    ],
  },
  {
    id: 'dokumento',
    label: 'ID at mga dokumento',
    emoji: '🪪',
    needs: [
      {
        label: 'QCitizen ID',
        slugs: [
          'how-to-apply-for-a-qcitizen-id',
          'how-to-replace-qcitizen-id',
          'how-to-apply-for-qcitizen-id-for-minors',
          'how-to-apply-for-qcitizen-id-for-non-residents',
        ],
      },
      {
        label: 'Cedula o community tax certificate',
        slugs: [
          'how-to-get-a-community-tax-certificate-cedula-for-individual',
          'how-to-get-a-community-tax-certificate-or-cedula',
        ],
      },
      {
        label: 'Birth, marriage, o ibang civil documents',
        slugs: ['how-to-get-a-birth-certificate', 'how-to-get-a-marriage-license', 'how-to-get-a-death-certificate'],
      },
      {
        label: 'Certificate of indigency o barangay documents',
        slugs: ['how-to-get-a-certificate-of-indigency'],
      },
    ],
  },
  {
    id: 'negosyo',
    label: 'Negosyo at buwis',
    emoji: '🏪',
    needs: [
      {
        label: 'Magbukas, mag-renew, o magsara ng negosyo',
        slugs: [
          'opening-a-business-in-qc',
          'how-to-renew-business-permit',
          'how-to-close-a-business-in-qc',
          'how-to-apply-for-special-permits-in-qc',
          'how-to-register-as-a-nano-enterprise-in-qc',
        ],
      },
      {
        label: 'Magbayad ng buwis o fees',
        slugs: ['paying-your-dues-and-taxes', 'how-to-pay-your-real-property-tax', 'payment-centers'],
      },
      {
        label: 'Housing',
        slugs: [
          'how-to-apply-for-the-socialized-housing-unit-and-socialized-condominium-unit',
          'how-to-avail-of-the-qc-rental-housing',
        ],
      },
    ],
  },
  {
    id: 'trabaho-edukasyon',
    label: 'Edukasyon at trabaho',
    emoji: '🎓',
    needs: [
      { label: 'Scholarship', slugs: ['qc-scholars-guide'] },
      {
        label: 'Trabaho at job fair',
        slugs: [
          'peso-in-house-recruitment-activity-guide',
          'how-to-avail-of-the-first-time-job-seeker-financial-aid',
          'how-to-join-the-qc-internship-program',
        ],
      },
      {
        label: 'Kabuhayan at puhunan',
        slugs: [
          'how-to-avail-of-the-pangkabuhayang-qc-program',
          'how-to-apply-for-tindahan-ni-ate-joy',
          'how-to-avail-free-skills-training',
          'how-to-apply-for-sikap-at-galing-pangkabuhayan',
        ],
      },
    ],
  },
  {
    id: 'kalusugan',
    label: 'Kalusugan at emergency',
    emoji: '🚨',
    needs: [
      {
        label: 'Bagyo, baha, lindol, o sunog',
        slugs: [
          'what-to-do-in-case-of-flood',
          'what-to-do-during-tropical-cyclone',
          'what-to-do-during-earthquake',
          'fire-safety-tips',
          'how-to-prepare-a-go-bag',
          'hazard-maps-and-other-disaster-information',
        ],
      },
      {
        label: 'Sakit at pag-iwas',
        slugs: [
          'tips-to-preventing-dengue',
          'how-to-avoid-tuberculosis',
          'how-to-avoid-influenza',
          'mental-health-hubs',
          'how-to-avail-of-free-hiv-self-test-kit',
        ],
      },
      {
        label: 'Animal bite o alagang hayop',
        slugs: [
          'animal-bite-centers',
          'how-to-register-your-pet-to-the-qc-vet-system',
          'how-to-get-anti-rabies-pet-vaccine',
          'how-to-adopt-a-pet',
        ],
      },
      {
        label: 'Ospital at health center sa QC',
        slugs: ['government-owned-hospitals-in-quezon-city'],
      },
    ],
  },
  {
    id: 'kaligtasan',
    label: 'Kaligtasan at karapatan',
    emoji: '🛡️',
    needs: [
      {
        label: 'Na-harass sa daan, online, o sa trabaho/eskwelahan',
        slugs: [
          'anti-bastos-law-ra-11313',
          'how-to-file-a-complaint-in-qc-ireport',
          'how-to-report-discourteous-qc-government-employees',
        ],
      },
      {
        label: 'Reklamo laban sa abuso ng pulis o enforcer',
        slugs: [
          'how-to-file-a-case-in-peoples-law-enforcement-board-pleb',
          'how-to-settle-and-contest-traffic-violations',
          'how-to-request-for-free-legal-advice',
        ],
      },
    ],
  },
  {
    id: 'komunidad',
    label: 'Komunidad, reklamo, at kabataan',
    emoji: '🏘️',
    needs: [
      {
        label: 'Magreklamo o mag-report',
        slugs: [
          'how-to-file-a-complaint-in-qc-ireport',
          'how-to-settle-and-contest-traffic-violations',
          'how-to-report-discourteous-qc-government-employees',
          'how-to-report-qc-establishments',
        ],
      },
      {
        label: 'Magparehistro bilang botante',
        slugs: ['how-do-i-register-as-a-voter'],
      },
      {
        label: 'Kabataan at SK',
        slugs: [
          'sangguniang-kabataan-guide',
          'how-to-register-youth-and-youth-serving-organization-in-the-city',
        ],
      },
      {
        label: 'Serbisyo sa komunidad o libreng legal na payo',
        slugs: [
          'how-to-request-for-services-in-your-community',
          'how-to-request-for-free-legal-advice',
          'how-to-request-for-public-information',
        ],
      },
    ],
  },
];

export function ServiceWizard({ guides }: { guides: QcGuide[] }) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [needIndex, setNeedIndex] = useState<number | null>(null);

  const titleBySlug = new Map(guides.map((g) => [g.slug, g.title] as const));
  const knownSlugs = new Set(guides.map((g) => g.slug));
  const category = WIZARD.find((c) => c.id === categoryId) ?? null;
  const need = category && needIndex != null ? category.needs[needIndex] : null;
  const results = need ? need.slugs.filter((s) => knownSlugs.has(s)) : [];

  const reset = () => {
    setCategoryId(null);
    setNeedIndex(null);
  };

  return (
    <section className="wizard" aria-labelledby="wizard-heading">
      <h2 id="wizard-heading" className="wizard-title">
        Ano ang kailangan mo?
      </h2>
      <p className="stat-note">
        Piliin ang pinakamalapit na sagot - dadalhin ka namin sa tamang gabay. (Kung wala rito, gamitin
        ang search sa ibaba.)
      </p>

      <div className="chip-row" role="group" aria-label="Uri ng kailangan">
        {WIZARD.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip-btn"
            aria-pressed={categoryId === c.id}
            onClick={() => {
              setCategoryId(c.id);
              setNeedIndex(null);
            }}
          >
            <span aria-hidden="true">{c.emoji}</span> {c.label}
          </button>
        ))}
      </div>

      {category && (
        <div className="chip-row" role="group" aria-label="Ano ang pinaka-kailangan">
          {category.needs.map((n, i) => (
            <button
              key={n.label}
              type="button"
              className="chip-btn"
              aria-pressed={needIndex === i}
              onClick={() => setNeedIndex(i)}
            >
              {n.label}
            </button>
          ))}
        </div>
      )}

      <div aria-live="polite">
        {need && (
          <>
            <h3 className="wizard-subhead">Mga gabay para sa “{need.label}”</h3>
            {results.length === 0 ? (
              <p className="stat-note">Wala pang gabay para rito sa snapshot - subukan ang search.</p>
            ) : (
              <ul className="wizard-results">
                {results.map((slug) => (
                  <li key={slug}>
                    <Link to={`/services/${encodeURIComponent(slug)}`}>{titleBySlug.get(slug)}</Link>
                  </li>
                ))}
              </ul>
            )}
            <p>
              <button type="button" className="btn btn-outline btn-small" onClick={reset}>
                Simulan ulit
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}

