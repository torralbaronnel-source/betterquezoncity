/**
 * Sync Quezon City service guides + latest news from quezoncity.gov.ph into
 * this portal, so services live inside the site instead of redirecting out.
 *
 * The QC site's WP REST content endpoints are restricted by its security
 * plugin (Kadence, 401), so this sync uses the public sitemaps to enumerate
 * guides and the RSS feed for the newest posts, fetches each article page,
 * and extracts its content server-side. Featured + body images are downloaded
 * and resized locally under public/qc-media/images/ (the city site blocks
 * hotlinking). Output is a committed JSON snapshot under public/qc-data/
 * (fetched lazily at runtime, so it never bloats the JS bundle) — the app
 * itself has no backend.
 *
 * Run: bun run sync:qc   (or: node scripts/sync-qc-content.mjs [--news-only])
 * Re-run whenever the city publishes new guides; review the diff before committing.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import * as cheerio from 'cheerio';
import sharp from 'sharp';

const ORIGIN = 'https://quezoncity.gov.ph';
const UA = 'BetterQuezonCity/0.1 (community portal sync; https://github.com/torralbaronnel-source)';
const CONCURRENCY = 4;
const IMAGE_CONCURRENCY = 6;
const NEWS_FETCH = 30;
const NEWS_KEEP = 12;
const MAX_IMAGE_BYTES = 6_000_000;
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']);
const FEATURED_WIDTH = 800;

async function fetchText(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      lastError = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw lastError;
}

function parseSitemap(xml) {
  const entries = [];
  for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = block[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null;
    if (loc) entries.push({ loc: loc.trim(), lastmod });
  }
  return entries;
}

async function mapPool(items, limit, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += limit) {
    const batch = items.slice(i, i + limit);
    out.push(...(await Promise.all(batch.map((item, j) => fn(item, i + j)))));
  }
  return out;
}

const REMOVE_SELECTORS = [
  'script', 'style', 'iframe', 'embed', 'object', 'form', 'button', 'input',
  'select', 'textarea', 'nav', 'header', 'footer', 'aside', 'noscript', 'svg',
  'video', 'audio',
].join(', ');

function cleanTitle(raw) {
  return raw
    .replace(/\s*[-|]\s*Quezon City Government\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function absolutize(url) {
  if (!url || url.startsWith('data:') || url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#')) return url;
  try {
    return new URL(url, `${ORIGIN}/`).toString();
  } catch {
    return url;
  }
}

function extractArticle(html, pageUrl) {
  const $ = cheerio.load(html);
  const article = $('article').first();
  const heading = $('h1').first().text().trim();
  const ogTitle = $('meta[property="og:title"]').attr('content') ?? '';
  const title = cleanTitle(heading || ogTitle || $('title').text());
  const published = $('meta[property="article:published_time"]').attr('content') ?? null;
  const ogImage =
    $('meta[property="og:image"]').attr('content') ??
    $('meta[name="twitter:image"]').attr('content') ??
    null;

  const categories = (article.attr('class') ?? '')
    .split(/\s+/)
    .filter((c) => c.startsWith('category-') && c !== 'category-uncategorized')
    .map((c) => c.replace(/^category-/, ''));

  const candidates = [
    $('#modal-ready').first(),
    article.find('.single-post-inner').first(),
    article.find('.entry-content').first(),
    article,
    $('main').first(),
  ];
  let root =
    candidates.find((c) => c.length && c.text().trim().length >= 500) ??
    candidates.find((c) => c.length) ??
    article;
  const $root = root.clone();
  $root.removeAttr('id').removeAttr('class').removeAttr('style');
  $root.find(REMOVE_SELECTORS).remove();
  $root.find('[id]').each((_, el) => {
    const id = $(el).attr('id') ?? '';
    if (id.toLowerCase().includes('elevenlabs')) $(el).remove();
  });
  $root.find('*').each((_, el) => {
    for (const name of Object.keys(el.attribs ?? {})) {
      if (name.toLowerCase().startsWith('on') || name === 'style') $(el).removeAttr(name);
      if (name === 'srcset') {
        const fixed = $(el)
          .attr('srcset')
          .split(',')
          .map((part) => {
            const [u, ...rest] = part.trim().split(/\s+/);
            return [absolutize(u), ...rest].join(' ');
          })
          .join(', ');
        $(el).attr('srcset', fixed);
      }
    }
  });
  // Drop Facebook emoji images (noise) and absolutize remaining image URLs.
  $root.find('img').each((_, el) => {
    const src = $(el).attr('src') ?? '';
    if (src.includes('fbcdn.net')) {
      $(el).remove();
      return;
    }
    if (src) $(el).attr('src', absolutize(src));
  });
  // Rewrite internal guide links to this portal's own service pages; absolutize the rest.
  $root.find('a[href]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    if (href.startsWith(`${ORIGIN}/qcitizen-guides/`)) {
      const slug = new URL(href).pathname.split('/').filter(Boolean).pop();
      if (slug) $(el).attr('href', `/services/${slug}`);
      return;
    }
    if (href.startsWith('/')) $(el).attr('href', absolutize(href));
  });
  $root.find('img').each((_, el) => {
    $(el).attr('loading', 'lazy').attr('decoding', 'async');
  });

  const firstContentImage = $root.find('img[src]').first().attr('src') ?? null;
  const image = absolutize(ogImage ?? '') || firstContentImage;
  const htmlOut = $root.html()?.trim() ?? '';
  const text = $root.text().replace(/\s+/g, ' ').trim();
  const slug = new URL(pageUrl).pathname.split('/').filter(Boolean).pop() ?? pageUrl;
  return {
    slug,
    title,
    url: pageUrl,
    image: image || null,
    published,
    categories,
    html: htmlOut,
    text,
    excerpt: text.length > 220 ? `${text.slice(0, 220).trim()}…` : text,
  };
}

const hash8 = (url) => createHash('sha1').update(url).digest('hex').slice(0, 8);

async function downloadImage(url) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const ct = res.headers.get('content-type') ?? '';
      if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null;
      if (!ct.startsWith('image/')) return null;
      return buf;
    } catch {
      if (attempt === 2) return null;
      await new Promise((r) => setTimeout(r, 700 * attempt));
    }
  }
  return null;
}

/** Download featured (og) images, resize to cards width, rewrite item.image. */
async function localizeImages(items, label, { width = 1024, contentLimit = Infinity } = {}) {
  // A generic og:image shared by many guides makes a poor thumbnail: prefer
  // the guide's own first content image, else no featured image (icon card).
  const freq = new Map();
  for (const i of items) if (i.image) freq.set(i.image, (freq.get(i.image) ?? 0) + 1);
  for (const item of items) {
    if (item.image && (freq.get(item.image) ?? 0) > 15) {
      item.image = item.html.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? null;
    }
  }
  const featuredUrls = [...new Set(items.map((i) => i.image).filter(Boolean))];
  // Also localize body images: quezoncity.gov.ph sends
  // Cross-Origin-Resource-Policy: same-site, so hotlinked body images are
  // blocked in browsers (ERR_BLOCKED_BY_RESPONSE.NotSameSite).
  const contentUrls = new Set();
  for (const item of items) {
    let seen = 0;
    for (const m of item.html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      if (m[1].startsWith('data:')) continue;
      seen += 1;
      if (seen <= contentLimit) contentUrls.add(m[1]);
    }
  }
  const allUrls = [...new Set([...featuredUrls, ...contentUrls])];
  console.log(`${label}: downloading ${allUrls.length} images (featured + body)…`);
  const files = new Map(); // url -> { rel, buf }
  await mapPool(allUrls, IMAGE_CONCURRENCY, async (url) => {
    const buf = await downloadImage(url);
    if (!buf) return;
    try {
      const resized = await sharp(buf)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .jpeg({ quality: 78 })
        .toBuffer();
      files.set(url, { rel: `qc-media/images/${hash8(url)}.jpg`, buf: resized });
    } catch {
      /* keep remote URL */
    }
  });
  let bytes = 0;
  for (const { rel, buf } of files.values()) {
    const dest = new URL(`../public/${rel}`, import.meta.url);
    await mkdir(new URL('.', dest), { recursive: true });
    await writeFile(dest, buf);
    bytes += buf.length;
  }
  for (const item of items) {
    const got = item.image ? files.get(item.image) : undefined;
    if (got) item.image = `/${got.rel}`;
    for (const [url, f] of files) {
      item.html = item.html.split(`src="${url}"`).join(`src="/${f.rel}"`);
    }
    item.html = item.html.replace(/ srcset="[^"]*"/g, '');
    if (Number.isFinite(contentLimit)) {
      let kept = 0;
      item.html = item.html.replace(/<img\b[^>]*>/g, (tag) => {
        kept += 1;
        return kept <= contentLimit ? tag : '';
      });
    }
  }
  console.log(`${label}: localized ${files.size}/${allUrls.length} images (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
}

async function syncGuides() {
  const index = await fetchText(`${ORIGIN}/sitemap_index.xml`);
  const guideMapLoc = index.match(/https:\/\/quezoncity\.gov\.ph\/[^<\s]*qcitizen-guides-sitemap\.xml/)?.[0];
  if (!guideMapLoc) throw new Error('QCitizen guides sitemap not found in sitemap index');
  const entries = parseSitemap(await fetchText(guideMapLoc));
  console.log(`Guides: ${entries.length} URLs in sitemap`);
  const results = await mapPool(entries, CONCURRENCY, async (entry, i) => {
    try {
      const item = extractArticle(await fetchText(entry.loc), entry.loc);
      return { ...item, modified: entry.lastmod };
    } catch (err) {
      console.error(`  failed [${i + 1}/${entries.length}] ${entry.loc}: ${err.message}`);
      return null;
    }
  });
  return results.filter(Boolean);
}

async function syncNews() {
  // The main RSS feed lists the newest posts first (sitemap order is not
  // chronological on this site, and the REST API is restricted).
  const feedXml = await fetchText(`${ORIGIN}/feed/`);
  const pool = [...feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map((m) => {
      const loc = m[1].match(/<link>([^<]+)<\/link>/)?.[1]?.split('?')[0];
      const pub = m[1].match(/<pubDate>([^<]+)<\/pubDate>/)?.[1];
      if (!loc) return null;
      return { loc, lastmod: pub ? new Date(pub).toISOString() : null };
    })
    .filter(Boolean)
    .slice(0, NEWS_FETCH);
  console.log(`News: fetching ${pool.length} newest posts from the RSS feed`);
  const results = await mapPool(pool, CONCURRENCY, async (entry) => {
    try {
      const item = extractArticle(await fetchText(entry.loc), entry.loc);
      return { ...item, modified: entry.lastmod, date: item.published ?? entry.lastmod };
    } catch (err) {
      console.error(`  failed news ${entry.loc}: ${err.message}`);
      return null;
    }
  });
  return results
    .filter(Boolean)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, NEWS_KEEP);
}

const MIRROR_SECTIONS = new Set([
  'program',
  'departments',
  'public-notice',
  'district-action-offices',
  'end-of-trip-cycling-eot-facility',
  'public-servants',
]);

const SEED_PATHS = [
  '/departments/',
  '/quezon-city-barangay-officials/',
  '/qc-organizational-chart/',
  '/quezon-city-government-directory/',
  '/contact-us/',
  '/about-the-city-government/',
  '/about-the-city-government/history/',
  '/programs/',
  '/public-notices/',
  '/news-and-media/',
  '/places/',
  '/qcitizen-guides/',
  '/office-of-the-city-mayor/',
  '/departments/city-budget-department/',
  '/departments/citizen-services-department/',
  '/departments/quezon-city-disaster-and-risk-reduction-management-office/',
];

/** Pages linked from guides/news (plus UI seeds), mirrored so links stay inside the portal. */
function collectMirrorUrls(items) {
  const paths = new Set(SEED_PATHS);
  for (const item of items) {
    for (const m of item.html.matchAll(/href="(https:\/\/quezoncity\.gov\.ph[^"]*)"/g)) {
      try {
        const u = new URL(m[1]);
        const p = u.pathname.endsWith('/') ? u.pathname : `${u.pathname}/`;
        const seg = p.split('/').filter(Boolean)[0] ?? '';
        if (MIRROR_SECTIONS.has(seg)) paths.add(p);
      } catch {
        /* ignore malformed */
      }
    }
  }
  return [...paths].sort();
}

async function syncLinkedPages(sourceItems) {
  const paths = collectMirrorUrls(sourceItems);
  console.log(`Mirror pages: ${paths.length} unique linked/seed pages`);
  const results = await mapPool(paths, CONCURRENCY, async (path, i) => {
    const url = `${ORIGIN}${path}`;
    try {
      const item = extractArticle(await fetchText(url), url);
      return { ...item, path, modified: item.published };
    } catch (err) {
      console.error(`  failed mirror [${i + 1}/${paths.length}] ${path}: ${err.message}`);
      return null;
    }
  });
  return results.filter(Boolean);
}

/** Rewrite city-site links to internal routes (guides → /services, mirrored pages → /inside). */
function rewriteLinks(items, guides, pages) {
  const map = new Map();
  for (const g of guides) map.set(`/qcitizen-guides/${g.slug}/`, `/services/${g.slug}`);
  for (const p of pages) map.set(p.path, `/inside${p.path}`);
  for (const item of items) {
    item.html = item.html.replace(/href="(https:\/\/quezoncity\.gov\.ph([^"]*))"/g, (m, _full, rest) => {
      const cut = rest.search(/[?#]/);
      const pathOnly = cut >= 0 ? rest.slice(0, cut) : rest;
      const suffix = cut >= 0 ? rest.slice(cut) : '';
      const norm = pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
      const hit = map.get(norm);
      return hit ? `href="${hit}${suffix}"` : m;
    });
  }
}

async function main() {
  await mkdir(new URL('../public/qc-data/', import.meta.url), { recursive: true });
  const newsOnly = process.argv.includes('--news-only');
  const write = async (name, items) => {
    const payload = { fetchedAt: new Date().toISOString(), source: ORIGIN, count: items.length, items };
    const path = new URL(`../public/qc-data/${name}`, import.meta.url);
    await writeFile(path, `${JSON.stringify(payload)}\n`);
    console.log(`${name}: ${items.length} items`);
  };
  const news = await syncNews();
  if (newsOnly) {
    await localizeImages(news, 'News');
    rewriteLinks(news, [], []);
    await write('qc-news.json', news);
    console.log('Done (news only — linked-page mirrors unchanged).');
    return;
  }
  const guides = await syncGuides();
  const pages = await syncLinkedPages([...guides, ...news]);
  await localizeImages(guides, 'Guides');
  await localizeImages(news, 'News');
  await localizeImages(pages, 'Mirror pages', { width: 800, contentLimit: 6 });
  rewriteLinks([...guides, ...news, ...pages], guides, pages);
  await write('qc-guides.json', guides);
  await write('qc-news.json', news);
  await write('qc-pages.json', pages);
  console.log(`Guides with empty content: ${guides.filter((g) => !g.html).length}`);
  console.log(`Guides with featured image: ${guides.filter((g) => g.image).length}/${guides.length}`);
  console.log(`Mirror pages with empty content: ${pages.filter((p) => !p.html).length}`);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
