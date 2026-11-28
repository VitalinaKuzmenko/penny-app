// Comma only counts as a thousands separator in proper groups of three
// ("4,330.61", "-1,000"), so "1,50" and "12,34,567" stay invalid, not misread.
const GROUPED_NUMBER = /^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/;

// Anything that isn't comma-grouped behaves exactly like Number(value)
export const parseAmount = (value: string): number => {
  const trimmed = value.trim();
  return Number(
    GROUPED_NUMBER.test(trimmed) ? trimmed.replace(/,/g, '') : trimmed,
  );
};
