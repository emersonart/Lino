import type { DateFormatOption } from '../types/resume';

/**
 * Normalizes a free-form date string (e.g. "2022-03", "03/2022", "2022", "15.03.2022")
 * into the user's selected display format while preserving custom text dates gracefully.
 */
export function formatSingleDate(raw: string | undefined, format: DateFormatOption): string {
  const value = (raw ?? '').trim();
  if (!value) return '';

  // Match YYYY-MM-DD or DD/MM/YYYY or DD.MM.YYYY or YYYY-MM or MM/YYYY or YYYY
  const isoFull = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoFull) {
    const [, y, m, d] = isoFull;
    const mm = m.padStart(2, '0');
    const dd = d.padStart(2, '0');
    if (format === 'yyyy') return y;
    if (format === 'mm_yyyy') return `${mm}/${y}`;
    return `${dd}.${mm}.${y}`;
  }

  const isoMonth = value.match(/^(\d{4})[-/](\d{1,2})$/);
  if (isoMonth) {
    const [, y, m] = isoMonth;
    const mm = m.padStart(2, '0');
    if (format === 'yyyy') return y;
    if (format === 'mm_yyyy') return `${mm}/${y}`;
    return `01.${mm}.${y}`;
  }

  const slashMonth = value.match(/^(\d{1,2})\/(\d{4})$/);
  if (slashMonth) {
    const [, m, y] = slashMonth;
    const mm = m.padStart(2, '0');
    if (format === 'yyyy') return y;
    if (format === 'mm_yyyy') return `${mm}/${y}`;
    return `01.${mm}.${y}`;
  }

  const dotFull = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dotFull) {
    const [, d, m, y] = dotFull;
    const dd = d.padStart(2, '0');
    const mm = m.padStart(2, '0');
    if (format === 'yyyy') return y;
    if (format === 'mm_yyyy') return `${mm}/${y}`;
    return `${dd}.${mm}.${y}`;
  }

  return value;
}

export function formatDateRange(
  start: string | undefined,
  end: string | undefined,
  current: boolean | undefined,
  format: DateFormatOption,
  presentLabel: string,
): string {
  const s = formatSingleDate(start, format);
  const e = current ? presentLabel : formatSingleDate(end, format);

  if (s && e) return `${s} — ${e}`;
  if (s) return s;
  if (e) return e;
  return '';
}
