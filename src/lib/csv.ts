/**
 * Client-side CSV download helper — every data table on this transparency
 * portal should be reusable by the public without asking permission.
 * (Reuse still requires attribution to the original source agency/API
 * named on each page; see Terms of Use.)
 */
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void {
  const esc = (v: string | number): string => {
    let s = String(v ?? '');
    // CSV injection guard: spreadsheet apps execute leading =, +, -, @, |, %.
    if (/^\s*[=+\-@|%]/.test(s)) s = `'${s}`;
    // \r also forces quoting: some parsers treat bare CR as a row break,
    // which would let the remainder start a new (formula) record.
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    headers.map(esc).join(','),
    ...rows.map((r) => r.map(esc).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
