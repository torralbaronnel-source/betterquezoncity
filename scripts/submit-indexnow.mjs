// Submit the site's URLs to IndexNow (Bing, Yandex, Seznam, Naver, DuckDuckGo
// via Bing) so they re-crawl changed pages. Google does not use IndexNow.
//
// The key file must already be LIVE at
// https://betterquezoncity.org/<KEY>.txt (public/<KEY>.txt), so run this
// after deploying. IndexNow accepts up to 10,000 URLs per request.
//
// Usage: node scripts/submit-indexnow.mjs
import { readFileSync } from 'fs';

const KEY = '4beb982982cc85032474a0c7601b471f';
const HOST = 'betterquezoncity.org';
const SITE = `https://${HOST}`;

const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

// Confirm the key file is live before submitting (IndexNow rejects otherwise).
const keyCheck = await fetch(`${SITE}/${KEY}.txt`);
const keyText = keyCheck.ok ? (await keyCheck.text()).trim() : '';
if (keyText !== KEY) {
  console.error(
    `Key file ${SITE}/${KEY}.txt is not live yet (status ${keyCheck.status}). Deploy first, then run this script.`,
  );
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: urls,
  }),
});
console.log(`IndexNow: submitted ${urls.length} URLs -> HTTP ${res.status}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
