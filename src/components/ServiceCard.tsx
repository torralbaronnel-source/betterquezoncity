import type { ComponentType } from 'react';
import type { ServiceEntry } from '../data/qc';
import {
  IconBook,
  IconBriefcase,
  IconCard,
  IconCash,
  IconExternal,
  IconHealth,
  IconLeaf,
  IconShield,
  IconUsers,
  type IconProps,
} from './icons';

const CATEGORY_ICONS: Record<string, ComponentType<IconProps>> = {
  'Certificates & IDs': IconCard,
  'Business & Livelihood': IconBriefcase,
  'Tax & Payments': IconCash,
  'Social Services': IconUsers,
  Health: IconHealth,
  Education: IconBook,
  'Public Safety': IconShield,
  Environment: IconLeaf,
  'Online Services': IconExternal,
};

export function ServiceCard({ service }: { service: ServiceEntry }) {
  const Icon = CATEGORY_ICONS[service.category] ?? IconCard;
  return (
    <article className="card">
      <span className="card-icon" aria-hidden="true">
        <Icon size={24} />
      </span>
      <h3>{service.name}</h3>
      <p className="card-office">{service.office}</p>
      <p className="card-desc">{service.description}</p>
      <a
        className="card-link"
        href={service.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`${service.name} — open the official guide`}
      >
        Official guide <IconExternal size={16} />
      </a>
    </article>
  );
}
