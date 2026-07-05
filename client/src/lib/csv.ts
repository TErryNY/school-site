/** Convert an array of records to CSV and trigger a browser download. */
export function exportCsv<T extends object>(
  rows: T[],
  filename: string,
  columns?: Array<{ key: keyof T; label: string }>,
) {
  if (rows.length === 0) return;
  const cols = columns ?? (Object.keys(rows[0]) as Array<keyof T>).map((k) => ({ key: k, label: String(k) }));

  const escape = (value: unknown) => {
    const str = value == null ? '' : String(value);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const header = cols.map((c) => escape(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escape(row[c.key])).join(',')).join('\n');
  const csv = `${header}\n${body}`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
