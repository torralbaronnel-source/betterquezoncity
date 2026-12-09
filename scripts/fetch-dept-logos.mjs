/**
 * Harvest official department logos from each office's official Facebook
 * page avatar (public record), for offices whose logo is NOT published in
 * the LGU departments listing. Every entry below is linked from the
 * office's own quezoncity.gov.ph page in the synced snapshot
 * (public/qc-data/qc-departments.json) — that link is the verification
 * chain. Avatars are downloaded once and committed under
 * public/qc-media/dept-logos/ (hotlinking fbcdn URLs would expire);
 * src/data/deptLogos.ts is generated from the same table.
 *
 * Usage: node scripts/fetch-dept-logos.mjs   (or: bun scripts/fetch-dept-logos.mjs)
 * Re-run only to refresh avatars; review each new image visually before
 * committing — a Facebook avatar can change to a photo/event graphic.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'qc-media', 'dept-logos');

const PAGES = [
  { slug: 'city-veterinary-department', fb: 'QCVDgovph' },
  { slug: 'local-economic-development-and-investment-promotions-office', fb: 'StartUpQuezonCity' },
  { slug: 'public-employment-service-office', fb: 'quezoncitypesomrc' },
  { slug: 'qc-center-for-children-with-disabilities-kabahagi', fb: 'KabahagiCenter' },
  { slug: 'quezon-city-anti-drug-abuse-advisory-council', fb: 'qcANTIDrugAbuseAdvisoryCouncil' },
  { slug: 'quezon-city-public-library', fb: 'quezoncitypubliclibrary' },
  { slug: 'quezon-memorial-circle-administration-offic', fb: 'quezonmemorialcircle.official' },
  { slug: 'small-business-and-cooperatives-devt-and-promotions-office', fb: 'QCSBCDPO' },
];

await mkdir(outDir, { recursive: true });

const entries = [];
for (const p of PAGES) {
  const url = `https://graph.facebook.com/${p.fb}/picture?type=large`;
  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get('content-type') ?? '';
    const ext = type.includes('png') ? 'png' : 'jpg';
    const rel = `/qc-media/dept-logos/${p.slug}.${ext}`;
    await writeFile(path.join(root, 'public', rel), buf);
    entries.push([p.slug, rel]);
    console.log(`OK  ${p.slug} <- facebook.com/${p.fb} (${buf.length} bytes)`);
  } catch (err) {
    console.warn(`SKIP ${p.slug} <- facebook.com/${p.fb}: ${err.message}`);
  }
}

const lines = entries.map(([slug, rel]) => `  '${slug}': '${rel}',`).join('\n');
const ts = `/**
 * Official department logos harvested from each office's official Facebook
 * page avatar (linked from the office's quezoncity.gov.ph page in the synced
 * snapshot — see scripts/fetch-dept-logos.mjs). Files live in
 * public/qc-media/dept-logos/. Only offices without a logo in the LGU
 * departments listing are listed here; Departments.tsx falls back to an
 * initials tile where no published logo exists. Do not add entries without
 * visually verifying the avatar is the office's logo/seal.
 */
export const DEPT_LOGOS: Record<string, string> = {
${lines}
};
`;
await writeFile(path.join(root, 'src', 'data', 'deptLogos.ts'), ts);
console.log(`Wrote src/data/deptLogos.ts (${entries.length} logos)`);
