import { useEffect, useMemo, type ReactElement } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { GUIDE_EDITORIAL, type GuideStep } from '../data/guideEditorial';
import { ServiceCard } from '../components/ServiceCard';
import { IconArrowRight, IconExternal } from '../components/icons';
import {
  formatDate,
  loadGuidesPayload,
  loadNewsPayload,
  primaryCategory,
  rewriteQcHtmlLinks,
  type QcGuide,
  type QcNewsItem,
} from '../lib/qcContent';
import { useAsync } from '../lib/useAsync';
import { useLang } from '../lib/lang';
import { applySeo, setPageSeo } from '../lib/seo';
import { safeHref } from '../lib/url';
import { MedicalAssistancePage } from './MedicalAssistance';
import { AicsGuide, MaifipGuide, PcsoGuide } from './MedicalProgramGuides';
import { SafeSpacesGuide } from './SafeSpacesGuide';

type ArticleItem = QcGuide | QcNewsItem;

interface LoadedArticle {
  item: ArticleItem | null;
  relatedGuides: QcGuide[];
  relatedNews: QcNewsItem[];
}

async function loadArticle(kind: 'guide' | 'news', slug: string): Promise<LoadedArticle> {
  if (kind === 'guide') {
    const payload = await loadGuidesPayload();
    const item = payload.items.find((g) => g.slug === slug) ?? null;
    const relatedGuides = item
      ? payload.items
          .filter((g) => g.slug !== slug && primaryCategory(g) === primaryCategory(item))
          .slice(0, 3)
      : [];
    return { item, relatedGuides, relatedNews: [] };
  }
  const payload = await loadNewsPayload();
  const item = payload.items.find((n) => n.slug === slug) ?? null;
  return {
    item,
    relatedGuides: [],
    relatedNews: payload.items.filter((n) => n.slug !== slug).slice(0, 3),
  };
}

const BG_LABELS = ['Education:', 'Achievements & Recognitions:', 'Organizations & Affiliations:'];

function BackgroundSections({ text }: { text: string }) {
  const pattern = new RegExp(`(${BG_LABELS.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  const parts = text.split(pattern).filter((p) => p.trim().length > 0);
  if (parts.length <= 1) return <p>{text}</p>;
  const blocks: { label: string | null; body: string }[] = [];
  let label: string | null = null;
  let body = '';
  for (const part of parts) {
    if (BG_LABELS.includes(part.trim())) {
      if (label || body) blocks.push({ label, body: body.trim() });
      label = part.trim().replace(/:$/, '');
      body = '';
    } else {
      body += ` ${part}`;
    }
  }
  if (label || body.trim()) blocks.push({ label, body: body.trim() });
  return (
    <>
      {blocks.map((b, i) => (
        <div key={i}>
          {b.label && <h3>{b.label}</h3>}
          {b.body && <p>{b.body}</p>}
        </div>
      ))}
    </>
  );
}

function MeasureList({ title, items }: { title: string; items: { number: string; title: string; url: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={`measures-${title}`}>
      <h2 id={`measures-${title}`} className="page-h2">{title}</h2>
      <ul className="measure-list">
        {items.map((m) => (
          <li key={m.url}>
            <a href={m.url} target="_blank" rel="noreferrer">
              <span className="measure-num">{m.number}</span>{' '}
              <span>{m.title}</span> <IconExternal size={14} />
            </a>
          </li>
        ))}
      </ul>
      <p className="stat-note">PDFs open from the official council site (qccouncil.quezoncity.gov.ph).</p>
    </section>
  );
}

type GuideBucket = 'about' | 'requirements' | 'steps' | 'fees' | 'where' | 'notes';

function ownText(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll('ul, ol').forEach((n) => n.remove());
  // <br> carries no text, so textContent would fuse lines into one jumbled
  // string (e.g. office name + email + phone). Keep line breaks as '\n'.
  clone.querySelectorAll('br').forEach((n) => n.replaceWith('\n'));
  return (clone.textContent ?? '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function headingBucket(text: string): GuideBucket | 'generic' | null {
  const t = text.replace(/:\s*$/, '').trim();
  if (/^(requirements?|eligibility|qualifications?|what to bring|documents?)\b/i.test(t)) return 'requirements';
  if (/^(steps?|procedure|process|how to|mechanics)\b/i.test(t)) return 'steps';
  if (/^(fees?|charges?|costs?)\b/i.test(t)) return 'fees';
  if (/^(where|offices?|branches?|venues?|contact|schedule|operating hours)\b/i.test(t)) return 'where';
  if (/^(reminders?|notes?|tips?)\b/i.test(t)) return 'notes';
  if (t.length <= 80 && t === t.toUpperCase() && /[A-Z]/.test(t)) return 'generic';
  return null;
}

interface ParsedGuide {
  summary: string | null;
  requirements: string[];
  steps: string[];
  fees: string[];
  where: string[];
  notes: string[];
  extras: Array<{ title: string; items: string[] }>;
}

function parseGuideSections(html: string): ParsedGuide {
  const out: ParsedGuide = { summary: null, requirements: [], steps: [], fees: [], where: [], notes: [], extras: [] };
  if (typeof document === 'undefined' || !html) return out;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let bucket: GuideBucket = 'about';
  let extra: { title: string; items: string[] } | null = null;
  let aboutCount = 0;
  const push = (text: string) => {
    const t = text.trim();
    if (t.length < 2) return;
    if (extra) {
      if (extra.items.length < 60) extra.items.push(t);
    } else if (bucket === 'about') {
      // Summary = first two introductory paragraphs (capped), not just the first line.
      if (aboutCount < 2) {
        out.summary = out.summary ? `${out.summary} ${t}` : t;
        aboutCount += 1;
      }
    } else if (bucket === 'where') {
      // Contact blocks: each source line (office, email, phone) is its own
      // entry so they render on separate lines instead of one fused string.
      for (const line of t.split('\n')) {
        const l = line.trim();
        if (l.length >= 2 && out.where.length < 60) out.where.push(l);
      }
    } else if (out[bucket].length < 60) {
      out[bucket].push(t);
    }
  };
  doc.querySelectorAll('h1, h2, h3, h4, p, li').forEach((el) => {
    const text = ownText(el);
    if (!text) return;
    const isLi = el.tagName === 'LI';
    if (!isLi) {
      const b = headingBucket(text);
      if (b === 'generic') {
        extra = { title: text.replace(/:\s*$/, '').trim(), items: [] };
        out.extras.push(extra);
        return;
      }
      if (b) {
        bucket = b;
        extra = null;
        const rest = text.replace(/^[^:]{1,60}:\s*/, '').trim();
        if (rest.length > 12 && rest !== text) push(rest);
        return;
      }
    }
    push(text);
  });
  return out;
}

/**
 * Numbered process list: items marked withPrevious share the previous step
 * number (can be done together / in any order within that step). Used both
 * for the single process and for each alternative channel.
 */
function StepList({ steps }: { steps: GuideStep[] }) {
  const stepGroups: string[][] = [];
  for (const s of steps) {
    const item = typeof s === 'string' ? { text: s } : s;
    if (item.withPrevious && stepGroups.length > 0) {
      stepGroups[stepGroups.length - 1].push(item.text);
    } else {
      stepGroups.push([item.text]);
    }
  }
  return (
    <ol className="guide-steps">
      {stepGroups.map((group, gi) => (
        <li key={gi} className="guide-step">
          <span className="step-num" aria-hidden="true">{gi + 1}</span>
          <div>
            {group.length > 1 && (
              <strong>Step {gi + 1} — puwedeng gawin nang sabay-sabay:</strong>
            )}
            {group.length === 1 ? (
              <span>{group[0]}</span>
            ) : (
              <ul className="rules-list">
                {group.map((t, ti) => (
                  <li key={`${gi}-${ti}`}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Guide body: this portal's structured rendering first (at-a-glance summary,
 * what to prepare, process, fees/where, notes), full LGU text collapsed below
 * as the source. Editorial overrides (guideEditorial.ts) take precedence over
 * auto-extracted lists. Alternative channels render as separate numbered
 * lists so they are never read as one required sequence.
 */
function GuideBody({ guide }: { guide: QcGuide }) {
  const { t } = useLang();
  const override = GUIDE_EDITORIAL[guide.slug];
  const parsed = useMemo(() => (override ? null : parseGuideSections(guide.html || '')), [guide.html, override]);
  const what = override?.what ?? parsed?.summary ?? guide.excerpt;
  const bring = override?.bring ?? parsed?.requirements ?? [];
  const steps: GuideStep[] = override?.steps ?? parsed?.steps ?? [];
  const channels = override?.channels ?? [];
  const links = override?.links ?? [];
  const tips = override?.tips ?? parsed?.notes ?? [];
  const fees = override?.feesNote ?? (parsed && parsed.fees.length ? parsed.fees.join(' ') : null);
  const whereLines: string[] = override?.whereNote
    ? override.whereNote.split('\n').map((l) => l.trim()).filter(Boolean)
    : (parsed?.where ?? []);
  return (
    <>
      <section aria-labelledby="guide-at-a-glance">
        <h2 id="guide-at-a-glance" className="page-h2">Sa maikling salita</h2>
        <p>{what}</p>
        {!override && (
          <p className="stat-note">
            Ang summary at lists sa ibaba ay nakaayos mula sa LGU guide text; ang buong orihinal na
            guide ay nasa source section sa ibaba ng page na ito.
          </p>
        )}
        {bring.length > 0 && (
          <>
            <h3>Ano ang kailangang ihanda</h3>
            <ul className="rules-list">
              {bring.map((b, bi) => (
                <li key={bi}>{b}</li>
              ))}
            </ul>
          </>
        )}
        {(channels.length > 0 || steps.length > 0) && (
          <>
            <h3>Proseso (steps)</h3>
            <p className="stat-note">
              {channels.length > 0
                ? 'Pumili ng isang paraan lamang. May sariling step number ang bawat paraan sa ibaba.'
                : 'Naka-number ang steps ayon sa pagkakasunod-sunod. Ang mga item na pinagsama sa ilalim ng isang number ay puwedeng gawin nang sabay-sabay / kahit anong order sa loob ng step na iyon.'}
            </p>
            {channels.length > 0 ? (
              channels.map((c) => (
                <div key={c.title} className="guide-channel">
                  <h4>{c.title}</h4>
                  {c.note && <p className="stat-note">{c.note}</p>}
                  <StepList steps={c.steps} />
                </div>
              ))
            ) : (
              <StepList steps={steps} />
            )}
          </>
        )}
        {links.length > 0 && (
          <>
            <h3>Opisyal na links</h3>
            <ul className="rules-list">
              {links.map((l) => (
                <li key={l.url}>
                  <a href={safeHref(l.url)} target="_blank" rel="noreferrer">
                    {l.label} <IconExternal size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {fees && (
          <p>
            <strong>Bayad / halaga:</strong> {fees}
          </p>
        )}
        {whereLines.length > 0 && (
          <p>
            <strong>Saan / schedule:</strong>{' '}
            {whereLines.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(line) ? (
                  <a href={`mailto:${line}`}>{line}</a>
                ) : (
                  line
                )}
              </span>
            ))}
          </p>
        )}
        {tips.length > 0 && (
          <>
            <h3>Mga dapat tandaan</h3>
            <ul className="rules-list">
              {tips.map((t, ti) => (
                <li key={ti}>{t}</li>
              ))}
            </ul>
          </>
        )}
        {parsed?.extras.map(
          (ex, exIndex) =>
            ex.items.length > 0 && (
              // Heading text repeats on some pages (e.g. "DISTRICT 1" twice in
              // the markets guide), so the index is part of the key.
              <div key={`${ex.title}-${exIndex}`}>
                <h3>{ex.title}</h3>
                <ul className="rules-list">
                  {ex.items.map((item, ii) => (
                    <li key={ii}>{item}</li>
                  ))}
                </ul>
              </div>
            ),
        )}
      </section>
      <details style={{ marginTop: '1.5rem' }}>
        <summary>{t('Full LGU guide text (source)', 'Buong text ng LGU guide (source)')}</summary>
        {guide.html ? (
          <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(guide.html) }} />
        ) : (
          <p>{guide.text}</p>
        )}
      </details>
    </>
  );
}

export function ArticleDetail({ kind }: { kind: 'guide' | 'news' }) {
  const { slug = '' } = useParams();
  const { pathname } = useLocation();
  const { t } = useLang();
  const state = useAsync(() => loadArticle(kind, slug), [kind, slug]);
  const backTo = kind === 'guide' ? '/services' : '/news';
  const backLabel =
    kind === 'guide' ? t('All service guides', 'Lahat ng gabay') : t('All city news', 'Lahat ng balita');

  // Portal-owned guides (scripts/portal-guides.json): rendered by dedicated
  // portal pages instead of the LGU guide body. Object.hasOwn because a plain
  // lookup would return prototype members for slugs like "__proto__".
  const portalGuides: Record<string, ReactElement> = {
    'medical-assistance': <MedicalAssistancePage />,
    'doh-maifip-medical-assistance': <MaifipGuide />,
    'dswd-aics-medical-assistance': <AicsGuide />,
    'pcso-medical-assistance-program': <PcsoGuide />,
    'anti-bastos-law-ra-11313': <SafeSpacesGuide />,
  };
  const portalGuide =
    kind === 'guide' && Object.hasOwn(portalGuides, slug) ? portalGuides[slug] : undefined;

  // Per-article SEO (registered values override the generic route prefix in
  // applySeo; prerendered shells carry the same values in static HTML).
  // Portal-owned guides register too: otherwise navigating to them replaced
  // their prerendered title with the generic "Service Guide" prefix.
  useEffect(() => {
    const item = state.data?.item;
    if (!item) return;
    setPageSeo(pathname, {
      title: item.title,
      description:
        item.excerpt ||
        `${item.title} — Quezon City ${kind === 'guide' ? 'service guide: requirements, step-by-step process, fees, and issuing office' : 'government news article, LGU-published with official source linked'}.`,
      image: item.image,
      type: 'article',
    });
    applySeo(pathname);
  }, [state.data, portalGuide, pathname]);

  if (portalGuide) {
    return portalGuide;
  }

  if (state.loading) {
    return (
      <div className="page">
        <div className="container narrow">
          <div className="skeleton" aria-busy="true" aria-label="Loading article">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      </div>
    );
  }

  if (state.error || !state.data?.item) {
    return (
      <div className="page">
        <div className="container narrow">
          <p className="eyebrow eyebrow-dark">{t('Not in the snapshot', 'Wala sa snapshot')}</p>
          <h1>{t("We don't have this page here yet", 'Wala pa ang pahinang ito dito')}</h1>
          <p className="page-lede">
            {state.error
              ? t(`Loading failed: ${state.error}`, `Nabigo ang pag-load: ${state.error}`)
              : t(
                  `This ${kind === 'guide' ? 'guide' : 'article'} is not in the portal's current sync from quezoncity.gov.ph.`,
                  `Wala ang ${kind === 'guide' ? 'gabay' : 'artikulo'} na ito sa kasalukuyang sync ng portal mula sa quezoncity.gov.ph.`,
                )}{' '}
            {t('Browse what we have, or check the official site.', 'Tingnan ang meron kami, o bisitahin ang opisyal na site.')}
          </p>
          <div className="btn-row">
            {state.error && (
              <button type="button" className="btn btn-primary" onClick={state.retry}>
                {t('Try again', 'Subukan muli')}
              </button>
            )}
            <Link to={backTo} className="btn btn-outline">
              <IconArrowRight size={18} /> {backLabel}
            </Link>
            <a className="btn btn-outline" href="https://quezoncity.gov.ph" target="_blank" rel="noreferrer">
              {t('Official QC site', 'Opisyal na QC site')} <IconExternal size={18} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const item = state.data.item;
  const dateIso =
    kind === 'guide'
      ? item.modified
      : ((item as QcNewsItem).date ?? item.published ?? item.modified);
  const category =
    kind === 'guide' ? primaryCategory(item as QcGuide) : 'City news';

  return (
    <div className="page">
      <article className="container narrow">
        <p>
          <Link to={backTo} className="back-link">
            ← {backLabel}
          </Link>
        </p>
        <p className="eyebrow eyebrow-dark">{category}</p>
        <h1>{item.title}</h1>
        <p className="article-meta">
          Na-update {formatDate(dateIso)} · Source:{' '}
          <a href={safeHref(item.url)} target="_blank" rel="noreferrer">
            quezoncity.gov.ph <IconExternal size={14} />
          </a>
        </p>
        <p className="stat-note">
          <strong>LGU-published content.</strong>{' '}
          {kind === 'guide'
            ? 'Nakaayos na summary mula sa LGU guide. Ang buong orihinal na text ay nasa naka-collapse na source section sa ibaba; i-confirm ang requirements at bayad sa issuing office bago makipag-transaksyon.'
            : 'Sariling announcement ito ng city government, naka-mirror dito para madaling basahin — hindi independent reporting. Para sa audited, electoral, at statistical records, i-cross-check ang Budget, Elections, at Statistics pages (COA, COMELEC, PSA, at iba pang national sources).'}
        </p>

        {item.image && (
          <figure className="article-hero">
            <img
              src={item.image}
              alt={item.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </figure>
        )}

        {kind === 'guide' ? (
          <GuideBody guide={item as QcGuide} />
        ) : item.html ? (
          <div className="qc-content" dangerouslySetInnerHTML={{ __html: rewriteQcHtmlLinks(item.html) }} />
        ) : (
          <p>
            Hindi available ang buong text ng article na ito sa kasalukuyang snapshot. Basahin ito sa
            opisyal na site:{' '}
            <a href={safeHref(item.url)} target="_blank" rel="noreferrer">
              quezoncity.gov.ph <IconExternal size={14} />
            </a>
          </p>
        )}

        {state.data.relatedGuides.length > 0 && (
          <section aria-labelledby="related-guides-heading">
            <h2 id="related-guides-heading" className="page-h2">Mga kaugnay na guides</h2>
            <div className="cards">
              {state.data.relatedGuides.map((g) => (
                <ServiceCard key={g.slug} guide={g} />
              ))}
            </div>
          </section>
        )}

        {state.data.relatedNews.length > 0 && (
          <section aria-labelledby="related-news-heading">
            <h2 id="related-news-heading" className="page-h2">Marami pang balita ng lungsod</h2>
            <div className="cards">
              {state.data.relatedNews.map((n) => (
                <Link key={n.slug} className="card link-card" to={`/news/${n.slug}`}>
                  <span className="card-office">{formatDate(n.date ?? n.published ?? n.modified)}</span>
                  <h3>{n.title}</h3>
                  <p className="card-desc">{n.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}

export { MeasureList, BackgroundSections };
