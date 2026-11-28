/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { Box, Divider, Paper, Typography } from '@mui/material';
import Image, { StaticImageData } from 'next/image';
import { useParams } from 'next/navigation';
import { useDashboardFilters } from '@/providers/FilterContext';
import { getIncomeExpenseStacked } from '@/requests/charts/getIncomeExpenseStacked';
import { ApiError } from '@/utils/clientApiFetch';
import { formatCurrencyLabel } from '@/utils/formatCurrency';
import { interpolate } from '@/utils/interpolate';
import { STAT_CARD_STYLES } from '@/components/StatCards/statCardStyles';
import ErrorBanner from '@/components/ErrorBanner/ErrorBanner';
import { UiError } from '@/types/interfaces';

interface AverageCardsProps {
  pennysViewPageText: Record<string, any>;
}

interface Averages {
  income: number;
  expense: number;
  savings: number;
}

interface AveragePeriod {
  year: number;
  months: number;
  startDate: string;
  endDate: string;
}

const LOCALES: Record<string, string> = {
  en: 'en-GB',
  ru: 'ru-RU',
  ua: 'uk-UA',
};

// Full months from January up to the last finished month of the year.
// null when the year has no finished month yet (January now, or a future year).
const getAveragePeriod = (
  year: number,
  now = new Date(),
): AveragePeriod | null => {
  const currentYear = now.getFullYear();
  if (year > currentYear) return null;

  const lastMonth = year < currentYear ? 11 : now.getMonth() - 1;
  if (lastMonth < 0) return null;

  const lastDay = new Date(Date.UTC(year, lastMonth + 1, 0));

  return {
    year,
    months: lastMonth + 1,
    startDate: `${year}-01-01`,
    endDate: lastDay.toISOString().slice(0, 10),
  };
};

const formatRange = (period: AveragePeriod, lang: string) => {
  const locale = LOCALES[lang] ?? 'en-GB';
  const monthName = (m: number) =>
    new Date(Date.UTC(period.year, m, 1)).toLocaleString(locale, {
      month: 'short',
      timeZone: 'UTC',
    });

  return period.months === 1
    ? `${monthName(0)} ${period.year}`
    : `${monthName(0)} – ${monthName(period.months - 1)} ${period.year}`;
};

const round = (value: number) => Math.round(value * 100) / 100;

// Three short strokes, like the ones on the yearly summary artwork
const Dashes = ({ color }: { color: string }) => (
  <svg width="44" height="34" viewBox="0 0 44 34" aria-hidden>
    <g stroke={color} strokeWidth="4" strokeLinecap="round" fill="none">
      <path d="M8 4 L10 15" />
      <path d="M24 6 L17 17" />
      <path d="M38 17 L27 21" />
    </g>
  </svg>
);

const Sparkle = ({ color }: { color: string }) => (
  <svg width="46" height="40" viewBox="0 0 46 40" aria-hidden>
    <path
      d="M30 2 C31.5 12 34 14.5 44 16 C34 17.5 31.5 20 30 30 C28.5 20 26 17.5 16 16 C26 14.5 28.5 12 30 2 Z"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M9 18 C9.8 22.5 11 23.7 15.5 24.5 C11 25.3 9.8 26.5 9 31 C8.2 26.5 7 25.3 2.5 24.5 C7 23.7 8.2 22.5 9 18 Z"
      fill={color}
    />
  </svg>
);

const Wave = ({ color }: { color: string }) => (
  <Box
    component="svg"
    viewBox="0 0 400 40"
    preserveAspectRatio="none"
    aria-hidden
    sx={{
      position: 'absolute',
      left: 0,
      bottom: 0,
      width: '100%',
      height: 32,
      pointerEvents: 'none',
    }}
  >
    <path
      d="M0 28 C70 10 130 12 200 24 C270 36 330 30 400 8 L400 40 L0 40 Z"
      fill={color}
      opacity="0.35"
    />
  </Box>
);

interface AverageCardProps {
  title: string;
  value: string;
  valueColor?: string;
  caption: string;
  bg: string;
  icon: StaticImageData;
  accent: string;
  decoration: 'dashes' | 'sparkle';
}

function AverageCard({
  title,
  value,
  valueColor,
  caption,
  bg,
  icon,
  accent,
  decoration,
}: AverageCardProps) {
  return (
    // container so the card layout reacts to its own width, not the screen
    <Box sx={{ containerType: 'inline-size', minWidth: 0 }}>
      <Paper
        elevation={0}
        sx={{
          height: '100%',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '40px',
          background: bg,
          border: '2px solid rgba(255, 255, 255, 0.8)',
          boxShadow: '0 4px 14px rgba(89, 33, 72, 0.06)',
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          // narrow cards drop the caption so the figure keeps its size
          '@container (max-width: 330px)': {
            '& .avg-caption': { display: 'none' },
          },
        }}
      >
        <Wave color={accent} />

        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 24,
            display: 'flex',
            pointerEvents: 'none',
          }}
        >
          {decoration === 'sparkle' ? (
            <Sparkle color={accent} />
          ) : (
            <Dashes color={accent} />
          )}
        </Box>

        <Box
          sx={{
            width: 'clamp(52px, 16cqw, 76px)',
            aspectRatio: '1',
            flexShrink: 0,
            display: 'flex',
            position: 'relative',
          }}
        >
          <Image
            src={icon}
            alt=""
            aria-hidden
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </Box>

        <Box sx={{ minWidth: 0, position: 'relative' }}>
          <Typography
            variant="h6"
            component="h3"
            sx={{ color: 'secondary.main', lineHeight: 1.2, pr: 5 }}
          >
            {title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
            <Typography
              component="p"
              sx={{
                fontFamily: (t) => t.typography.fontFamily,
                fontWeight: 800,
                fontSize: 'clamp(1.5rem, 9cqw, 2.2rem)',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
                color: valueColor ?? 'secondary.main',
              }}
            >
              {value}
            </Typography>

            <Divider
              className="avg-caption"
              orientation="vertical"
              flexItem
              sx={{ borderColor: 'rgba(89, 33, 72, 0.35)', my: 0.5 }}
            />

            <Typography
              className="avg-caption"
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.35, maxWidth: 130 }}
            >
              {caption}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

// Monthly averages for the selected year (from January to the last finished
// month), shown as a row of cards under the monthly charts
export default function AverageCards({
  pennysViewPageText,
}: AverageCardsProps) {
  const { appliedFilters, isInitialized } = useDashboardFilters();
  const { lang } = useParams<{ lang: string }>();
  const text = pennysViewPageText.AVERAGES;

  const [averages, setAverages] = useState<Averages | null>(null);
  const [error, setError] = useState<UiError | null>(null);

  // same year the summary cards use
  const year = appliedFilters.startDate
    ? appliedFilters.startDate.year()
    : new Date().getFullYear();
  const period = getAveragePeriod(year);

  useEffect(() => {
    if (!isInitialized) return;

    const fetchData = async () => {
      setAverages(null);
      setError(null);
      if (!period) return;

      try {
        const months = await getIncomeExpenseStacked({
          startDate: period.startDate,
          endDate: period.endDate,
          accountIds: appliedFilters.accountIds,
        });

        const totals = months.reduce(
          (sum, m) => ({
            income: sum.income + m.income,
            expense: sum.expense + Math.abs(m.expense),
          }),
          { income: 0, expense: 0 },
        );
        const income = round(totals.income / period.months);
        const expense = round(totals.expense / period.months);

        setAverages({ income, expense, savings: round(income - expense) });
      } catch (err) {
        setError(
          err instanceof ApiError
            ? { title: err.message, message: err.message, severity: 'error' }
            : {
                title: `${pennysViewPageText.ERRORS.CHARTS.LOAD_DATA.TITLE}`,
                message: `${pennysViewPageText.ERRORS.CHARTS.LOAD_DATA.MESSAGE}`,
                severity: 'error',
              },
        );
      }
    };

    fetchData();
  }, [appliedFilters, isInitialized]);

  if (!isInitialized) return null;
  if (error) return <ErrorBanner error={error} />;

  const format = (value: number | undefined) =>
    value === undefined ? '—' : formatCurrencyLabel(value);

  const noFullMonths = !period;

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: 'repeat(3, minmax(0, 1fr))',
        },
      }}
    >
      <AverageCard
        title={text.INCOME_TITLE}
        value={format(averages?.income)}
        caption={
          noFullMonths
            ? text.NO_FULL_MONTHS
            : interpolate(text.BASED_ON, { range: formatRange(period, lang) })
        }
        bg={STAT_CARD_STYLES.income.bg}
        icon={STAT_CARD_STYLES.income.icon}
        accent="#86C98C"
        decoration="dashes"
      />
      <AverageCard
        title={text.EXPENSE_TITLE}
        value={format(averages?.expense)}
        caption={noFullMonths ? text.NO_FULL_MONTHS : text.PER_MONTH}
        bg={STAT_CARD_STYLES.expense.bg}
        icon={STAT_CARD_STYLES.expense.icon}
        accent="#F08C9C"
        decoration="dashes"
      />
      <AverageCard
        title={text.SAVINGS_TITLE}
        value={format(averages?.savings)}
        valueColor={averages && averages.savings < 0 ? 'error.main' : undefined}
        caption={noFullMonths ? text.NO_FULL_MONTHS : text.SAVINGS_CAPTION}
        bg={STAT_CARD_STYLES.savings.bg}
        icon={STAT_CARD_STYLES.savings.icon}
        accent="#BE95E6"
        decoration="sparkle"
      />
    </Box>
  );
}
