/**
 * Sync the Quezon City Council directory from qccouncil.quezoncity.gov.ph
 * into this portal (councilors by district, committees, contacts, photos,
 * and their listed ordinances/resolutions). The council site is a Next.js
 * app; this sync fetches the listing + profile pages server-side, extracts
 * the data, downloads photos (resized locally), and writes a committed
 * snapshot to public/qc-data/qc-council.json. The app itself has no
 * backend — re-run this (or let the weekly GitHub Action run it) to refresh.
 *
 * Run: bun run sync:council   (or: node scripts/sync-qc-council.mjs)
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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

/**
 * Cleaned profile HTML: these Next.js pages have no <main>, so climb from
 * the <h1> to the first ancestor holding substantial text, then strip
 * nav/scripts/styles and absolutize links/images. Falls back to <body>.
 */
function extractProfileHtml($) {
  let $root = $('h1').first();
  if ($root.length) {
    let node = $root;
    for (let i = 0; i < 8; i++) {
      const parent = node.parent();
      if (!parent.length || parent.is('body') || parent.is('html')) break;
      node = parent;
      if (clean(node.text()).length > 1500) break;
    }
    $root = node.clone();
  } else {
    $root = $('body').clone();
  }
  if (!$root.length) return '';
  $root.find('script, style, iframe, svg, nav, header, footer, aside, button, form').remove();
  // Drop the page banner (the portal renders its own heading/photo header).
  $root
    .find('*')
    .filter((_, el) => ((el.attribs?.class ?? '').toLowerCase().includes('inner-banner')))
    .remove();
  $root.find('*').each((_, el) => {
    for (const name of Object.keys(el.attribs ?? {})) {
      if (name.toLowerCase().startsWith('on') || name === 'style' || name === 'id') $(el).removeAttr(name);
    }
  });
  $root.removeAttr('id').removeAttr('class').removeAttr('style');
  $root.find('a[href]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    // Defense in depth: never carry script URL schemes into the snapshot.
    if (/^\s*(javascript|vbscript|livescript|data\s*:\s*text\/html)/i.test(href)) {
      $(el).removeAttr('href');
      return;
    }
    if (href.startsWith('/')) $(el).attr('href', absolutize(href));
  });
  $root.find('img[src]').each((_, el) => {
    $(el).attr('src', unwrapNextImage($(el).attr('src') ?? ''));
    $(el).attr('loading', 'lazy').attr('decoding', 'async');
  });
  return $root.html()?.trim() ?? '';
}

function extractProfileText($) {
  let $root = $('h1').first();
  if (!$root.length) return clean($('body').text());
  let node = $root;
  for (let i = 0; i < 8; i++) {
    const parent = node.parent();
    if (!parent.length || parent.is('body') || parent.is('html')) break;
    node = parent;
    if (clean(node.text()).length > 1500) break;
  }
  const $clone = node.clone();
  $clone.find('script, style, nav, header, footer, aside').remove();
  return clean($clone.text()).slice(0, 20000);
}

async function localizeProfileImages(profile) {
  if (!profile?.html) return;
  const urls = [...new Set([...profile.html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]))];
  for (const url of urls) {
    let local = null;
    if (url.startsWith('data:')) {
      // Inline base64 images would bloat the payload: decode, resize, store as files.
      const m = url.match(/^data:image\/[^;]+;base64,([\s\S]*)$/);
      if (!m) continue;
      try {
        const buf = await sharp(Buffer.from(m[1], 'base64'))
          .rotate()
          .resize({ width: 1024, withoutEnlargement: true })
          .jpeg({ quality: 78 })
          .toBuffer();
        const rel = `qc-media/council/${hash8(url)}.jpg`;
        await mkdir(new URL('.', new URL(`../public/${rel}`, import.meta.url)), { recursive: true });
        await writeFile(new URL(`../public/${rel}`, import.meta.url), buf);
        local = `/${rel}`;
      } catch {
        continue;
      }
    } else {
      local = await localizePhoto(url);
    }
    if (local) profile.html = profile.html.split(`src="${url}"`).join(`src="${local}"`);
  }
}

async function syncCouncilProfilePage(path, fallbackName) {
  try {
    const html = await fetchText(`${ORIGIN}${path}`);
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
    const bad = (s) => !s || /vice mayor|city secretary|city council/i.test(s);
    const name = !bad(heading) ? heading : !bad(ogTitle) ? ogTitle : fallbackName;
    const profileText = extractProfileText($);
    const idx = profileText.indexOf(name.split(' ').slice(-1)[0]);
    const bioText = idx >= 0 ? clean(profileText.slice(idx)).slice(0, 900) : null;
    return {
      name,
      photoRemote: photo,
      photo: null,
      bioText,
      html: extractProfileHtml($),
      text: profileText,
      sourceUrl: `${ORIGIN}${path}`,
    };
  } catch (err) {
    console.error(`  ${path} fetch failed: ${err.message}`);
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

  // No trailing slash: the site 308s /vice-mayor/ -> /vice-mayor.
  const viceMayor = await syncCouncilProfilePage('/vice-mayor', 'Gian Carlo G. Sotto');
  if (viceMayor?.photoRemote) viceMayor.photo = await localizePhoto(viceMayor.photoRemote);
  await localizeProfileImages(viceMayor);

  const citySecretary = await syncCouncilProfilePage('/city-secretary', 'City Secretary');
  if (citySecretary?.photoRemote) citySecretary.photo = await localizePhoto(citySecretary.photoRemote);
  await localizeProfileImages(citySecretary);

  // Never overwrite a good profile with null when a fetch fails: keep the
  // previously committed vice-mayor / city-secretary entries instead.
  let prevViceMayor = null;
  let prevCitySecretary = null;
  try {
    const prev = JSON.parse(
      await readFile(new URL('../public/qc-data/qc-council.json', import.meta.url), 'utf8'),
    );
    prevViceMayor = prev.viceMayor ?? null;
    prevCitySecretary = prev.citySecretary ?? null;
  } catch {
    // No previous snapshot to fall back on.
  }
  const finalViceMayor = viceMayor ?? prevViceMayor;
  const finalCitySecretary = citySecretary ?? prevCitySecretary;
  if (!viceMayor && prevViceMayor) console.log('Vice-mayor fetch failed — kept previous snapshot entry.');
  if (!citySecretary && prevCitySecretary) console.log('City-secretary fetch failed — kept previous snapshot entry.');

  const payload = {
    fetchedAt: new Date().toISOString(),
    source: `${ORIGIN}/councilors`,
    count: ok.length,
    viceMayor: finalViceMayor,
    citySecretary: finalCitySecretary,
    councilors: ok,
  };
  await mkdir(new URL('../public/qc-data/', import.meta.url), { recursive: true });
  await writeFile(
    new URL('../public/qc-data/qc-council.json', import.meta.url),
    `${JSON.stringify(payload)}\n`,
  );
  const withPhoto = ok.filter((c) => c.photo).length;
  console.log(`qc-council.json: ${ok.length} councilors (${withPhoto} with local photos), viceMayor=${finalViceMayor ? 'yes' : 'no'}, citySecretary=${finalCitySecretary ? 'yes' : 'no'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
