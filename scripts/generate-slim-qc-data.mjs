// Runs before dev and build (chained after generate-sitemap.mjs); writes
// slim listing payloads under public/qc-data/ from the synced snapshots.
// The full payloads carry every guide's html+text (~1.2 MB of the 1.29 MB
// guides file) for article pages, but listing surfaces (Home cards, news
// teasers) only render slug/title/image/dates/categories/excerpt — serving
// them the full payload made first load download and JSON.parse ~20x the
// data it displayed. ArticleDetail/Services keep using the full payloads.
import { readFileSync, writeFileSync } from 'fs';

const GUIDE_FIELDS = ['slug', 'title', 'image', 'published', 'modified', 'categories', 'excerpt'];
const NEWS_FIELDS = [...GUIDE_FIELDS, 'date'];

function slimFile(file, fields) {
  const payload = JSON.parse(readFileSync(`public/qc-data/${file}.json`, 'utf8'));
  const items = (payload.items ?? []).map((item) => {
    const out = {};
    for (const f of fields) out[f] = item[f] ?? null;
    return out;
  });
  const slim = { fetchedAt: payload.fetchedAt, source: payload.source, count: items.length, items };
  writeFileSync(`public/qc-data/${file}-slim.json`, JSON.stringify(slim) + '\n');
  console.log(`${file}-slim.json written (${items.length} items, ${Math.round(JSON.stringify(slim).length / 1024)}KB)`);
}

slimFile('qc-guides', GUIDE_FIELDS);
slimFile('qc-news', NEWS_FIELDS);
