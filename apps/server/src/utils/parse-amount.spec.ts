import { parseAmount } from './parse-amount';

describe('parseAmount', () => {
  it.each([
    ['4,330.61', 4330.61],
    ['-1,000.00', -1000],
    ['+2,500', 2500],
    ['1,234,567.89', 1234567.89],
    [' 4,330.61 ', 4330.61],
    ['-3.5', -3.5],
    ['1000', 1000],
  ])('reads %p as %p', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  it.each(['1,50', '12,34,567', '1,2345', ',500', '1,000,', '4.330,61', 'abc'])(
    'rejects %p instead of guessing',
    (input) => {
      expect(parseAmount(input)).toBeNaN();
    },
  );
});
