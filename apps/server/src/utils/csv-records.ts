import { parseAmount } from './parse-amount';
import { parseDate } from './parse-date';

export const CSV_COLUMNS = ['date', 'description', 'amount'] as const;

export type CsvRecord = Record<string, string>;

const normaliseHeader = (h: string) =>
  h
    .replace(/^\uFEFF/, '') // remove BOM
    .trim()
    .toLowerCase();

// Without a header row there are no names, so the three columns are
// positional: date, text, number. Anything else is not treated as data.
const looksLikeDataRow = (row: string[]): boolean => {
  if (row.length !== CSV_COLUMNS.length) return false;
  const [date, description, amount] = row.map((c) => c.replace(/^\uFEFF/, ''));
  return (
    parseDate(date) !== null &&
    description.trim() !== '' &&
    amount.trim() !== '' &&
    !Number.isNaN(parseAmount(amount))
  );
};

/**
 * Turns raw CSV rows into records keyed by column name.
 * A first row naming date, description and amount is the header; otherwise a
 * 3-column first row that looks like data means the file has no header.
 * `firstRowNumber` is the line of the first record, for error messages.
 */
export const toCsvRecords = (
  rows: string[][],
): { headers: string[]; records: CsvRecord[]; firstRowNumber: number } => {
  const headers = rows[0]?.map(normaliseHeader) ?? [];
  const hasHeader = CSV_COLUMNS.every((c) => headers.includes(c));

  if (!hasHeader && rows.length && looksLikeDataRow(rows[0])) {
    return {
      headers: [...CSV_COLUMNS],
      records: rows.map((row) => ({
        date: row[0].replace(/^\uFEFF/, ''),
        description: row[1],
        amount: row[2],
      })),
      firstRowNumber: 1,
    };
  }

  return {
    headers,
    records: rows
      .slice(1)
      .map((row) => Object.fromEntries(headers.map((h, i) => [h, row[i]]))),
    firstRowNumber: 2,
  };
};
