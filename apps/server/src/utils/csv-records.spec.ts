import { toCsvRecords } from './csv-records';

const header = ['date', 'description', 'amount'];

describe('toCsvRecords', () => {
  it('reads a header row by name, in any order, and numbers data from line 2', () => {
    const result = toCsvRecords([
      ['Amount', 'Date', 'Description', 'Balance'],
      ['-3.5', '01/01/2025', 'Coffee', '10'],
    ]);

    expect(result.firstRowNumber).toBe(2);
    expect(result.records).toEqual([
      {
        amount: '-3.5',
        date: '01/01/2025',
        description: 'Coffee',
        balance: '10',
      },
    ]);
  });

  it('strips a BOM from the first header', () => {
    const result = toCsvRecords([
      ['\uFEFFdate', 'description', 'amount'],
      ['01/01/2025', 'Coffee', '-3.5'],
    ]);

    expect(result.records).toHaveLength(1);
    expect(result.headers).toEqual(header);
  });

  it('treats a 3-column first row of date, text, number as data, numbered from line 1', () => {
    const result = toCsvRecords([
      ['01/01/2025', 'Groceries', '-45.90'],
      ['03/01/2025', 'Salary', '2500'],
    ]);

    expect(result.firstRowNumber).toBe(1);
    expect(result.headers).toEqual(header);
    expect(result.records).toEqual([
      { date: '01/01/2025', description: 'Groceries', amount: '-45.90' },
      { date: '03/01/2025', description: 'Salary', amount: '2500' },
    ]);
  });

  it('accepts a thousands-separated amount and a BOM in a headerless first row', () => {
    const result = toCsvRecords([['\uFEFF2025-01-03', 'Salary', '4,330.61']]);

    expect(result.firstRowNumber).toBe(1);
    expect(result.records).toEqual([
      { date: '2025-01-03', description: 'Salary', amount: '4,330.61' },
    ]);
  });

  it('prefers the header when the first row names the columns', () => {
    const result = toCsvRecords([header, ['01/01/2025', 'Coffee', '-3.5']]);

    expect(result.firstRowNumber).toBe(2);
    expect(result.records).toHaveLength(1);
  });

  it.each([
    ['other header names', ['Transaction Date', 'Memo', 'Amount']],
    ['first cell is not a date', ['Posted', 'Coffee', '-3.5']],
    ['a header-like word', ['Booking date', 'Coffee', '-3.5']],
    ['amount is not a number', ['01/01/2025', 'Coffee', 'abc']],
    ['amount is empty', ['01/01/2025', 'Coffee', '']],
    ['description is empty', ['01/01/2025', '', '-3.5']],
    ['two columns', ['01/01/2025', 'Coffee']],
    ['four columns', ['01/01/2025', 'Coffee', '-3.5', 'x']],
  ])('does not treat the first row as data when: %s', (_label, row) => {
    const result = toCsvRecords([row, ['01/01/2025', 'Coffee', '-3.5']]);

    // it stays the header row, so the usual "missing column" error applies
    expect(result.firstRowNumber).toBe(2);
    expect(result.records).toHaveLength(1);
    expect(result.headers).toEqual(row.map((h) => h.toLowerCase()));
  });

  it('returns no records for an empty file', () => {
    expect(toCsvRecords([])).toMatchObject({ headers: [], records: [] });
  });
});
