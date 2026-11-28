/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from '@mui/material';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';
import { useDashboardFilters } from '@/providers/FilterContext';
import { getIncomeExpenseStacked } from '@/requests/charts/getIncomeExpenseStacked';
import { ApiError } from '@/utils/clientApiFetch';
import { IncomeExpenseStackedResponse } from 'schemas';
import { formatCurrency } from '@/utils/formatCurrency';
import Spinner from '@/components/ui/Spinner/Spinner';
import ErrorBanner from '@/components/ErrorBanner/ErrorBanner';
import { UiError } from '@/types/interfaces';
import { ChartCardTitle } from '../DashboardCard';
import InsertChartOutlinedRounded from '@mui/icons-material/InsertChartOutlinedRounded';
import SavingsOutlined from '@mui/icons-material/SavingsOutlined';

type ChartView = 'incomeExpense' | 'savings';

interface IncomeExpenceStackedChartProps {
  pennysViewPageText: Record<string, any>;
  // lets the insight cards reuse this chart's data instead of fetching again
  onData?: (data: IncomeExpenseStackedResponse | null) => void;
}

export default function IncomeExpenseStackedChart({
  pennysViewPageText,
  onData,
}: IncomeExpenceStackedChartProps) {
  const { appliedFilters, isInitialized } = useDashboardFilters();

  const [data, setData] = useState<IncomeExpenseStackedResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<UiError | null>(null);
  const [view, setView] = useState<ChartView>('incomeExpense');

  const theme = useTheme();
  const text = pennysViewPageText.CHARTS.INCOME_EXPENSE_STACKED;
  const seriesNames = pennysViewPageText.CHARTS.INCOME_EXPENSE.CHART_NAMES;

  useEffect(() => {
    if (!isInitialized) return;

    const fetchData = async () => {
      setLoading(true);
      onData?.(null);
      setError(null);

      try {
        const result = await getIncomeExpenseStacked({
          startDate: appliedFilters.startDate?.toISOString(),
          endDate: appliedFilters.endDate?.toISOString(),
          accountIds: appliedFilters.accountIds,
        });

        setData(result);
        onData?.(result);
      } catch (err) {
        if (err instanceof ApiError) {
          setError({
            title: err.message,
            message: err.message,
            severity: 'error',
          });
        } else {
          setError({
            title: `${pennysViewPageText.ERRORS.CHARTS.LOAD_DATA.TITLE}`,
            message: `${pennysViewPageText.ERRORS.CHARTS.LOAD_DATA.MESSAGE}`,
            severity: 'error',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [appliedFilters, isInitialized]);

  if (!isInitialized) return null;
  if (loading) return <Spinner fullScreen />;
  if (error) return <ErrorBanner error={error} />;
  if (!data || !data.length)
    return <Typography>{pennysViewPageText.ERRORS.CHARTS.NO_DATA}</Typography>;

  // Format month label → "Jan 2026"
  const chartData = data.map((item) => {
    const [year, month] = item.month.split('-');

    const date = new Date(Number(year), Number(month) - 1);

    return {
      ...item,
      // rounded to pennies so float leftovers don't show as e.g. 0.0000001
      savings: Math.round((item.income - item.expense) * 100) / 100,
      label: date.toLocaleString('en-GB', {
        month: 'short',
        year: 'numeric',
      }),
    };
  });

  const isSavings = view === 'savings';

  const viewToggle = (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={view}
      onChange={(_, next: ChartView | null) => next && setView(next)}
      aria-label={text.VIEWS.LABEL}
      sx={{
        '& .MuiToggleButton-root': {
          textTransform: 'none',
          py: 0.25,
          px: 1.25,
          fontSize: 13,
          whiteSpace: 'nowrap',
        },
      }}
    >
      <ToggleButton value="incomeExpense">
        {text.VIEWS.INCOME_EXPENSE}
      </ToggleButton>
      <ToggleButton value="savings">{text.VIEWS.SAVINGS}</ToggleButton>
    </ToggleButtonGroup>
  );

  const renderSavingsTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const row = payload[0].payload as (typeof chartData)[number];
    const negative = row.savings < 0;

    return (
      <Box
        sx={{
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
          px: 1.5,
          py: 1,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
          {row.label}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: negative
              ? theme.palette.chart.expense
              : theme.palette.chart.savings,
          }}
        >
          {seriesNames.SAVINGS}: {formatCurrency(row.savings)}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div">
          {seriesNames.INCOME}: {formatCurrency(row.income)}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div">
          {seriesNames.EXPENSE}: {formatCurrency(row.expense)}
        </Typography>
      </Box>
    );
  };

  const axisProps = {
    tick: { fill: theme.palette.text.secondary, fontSize: 12 },
    axisLine: { stroke: theme.palette.divider },
    tickLine: false,
  };

  return (
    <Box sx={{ width: '100%' }}>
      <ChartCardTitle
        icon={
          isSavings ? (
            <SavingsOutlined fontSize="inherit" />
          ) : (
            <InsertChartOutlinedRounded fontSize="inherit" />
          )
        }
        title={isSavings ? text.SAVINGS_TITLE : text.TITLE}
        tooltip={
          <Typography variant="body2">
            {isSavings ? text.SAVINGS_TOOLTIP : text.TOOLTIP}
          </Typography>
        }
        action={viewToggle}
      />

      <Box sx={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          {isSavings ? (
            <BarChart data={chartData} margin={{ top: 8 }}>
              <XAxis dataKey="label" {...axisProps} />
              <YAxis {...axisProps} />

              <Tooltip
                content={renderSavingsTooltip}
                cursor={{ fill: 'rgba(83, 36, 70, 0.05)' }}
              />

              <ReferenceLine y={0} stroke={theme.palette.text.secondary} />

              <Bar
                dataKey="savings"
                name={seriesNames.SAVINGS}
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              >
                {chartData.map((row) => (
                  <Cell
                    key={row.month}
                    fill={
                      row.savings < 0
                        ? theme.palette.chart.expense
                        : theme.palette.chart.savings
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <BarChart data={chartData}>
              <XAxis dataKey="label" {...axisProps} />
              <YAxis {...axisProps} />

              <Tooltip
                formatter={(value) => formatCurrency(value)}
                cursor={{ fill: 'rgba(83, 36, 70, 0.05)' }}
              />

              <Legend
                iconType="circle"
                iconSize={10}
                verticalAlign="top"
                align="right"
                wrapperStyle={{ fontSize: 13, paddingBottom: 8 }}
              />

              {/* Stacked bars */}
              <Bar
                dataKey="income"
                stackId="total"
                fill={theme.palette.chart.income}
              />
              <Bar
                dataKey="expense"
                stackId="total"
                fill={theme.palette.chart.expense}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
