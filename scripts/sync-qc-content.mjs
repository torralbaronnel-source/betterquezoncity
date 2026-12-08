/**
 * Sync Quezon City service guides + latest news from quezoncity.gov.ph into
 * this portal, so services live inside the site instead of redirecting out.
 *
 * The QC site's WP REST content endpoints are restricted by its security
 * plugin (Kadence, 401), so this sync uses the public sitemaps to enumerate
 * pages, then fetches each article page and extracts its content server-side.
 * Output is a committed JSON snapshot under src/data/generated/ — the app
 * itself has no backend and needs no runtime access to quezoncity.gov.ph.
 *
 * Run: bun run sync:qc   (or: node scripts/sync-qc-content.mjs)
 * Re-run whenever the city publishes new guides; review the diff before committing.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import * as cheerio from 'cheerio';

const ORIGIN = 'https://quezoncity.gov.ph';
const UA = 'BetterQuezonCity/0.1 (community portal sync; https://github.com/torralbaronnel-source)';
const CONCURRENCY = 4;
const NEWS_FETCH = 30;
const NEWS_KEEP = 12;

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

function extractArticle(html, pageUrl) {
  const $ = cheerio.load(html);
  const article = $('article').first();
  const heading = $('h1').first().text().trim();
  const ogTitle = $('meta[property="og:title"]').attr('content') ?? '';
  const title = cleanTitle(heading || ogTitle || $('title').text());
  const published = $('meta[property="article:published_time"]').attr('content') ?? null;

  const categories = (article.attr('class') ?? '')
    .split(/\s+/)
    .filter((c) => c.startsWith('category-') && c !== 'category-uncategorized')
    .map((c) => c.replace(/^category-/, ''));

  let root = $('#modal-ready').first();
  if (!root.length) root = article.find('.single-post-inner').first();
  if (!root.length) root = article;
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
    }
  });
  // Rewrite internal guide links to this portal's own service pages.
  $root.find('a[href]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    if (href.startsWith(`${ORIGIN}/qcitizen-guides/`)) {
      const slug = new URL(href).pathname.split('/').filter(Boolean).pop();
      if (slug) $(el).attr('href', `/services/${slug}`);
    }
  });
  $root.find('img').each((_, el) => {
    $(el).attr('loading', 'lazy').attr('decoding', 'async');
  });

  const htmlOut = $root.html()?.trim() ?? '';
  const text = $root.text().replace(/\s+/g, ' ').trim();
  const slug = new URL(pageUrl).pathname.split('/').filter(Boolean).pop() ?? pageUrl;
  return {
    slug,
    title,
    url: pageUrl,
    published,
    categories,
    html: htmlOut,
    text,
    excerpt: text.length > 220 ? `${text.slice(0, 220).trim()}…` : text,
  };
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

async function main() {
  await mkdir(new URL('../src/data/generated/', import.meta.url), { recursive: true });
  const newsOnly = process.argv.includes('--news-only');
  const write = async (name, items) => {
    const payload = { fetchedAt: new Date().toISOString(), source: ORIGIN, count: items.length, items };
    const path = new URL(`../src/data/generated/${name}`, import.meta.url);
    await writeFile(path, `${JSON.stringify(payload)}\n`);
    console.log(`${name}: ${items.length} items`);
  };
  if (!newsOnly) {
    const guides = await syncGuides();
    await write('qc-guides.json', guides);
    console.log(`Guides with empty content: ${guides.filter((g) => !g.html).length}`);
  }
  const news = await syncNews();
  await write('qc-news.json', news);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
