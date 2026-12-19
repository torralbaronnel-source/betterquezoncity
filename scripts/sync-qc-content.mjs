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
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
    // Defense in depth: never carry script URL schemes into the snapshot.
    if (/^\s*(javascript|vbscript|livescript|data\s*:\s*text\/html)/i.test(href)) {
      $(el).removeAttr('href');
      return;
    }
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
  for (const i of items) i.html = i.html ?? '';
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
  return mergePortalGuides(results.filter(Boolean));
}

// Portal-owned guides (not published by the LGU) live in
// scripts/portal-guides.json and are merged into every sync so daily syncs
// never drop them. Their slugs are rendered by dedicated portal pages
// (see ArticleDetail) rather than the LGU guide body.
async function mergePortalGuides(items) {
  try {
    const raw = await readFile(new URL('./portal-guides.json', import.meta.url), 'utf8');
    const portal = JSON.parse(raw);
    const bySlug = new Map(items.map((i) => [i.slug, i]));
    for (const entry of portal) bySlug.set(entry.slug, entry);
    const merged = [...bySlug.values()];
    console.log(`Portal guides: merged ${portal.length} portal-owned entr${portal.length === 1 ? 'y' : 'ies'} (${merged.length} total)`);
    return merged;
  } catch (err) {
    console.warn(`portal-guides merge skipped: ${err.message}`);
    return items;
  }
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

async function sitemapEntries(file) {
  return parseSitemap(await fetchText(`${ORIGIN}/${file}`));
}

function toPath(loc) {
  try {
    const p = new URL(loc).pathname;
    return p.endsWith('/') ? p : `${p}/`;
  } catch {
    return null;
  }
}

/** Every sub-sitemap URL once (dept/program posts also appear in post sitemaps). */
async function allSitemapPaths() {
  const index = await fetchText(`${ORIGIN}/sitemap_index.xml`);
  const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const paths = new Set();
  await mapPool(files, CONCURRENCY, async (loc) => {
    try {
      for (const e of parseSitemap(await fetchText(loc))) {
        const p = toPath(e.loc);
        if (p) paths.add(p);
      }
    } catch (err) {
      console.error(`  sitemap failed ${loc}: ${err.message}`);
    }
  });
  return paths;
}

async function fetchMirrorSet(paths, label) {
  const list = [...paths].sort();
  console.log(`${label}: ${list.length} unique pages`);
  const results = await mapPool(list, CONCURRENCY, async (path, i) => {
    const url = `${ORIGIN}${path}`;
    try {
      const item = extractArticle(await fetchText(url), url);
      return { ...item, path, modified: item.published };
    } catch (err) {
      console.error(`  failed mirror [${i + 1}/${list.length}] ${path}: ${err.message}`);
      return null;
    }
  });
  return results.filter(Boolean);
}

/**
 * Mirrored pages split by first path segment into separate lazy payloads
 * (qc-pages.json, qc-departments.json, qc-programs.json) so a mirror page
 * never downloads the whole corpus. Enumeration: every departments and
 * program URL from all sitemaps, every top-level page from
 * page-sitemap.xml, plus seeds and guide/news-linked pages.
 */
async function syncMirrorSets(sourceItems) {
  const linked = collectMirrorUrls(sourceItems);
  const every = await allSitemapPaths();
  const topPages = (await sitemapEntries('page-sitemap.xml')).map((e) => toPath(e.loc)).filter(Boolean);
  const departments = new Set();
  const programs = new Set();
  const pages = new Set();
  const assign = (p) => {
    if (!p || p === '/') return;
    const seg = p.split('/').filter(Boolean)[0] ?? '';
    if (seg === 'departments') departments.add(p);
    else if (seg === 'program') programs.add(p);
    else pages.add(p);
  };
  for (const p of every) {
    const seg = p.split('/').filter(Boolean)[0] ?? '';
    if (seg === 'departments' || seg === 'program' || seg === 'qc-profile') assign(p);
  }
  for (const p of [...topPages, ...linked]) assign(p);
  const [pageItems, deptItems, programItems] = [
    await fetchMirrorSet(pages, 'Mirror pages (top/seed/linked)'),
    await fetchMirrorSet(departments, 'Mirror pages (departments)'),
    await fetchMirrorSet(programs, 'Mirror pages (programs)'),
  ];
  return { pages: pageItems, departments: deptItems, programs: programItems };
}

function labeled(text, re) {
  return text.match(re)?.[1]?.trim().replace(/\s+/g, ' ') ?? null;
}

async function syncStructured(sitemapFile, label, parse) {
  const entries = await sitemapEntries(sitemapFile);
  console.log(`${label}: ${entries.length} URLs in sitemap`);
  const results = await mapPool(entries, CONCURRENCY, async (entry, i) => {
    try {
      const item = extractArticle(await fetchText(entry.loc), entry.loc);
      return parse(item);
    } catch (err) {
      console.error(`  failed ${label} [${i + 1}/${entries.length}] ${entry.loc}: ${err.message}`);
      return null;
    }
  });
  return results.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
}

function cellText(html, labelRe) {
  const m = html.match(new RegExp(`${labelRe}[\\s\\S]*?<\\/td>\\s*<td>([\\s\\S]*?)<\\/td>`, 'i'));
  if (!m) return null;
  return m[1]
    .split(/<br\s*\/?>/i)
    .map((s) =>
      s
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;?/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean);
}

function parseBarangay(item) {
  const t = item.text;
  const addrIdx = t.search(/\bAddress\s*:/i);
  const intro = addrIdx > 0 ? t.slice(0, addrIdx).trim() : null;
  const officialsIdx = t.search(/Punong Barangay\s*:/i);
  const councilors = cellText(item.html, 'Barangay Councilors') ?? [];
  const avgHH = cellText(item.html, 'Average Household Size');
  const voters = cellText(item.html, 'Number of Registered Voters');
  return {
    slug: item.slug,
    name: item.title,
    url: item.url,
    image: item.image,
    intro,
    address: labeled(t, /Address\s*:\s*(.+?)(?=\s*Contact Number)/i),
    phone: labeled(t, /Contact Number\s*:\s*(.+?)(?=\s*Email address)/i),
    email: labeled(t, /Email address\s*:\s*(\S+@\S+)/i)?.replace(/Official$/i, '') ?? null,
    punongBarangay: labeled(t, /Punong Barangay\s*:\s*(.+?)(?=\s*Need to Know|\s*Barangay Councilors|$)/i),
    skChairperson: labeled(t, /SK Chairperson\s*:?\s*(.+?)(?=\s*Barangay Population|$)/i),
    // SK kagawad rosters are absent from current LGU profile pages; parsed when published.
    skCouncilors: [
      ...new Set(
        (cellText(item.html, 'SK Kagawads?|SK Councilors?|Members? of the Sangguniang Kabataan') ?? [])
          .map((n) => n.replace(/&nbsp;?/gi, ' ').trim())
          .filter(Boolean),
      ),
    ],
    skSecretary: labeled(t, /SK Secretary\s*:?\s*(.+?)(?=\s*SK Treasurer|\s*Barangay Population|$)/i),
    skTreasurer: labeled(t, /SK Treasurer\s*:?\s*(.+?)(?=\s*Barangay Population|$)/i),
    population: labeled(t, /Barangay Population\s*:?\s*([\d,]+)/i),
    households: labeled(t, /Number of Households\s*:?\s*([\d,]+)/i),
    councilors,
    averageHouseholdSize: avgHH?.[0] ?? null,
    registeredVoters: voters ?? [],
    officials: officialsIdx >= 0 ? t.slice(officialsIdx).trim() : null,
    text: t,
    html: '',
  };
}

function parseHealthCenter(item) {
  const t = item.text;
  const rest = t.startsWith(item.title) ? t.slice(item.title.length).trim() : t;
  const phones = [...rest.matchAll(/09\d{2}[\s-]?\d{3}[\s-]?\d{4}|\(\d{2,3}\)\s?\d{3,4}-\d{4}|\d{3,4}-\d{4}|\b\d{7,8}\b/g)];
  const last = phones[phones.length - 1];
  return {
    slug: item.slug,
    name: item.title,
    url: item.url,
    image: item.image,
    address: last ? rest.slice(0, last.index).trim() || null : rest || null,
    phone: last ? last[0] : null,
    text: t,
    html: '',
  };
}

/**
 * Health-center pages use a different template (.healthcenter-box with a
 * location/phone list) that the generic article extractor misses, so parse
 * them directly. Falls back to the generic text parse when no box exists.
 */
async function syncHealthCenters() {
  const entries = await sitemapEntries('health_centers-sitemap.xml');
  console.log(`Health centers: ${entries.length} URLs in sitemap`);
  const results = await mapPool(entries, CONCURRENCY, async (entry, i) => {
    try {
      const html = await fetchText(entry.loc);
      const $ = cheerio.load(html);
      const box = $('.healthcenter-box').first();
      if (!box.length) {
        return parseHealthCenter(extractArticle(html, entry.loc));
      }
      const name =
        cleanTitle(box.find('.healthcenter-title').first().text().trim()) ||
        cleanTitle($('meta[property="og:title"]').attr('content') ?? '');
      let address = null;
      let phone = null;
      box.find('li').each((_, li) => {
        const text = $(li).text().replace(/\s+/g, ' ').trim();
        if (!text) return;
        const icon = $(li).find('i').attr('class') ?? '';
        if (icon.includes('location')) address = text;
        else if (icon.includes('phone')) phone = text;
        else if (!address) address = text;
        else if (!phone) phone = text;
      });
      const slug = new URL(entry.loc).pathname.split('/').filter(Boolean).pop() ?? entry.loc;
      return {
        slug,
        name,
        url: entry.loc,
        image: $('meta[property="og:image"]').attr('content') ?? null,
        address,
        phone,
        text: [name, address, phone].filter(Boolean).join(' '),
        html: '',
      };
    } catch (err) {
      console.error(`  failed Health centers [${i + 1}/${entries.length}] ${entry.loc}: ${err.message}`);
      return null;
    }
  });
  return results.filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
}

function parseServant(item) {
  return {
    slug: item.slug,
    name: item.title,
    url: item.url,
    image: item.image,
    text: item.text,
    html: item.html,
  };
}

/** Rewrite city-site links to internal routes (guides → /services, mirrored pages → /inside). */
function rewriteLinks(items, guides, pages) {
  const map = new Map();
  for (const g of guides) map.set(`/qcitizen-guides/${g.slug}/`, `/services/${g.slug}`);
  for (const p of pages) map.set(p.path, `/inside${p.path}`);
  for (const item of items) {
    item.html = item.html
      .replace(/href="https:\/\/quezoncity\.gov\.ph\/brgy-directory\/([^"/]+)\/?"/g, 'href="/government/barangay/$1"')
      .replace(/href="https:\/\/quezoncity\.gov\.ph\/health_centers\/([^"/]+)\/?"/g, 'href="/health-centers"')
      .replace(/href="https:\/\/quezoncity\.gov\.ph\/public-servants\/([^"/]+)\/?"/g, 'href="/government/official/$1"');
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

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchIssuanceRows(term) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${ORIGIN}/wp-admin/admin-ajax.php?action=getpostsfordatatables`, {
        method: 'POST',
        headers: { 'user-agent': UA, 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ term }),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for term ${term}`);
      const json = await res.json();
      return Array.isArray(json?.data) ? json.data : [];
    } catch (err) {
      lastError = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw lastError;
}

/**
 * Legislative issuances (Executive Orders, Memorandum Circulars, Ordinances,
 * Resolutions, Annual Reports, Transparency Reports). The LGU listing pages
 * load their tables via AJAX (DataTables + admin-ajax getpostsfordatatables,
 * term from data-qc-publicnotice-term), so the generic mirror sync only ever
 * captured empty table shells. Fetch each term's rows directly and store a
 * structured snapshot for the fact-checked Public Notices page.
 */
async function syncPublicNoticesIssuances() {
  const listings = [
    { path: '/public-notices/executive-orders/', type: 'Executive Order' },
    { path: '/public-notices/memorandum-circulars/', type: 'Memorandum Circular' },
    { path: '/public-notices/ordinance/', type: 'Ordinance' },
    { path: '/public-notices/resolutions/', type: 'Resolution' },
    { path: '/public-notices/annual-reports/', type: 'Annual Report' },
    { path: '/public-notices/transparency-report/', type: 'Transparency Report' },
  ];
  const items = [];
  for (const listing of listings) {
    const html = await fetchText(`${ORIGIN}${listing.path}`);
    const terms = [...new Set([...html.matchAll(/data-qc-publicnotice-term="([^"]+)"/g)].map((m) => m[1]))];
    console.log(`${listing.type}: ${terms.length} term(s)`);
    for (const term of terms) {
      const rows = await fetchIssuanceRows(term);
      for (const row of rows) {
        items.push({
          type: listing.type,
          term,
          title: decodeEntities(String(row.title ?? '')),
          date: row.date ?? null,
          views: Number.isFinite(Number(row.views)) ? Number(row.views) : null,
          url: row.link ?? null,
        });
      }
    }
  }
  items.sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')));
  return items;
}

async function main() {
  await mkdir(new URL('../public/qc-data/', import.meta.url), { recursive: true });
  const write = async (name, items) => {
    const payload = { fetchedAt: new Date().toISOString(), source: ORIGIN, count: items.length, items };
    const path = new URL(`../public/qc-data/${name}`, import.meta.url);
    await writeFile(path, `${JSON.stringify(payload)}\n`);
    console.log(`${name}: ${items.length} items`);
  };
  const newsOnly = process.argv.includes('--news-only');
  if (process.argv.includes('--mirror-only')) {
    const readItems = async (name) => {
      try {
        return JSON.parse(await readFile(new URL(`../public/qc-data/${name}`, import.meta.url), 'utf8')).items ?? [];
      } catch {
        return [];
      }
    };
    const guides = await readItems('qc-guides.json');
    const news = await readItems('qc-news.json');
    const { pages, departments, programs } = await syncMirrorSets([...guides, ...news]);
    await localizeImages(pages, 'Mirror pages', { width: 800, contentLimit: 6 });
    await localizeImages(departments, 'Departments', { width: 800, contentLimit: 6 });
    await localizeImages(programs, 'Programs', { width: 800, contentLimit: 6 });
    const allPages = [...pages, ...departments, ...programs];
    rewriteLinks(allPages, guides, allPages);
    await write('qc-pages.json', pages);
    await write('qc-departments.json', departments);
    await write('qc-programs.json', programs);
    console.log(`Mirror pages with empty content: ${allPages.filter((p) => !p.html).length}`);
    console.log('Done (mirror only — guides/news/structured unchanged).');
    return;
  }
  if (process.argv.includes('--issuances-only')) {
    const issuances = await syncPublicNoticesIssuances();
    await write('qc-issuances.json', issuances);
    console.log('Done (issuances only — other snapshots unchanged).');
    return;
  }
  if (process.argv.includes('--structured-only')) {
    const barangays = await syncStructured('brgy-directory-sitemap.xml', 'Barangays', parseBarangay);
    const healthCenters = await syncHealthCenters();
    const servants = await syncStructured('qcservants-sitemap.xml', 'Public servants', parseServant);
    await localizeImages(barangays, 'Barangays');
    await localizeImages(healthCenters, 'Health centers');
    await localizeImages(servants, 'Public servants');
    const dropHtml = (items) => items.map(({ html, ...rest }) => rest);
    await write('qc-barangays.json', dropHtml(barangays));
    await write('qc-health-centers.json', dropHtml(healthCenters));
    await write('qc-servants.json', servants);
    console.log(`Barangays parsed: ${barangays.filter((b) => b.punongBarangay).length}/${barangays.length} with Punong Barangay`);
    console.log('Done (structured only).');
    return;
  }
  const news = await syncNews();
  if (newsOnly) {
    await localizeImages(news, 'News');
    rewriteLinks(news, [], []);
    await write('qc-news.json', news);
    console.log('Done (news only — linked-page mirrors unchanged).');
    return;
  }
  const guides = await syncGuides();
  const issuances = await syncPublicNoticesIssuances();
  const { pages, departments, programs } = await syncMirrorSets([...guides, ...news]);
  const barangays = await syncStructured('brgy-directory-sitemap.xml', 'Barangays', parseBarangay);
  const healthCenters = await syncHealthCenters();
  const servants = await syncStructured('qcservants-sitemap.xml', 'Public servants', parseServant);
  await localizeImages(guides, 'Guides');
  await localizeImages(news, 'News');
  await localizeImages(pages, 'Mirror pages', { width: 800, contentLimit: 6 });
  await localizeImages(departments, 'Departments', { width: 800, contentLimit: 6 });
  await localizeImages(programs, 'Programs', { width: 800, contentLimit: 6 });
  await localizeImages(barangays, 'Barangays');
  await localizeImages(healthCenters, 'Health centers');
  await localizeImages(servants, 'Public servants');
  const allPages = [...pages, ...departments, ...programs];
  rewriteLinks([...guides, ...news, ...allPages], guides, allPages);
  const dropHtml = (items) => items.map(({ html, ...rest }) => rest);
  await write('qc-guides.json', guides);
  await write('qc-news.json', news);
  await write('qc-pages.json', pages);
  await write('qc-departments.json', departments);
  await write('qc-programs.json', programs);
  await write('qc-barangays.json', dropHtml(barangays));
  await write('qc-health-centers.json', dropHtml(healthCenters));
  // Servants keep their html (same as --structured-only): officials pages
  // render the full profile text from it; dropping it here loses content.
  await write('qc-servants.json', servants);
  await write('qc-issuances.json', issuances);
  console.log(`Guides with empty content: ${guides.filter((g) => !g.html).length}`);
  console.log(`Guides with featured image: ${guides.filter((g) => g.image).length}/${guides.length}`);
  console.log(`Mirror pages with empty content: ${allPages.filter((p) => !p.html).length}`);
  console.log(`Barangays parsed: ${barangays.filter((b) => b.punongBarangay).length}/${barangays.length} with Punong Barangay`);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
