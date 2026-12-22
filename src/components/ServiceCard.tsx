import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import type { QcGuideCard } from '../lib/qcContent';
import { primaryCategory } from '../lib/qcContent';
import { useLang } from '../lib/lang';
import {
  IconArrowRight,
  IconBook,
  IconBriefcase,
  IconCard,
  IconCash,
  IconHealth,
  IconLeaf,
  IconPin,
  IconScale,
  IconShield,
  IconUsers,
  type IconProps,
} from './icons';

const CATEGORY_ICONS: Record<string, ComponentType<IconProps>> = {
  Business: IconBriefcase,
  Employment: IconBriefcase,
  Health: IconHealth,
  'COVID-19': IconHealth,
  Emergency: IconShield,
  Safety: IconShield,
  Payments: IconCash,
  Documents: IconCard,
  Clearances: IconCard,
  Youth: IconBook,
  Education: IconBook,
  Welfare: IconUsers,
  Assistance: IconUsers,
  Residents: IconUsers,
  Environment: IconLeaf,
  'Places to Visit': IconPin,
  Cases: IconScale,
  Housing: IconUsers,
  Activities: IconBook,
};

export function ServiceCard({ guide }: { guide: QcGuideCard }) {
  const { t } = useLang();
  const category = primaryCategory(guide);
  const Icon = CATEGORY_ICONS[category] ?? IconCard;
  return (
    <article className="card">
      {guide.image && (
        <img
          className="card-thumb"
          src={guide.image}
          alt={guide.title}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
      <span className="card-icon" aria-hidden="true">
        <Icon size={24} />
      </span>
      <p className="card-office">{category}</p>
      <h3>{guide.title}</h3>
      <p className="card-desc">{guide.excerpt}</p>
      <Link
        className="card-link"
        to={`/services/${guide.slug}`}
        aria-label={t(`Read guide: ${guide.title}`, `Basahin ang gabay: ${guide.title}`)}
      >
        {t('Read guide here', 'Basahin ang gabay')} <IconArrowRight size={16} />
      </Link>
    </article>
  );
}
