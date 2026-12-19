// Runs before dev and build; writes public/qc-data-manifest.json from the
// committed snapshots in public/qc-data so /data-sources can show each
// dataset's source, item count and last sync date without downloading the
// payloads themselves. Regenerated on every build, so it always matches the
// committed snapshots.
import { readFileSync, readdirSync, writeFileSync } from 'fs';

const LABELS = {
  'qc-guides.json': 'Service guides',
  'qc-news.json': 'City news',
  'qc-pages.json': 'Mirrored LGU pages',
  'qc-departments.json': 'Mirrored LGU department pages',
  'qc-programs.json': 'Mirrored LGU program pages',
  'qc-barangays.json': 'Barangay directory',
  'qc-health-centers.json': 'Health centers',
  'qc-servants.json': 'Public servant profiles',
  'qc-issuances.json': 'Legislative issuances (EO/MC/ordinances/resolutions/reports)',
  'qc-council.json': 'City Council directory',
  'qc-zonal.json': 'BIR zonal values',
  'qc-psa2024.json': 'PSA 2024 barangay population',
};

const shortSource = (source) => {
  if (!source) return '—';
  if (/^https?:\/\//.test(source)) {
    try {
      return new URL(source).hostname;
    } catch {
      return source;
    }
  }
  return source.length > 90 ? `${source.slice(0, 90).trimEnd()}…` : source;
};

const entries = [];
for (const file of readdirSync('public/qc-data').sort()) {
  // Slim files are derived listing payloads, not sources.
  if (!file.endsWith('.json') || file.endsWith('-slim.json')) continue;
  try {
    const payload = JSON.parse(readFileSync(`public/qc-data/${file}`, 'utf8'));
    entries.push({
      file,
      label: LABELS[file] ?? file.replace(/^qc-|\.json$/g, ''),
      fetchedAt: payload.fetchedAt ?? null,
      source: shortSource(payload.source),
      count: typeof payload.count === 'number' ? payload.count : (payload.items?.length ?? null),
    });
  } catch (err) {
    console.warn(`skipped ${file}: ${err.message}`);
  }
}
entries.sort((a, b) => String(b.fetchedAt ?? '').localeCompare(String(a.fetchedAt ?? '')));
writeFileSync(
  'public/qc-data-manifest.json',
  `${JSON.stringify({ generatedAt: new Date().toISOString(), entries })}\n`,
);
console.log(`qc-data-manifest.json written (${entries.length} snapshots)`);
