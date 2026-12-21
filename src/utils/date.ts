/**
 * Parses SQLite UTC timestamps ("YYYY-MM-DD HH:MM:SS") and standard ISO strings safely
 * across all JS engines without producing Invalid Date.
 */
export function parseTimestampMs(raw: unknown): number {
  if (raw == null) return 0;
  const str = String(raw).trim();
  if (!str) return 0;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(\.\d+)?$/.test(str)) {
    const ms = Date.parse(`${str.replace(' ', 'T')}Z`);
    return Number.isNaN(ms) ? 0 : ms;
  }
  const ms = Date.parse(str);
  return Number.isNaN(ms) ? 0 : ms;
}

export function formatIndonesianShortDate(raw: unknown, withYear = false): string {
  const ms = parseTimestampMs(raw);
  if (!ms) return '-';
  return new Date(ms).toLocaleDateString('id-ID', withYear
    ? { day: '2-digit', month: 'short', year: 'numeric' }
    : { day: '2-digit', month: 'short' }
  );
}
