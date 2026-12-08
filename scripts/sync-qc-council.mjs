/**
 * Sync the Quezon City Council directory from qccouncil.quezoncity.gov.ph
 * into this portal (councilors by district, committees, contacts, photos,
 * and their listed ordinances/resolutions). The council site is a Next.js
 * app; this sync fetches the listing + profile pages server-side, extracts
 * the data, downloads photos (resized locally), and writes a committed
 * snapshot to src/data/generated/qc-council.json. The app itself has no
 * backend — re-run this (or let the weekly GitHub Action run it) to refresh.
 *
 * Run: bun run sync:council   (or: node scripts/sync-qc-council.mjs)
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import * as cheerio from 'cheerio';
import sharp from 'sharp';
import { Agent, fetch as undiciFetch } from 'undici';

// qccouncil.quezoncity.gov.ph serves an incomplete certificate chain:
// curl/browsers tolerate it, Node OpenSSL does not. These are public
// read-only sync GETs, so verification is relaxed for this script only.
const councilAgent = new Agent({ connect: { rejectUnauthorized: false } });
const fetch2 = (url, opts = {}) => undiciFetch(url, { ...opts, dispatcher: councilAgent });

const ORIGIN = 'https://qccouncil.quezoncity.gov.ph';
const UA = 'BetterQuezonCity/0.1 (community portal sync; https://github.com/torralbaronnel-source)';
const CONCURRENCY = 4;
const MAX_IMAGE_BYTES = 6_000_000;

async function fetchText(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch2(url, {
        headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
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

async function mapPool(items, limit, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += limit) {
    const batch = items.slice(i, i + limit);
    out.push(...(await Promise.all(batch.map((item, j) => fn(item, i + j)))));
  }
  return out;
}

const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
const hash8 = (url) => createHash('sha1').update(url).digest('hex').slice(0, 8);
const slugify = (name) =>
  name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function titleCaseName(raw) {
  const roman = new Set(['II', 'III', 'IV', 'V', 'VI']);
  const cap = (part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
  return raw
    .split(' ')
    .map((w) => {
      const bare = w.replace(/["']/g, '');
      if (bare.length <= 1 || bare.includes('.') || roman.has(bare.toUpperCase())) return w.toUpperCase();
      // Quoted initialisms without vowels stay uppercase ("TJ"); words like "DOC" title-case.
      if (w.includes('"') && /^[A-Z]+$/.test(bare) && bare.length <= 3 && !/[AEIOU]/.test(bare)) {
        return w.toUpperCase();
      }
      return w
        .split('-')
        .map((part) => {
          const lead = part.startsWith('"') ? '"' : '';
          const trail = part.endsWith('"') ? '"' : '';
          return lead + cap(part.replace(/["']/g, '')) + trail;
        })
        .join('-');
    })
    .join(' ');
}

function absolutize(url) {
  if (!url || url.startsWith('data:')) return url;
  try {
    return new URL(url, `${ORIGIN}/`).toString();
  } catch {
    return url;
  }
}

/** Next.js image URLs wrap the original (CloudFront) URL in ?url= — unwrap it. */
function unwrapNextImage(src) {
  const abs = absolutize(src);
  try {
    const u = new URL(abs);
    if (u.pathname === '/_next/image') {
      const raw = u.searchParams.get('url');
      if (raw) return absolutize(decodeURIComponent(raw));
    }
    return abs;
  } catch {
    return abs;
  }
}

async function downloadResize(url, width) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch2(url, {
        headers: { 'user-agent': UA },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) { console.warn(`  photo download failed ${url}: HTTP ${res.status}`); return null; }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null;
      if (!(res.headers.get('content-type') ?? '').startsWith('image/')) return null;
      return await sharp(buf)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .jpeg({ quality: 78 })
        .toBuffer();
    } catch (err) {
      if (attempt === 2) {
        console.warn(`  photo download failed ${url}: ${err.message}`);
        return null;
      }
      await new Promise((r) => setTimeout(r, 700 * attempt));
    }
  }
  return null;
}

async function localizePhoto(url) {
  if (!url) return null;
  const buf = await downloadResize(url, 512);
  if (!buf) return null;
  const rel = `qc-media/council/${hash8(url)}.jpg`;
  const dest = new URL(`../public/${rel}`, import.meta.url);
  await mkdir(new URL('.', dest), { recursive: true });
  await writeFile(dest, buf);
  return `/${rel}`;
}

/** Assign each profile link its district by walking the listing DOM after the H1. */
function parseListing(html) {
  const $ = cheerio.load(html);
  const els = $('*').toArray();
  let started = false;
  let district = null;
  const byHref = new Map();
  const order = [];
  for (const el of els) {
    const $el = $(el);
    if (!started) {
      if (el.tagName?.toLowerCase() === 'h1' && clean($el.text()) === 'City Councilors') started = true;
      continue;
    }
    if ($el.children().length === 0) {
      const t = clean($el.text());
      if (/^District [1-6]$/.test(t) || t === 'Ex-Officio') district = t;
    }
    if (el.tagName?.toLowerCase() === 'a') {
      const href = $el.attr('href') ?? '';
      if (/^\/councilors\/.+/.test(href) && district && !byHref.has(href)) {
        byHref.set(href, district);
        order.push(href);
      }
    }
  }
  // Fallback: chunks of six in listing order (D1..D6), last two ex-officio.
  // Also used when the tabs render before all cards (every link gets the
  // last tab's district), which the traversal above cannot distinguish.
  if (order.length < 30 || new Set(byHref.values()).size <= 1) {
    const all = [];
    $('a[href^="/councilors/"]').each((_, e) => {
      const href = $(e).attr('href');
      if (href && /^\/councilors\/.+/.test(href) && !all.includes(href)) all.push(href);
    });
    const labels = ['District 1', 'District 2', 'District 3', 'District 4', 'District 5', 'District 6', 'Ex-Officio'];
    all.forEach((href, i) => byHref.set(href, labels[Math.min(Math.floor(i / 6), 6)]));
    return { byHref, order: all };
  }
  return { byHref, order };
}

function extractMeasures($) {
  const ordinances = [];
  const resolutions = [];
  const seen = new Set();
  $('a[href$=".pdf"]').each((_, e) => {
    const url = $(e).attr('href') ?? '';
    if (seen.has(url)) return;
    seen.add(url);
    const number = clean($(e).text()).replace(/\.\.+$/, '').trim();
    const container = $(e).closest('li, div, p');
    let title = clean(container.text())
      .replace(number, '')
      .replace(/\.\.+Read more$/i, '')
      .replace(/^[:\s]+/, '')
      .trim();
    const item = { number, title, url };
    if (url.includes('/ordinances/')) ordinances.push(item);
    else if (url.includes('/resolutions/')) resolutions.push(item);
  });
  return { ordinances, resolutions };
}

function extractProfile(html, href, district) {
  const $ = cheerio.load(html);
  const rawSlug = decodeURIComponent(href.split('/').filter(Boolean).pop() ?? '');
  const name = titleCaseName(rawSlug);
  const mainText = clean($('main').text() || $('body').text());

  const nameIdx = mainText.indexOf(rawSlug);
  const afterName = nameIdx >= 0 ? mainText.slice(nameIdx + rawSlug.length) : '';
  const committee = clean(afterName.split('CONTACT INFO')[0]).slice(0, 400) || null;

  const email = mainText.match(/[\w.+-]+@quezoncity\.gov\.ph/i)?.[0] ?? null;
  const address =
    clean(mainText.match(/CONTACT INFO\s*(.*?)\s*E-mail Address/i)?.[1] ?? '') || null;

  const backgroundText =
    clean(mainText.match(/BACKGROUND:?\s*(.*?)\s*LEGISLATIVE MEASURES/i)?.[1] ?? '') || null;

  const authorHref = $('a[href*="?author="]').first().attr('href') ?? '';
  const authorId = authorHref.match(/author=(\d+)/)?.[1] ?? null;

  const ogImage = $('meta[property="og:image"]').attr('content') ?? null;
  const bannerEl = $('img')
    .filter((_, e) => decodeURIComponent($(e).attr('src') ?? '').includes('/banners/authors/'))
    .first();
  const bannerImg = bannerEl.attr('src') ?? null;
  const photo = unwrapNextImage(ogImage ?? bannerImg ?? '');

  const { ordinances, resolutions } = extractMeasures($);

  return {
    slug: slugify(name),
    name,
    rawName: rawSlug,
    district,
    committee,
    email,
    address,
    backgroundText,
    authorId,
    photoRemote: photo || null,
    photo: null,
    ordinances,
    resolutions,
    sourceUrl: `${ORIGIN}${href}`,
  };
}

async function syncViceMayor() {
  try {
    const html = await fetchText(`${ORIGIN}/vice-mayor`);
    const $ = cheerio.load(html);
    const heading = clean($('h1').text());
    const mainText = clean($('main').text() || $('body').text());
    const ogImage = $('meta[property="og:image"]').attr('content') ?? null;
    const bannerEl = $('img')
      .filter((_, e) => decodeURIComponent($(e).attr('src') ?? '').includes('/banners/authors/'))
      .first();
    const photoRaw = ogImage ?? bannerEl.attr('src') ?? null;
    const photo = photoRaw ? unwrapNextImage(photoRaw) : null;
    const ogTitle = clean($('meta[property="og:title"]').attr('content') ?? '').replace(/\s*[-|].*$/, '').trim();
    const badHeading = !heading || /vice mayor|city council/i.test(heading);
    const name = !badHeading
      ? heading
      : ogTitle && !/vice mayor|city council/i.test(ogTitle)
        ? ogTitle
        : 'Gian Carlo G. Sotto';
    const idx = mainText.indexOf(name.split(' ').slice(-1)[0]);
    const bioText = idx >= 0 ? clean(mainText.slice(idx)).slice(0, 900) : null;
    return { name, photoRemote: photo, photo: null, bioText, sourceUrl: `${ORIGIN}/vice-mayor` };
  } catch (err) {
    console.error(`  vice-mayor fetch failed: ${err.message}`);
    return null;
  }
}

async function main() {
  const listingHtml = await fetchText(`${ORIGIN}/councilors`);
  const { byHref, order } = parseListing(listingHtml);
  console.log(`Councilors: ${order.length} profile links`);

  const councilors = await mapPool(order, CONCURRENCY, async (href, i) => {
    const district = byHref.get(href) ?? 'General';
    const url = new URL(href, ORIGIN).toString();
    try {
      const html = await fetchText(url);
      return extractProfile(html, href, district);
    } catch (err) {
      console.error(`  failed [${i + 1}/${order.length}] ${href}: ${err.message}`);
      return null;
    }
  });
  const ok = councilors.filter(Boolean);

  console.log('Downloading council photos…');
  await mapPool(ok, 6, async (c) => {
    if (c.photoRemote) c.photo = await localizePhoto(c.photoRemote);
  });

  const viceMayor = await syncViceMayor();
  if (viceMayor?.photoRemote) viceMayor.photo = await localizePhoto(viceMayor.photoRemote);

  const payload = {
    fetchedAt: new Date().toISOString(),
    source: `${ORIGIN}/councilors`,
    count: ok.length,
    viceMayor,
    councilors: ok,
  };
  await mkdir(new URL('../src/data/generated/', import.meta.url), { recursive: true });
  await writeFile(
    new URL('../src/data/generated/qc-council.json', import.meta.url),
    `${JSON.stringify(payload)}\n`,
  );
  const withPhoto = ok.filter((c) => c.photo).length;
  console.log(`qc-council.json: ${ok.length} councilors (${withPhoto} with local photos), viceMayor=${viceMayor ? 'yes' : 'no'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
