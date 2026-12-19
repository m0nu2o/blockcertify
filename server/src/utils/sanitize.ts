export const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const stripHeaderCrLf = (str: string): string => str.replace(/[\r\n]+/g, ' ').trim();

// Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on CSV/XLSX exports
export const sanitizeSpreadsheetValue = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
};

export const sanitizeSpreadsheetRecord = (record: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(record)) {
    out[key] = sanitizeSpreadsheetValue(val);
  }
  return out;
};
