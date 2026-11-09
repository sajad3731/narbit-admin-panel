import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';
import type { ReportView } from './report-card';
import type { DayRow } from '../utils';

import { BarChart } from '@mui/x-charts/BarChart';
import { useState } from 'react';

import { useTheme } from '@mui/material/styles';
import { Box, Table, TableBody, TableCell, TableRow } from '@mui/material';

import { EmptyContent } from '@/components/empty-content';
import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableSkeleton } from '@/components/table';

import { SERVICE_REQUEST_STATUSES } from '@/domains/gift-cards/constants';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { STATUS_SERIES, statusSeriesColor } from '../utils';
import { ReportCard } from './report-card';

// ----------------------------------------------------------------------

const CHART_HEIGHT = 320;

interface OrdersPerDayProps {
  /** Days with orders, for the table. */
  rows: DayRow[];
  /** Every day of the period, quiet ones as zero, for the chart's time axis. */
  chartDays: DayRow[];
  loading: boolean;
  fetching: boolean;
  stale: boolean;
}

/** Composition over time: stacked bars, one stack per day, oldest day first. */
export const OrdersPerDay: FC<OrdersPerDayProps> = ({
  rows,
  chartDays,
  loading,
  fetching,
  stale,
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const [view, setView] = useState<ReportView>('chart');

  const seriesLabel = (key: (typeof STATUS_SERIES)[number]) =>
    key === 'OPEN' ? t('gift-card.reports.open') : t(`gift-card.status.${key}`);

  const dataset = chartDays.map((row) => ({ day: row.day, ...row.series }));

  const HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.date') },
    ...SERVICE_REQUEST_STATUSES.map((status) => ({
      label: t(`gift-card.status.${status}`),
      align: 'center' as const,
    })),
    { label: t('gift-card.fields.total-orders'), align: 'center' },
  ];

  const empty = !loading && !rows.length;

  return (
    <ReportCard
      title={t('gift-card.reports.status-mix')}
      subheader={t('gift-card.reports.status-mix-help')}
      view={view}
      onViewChange={setView}
      fetching={fetching}
      stale={stale}
    >
      {empty && (
        <EmptyContent
          title={t('gift-card.reports.no-orders')}
          description={t('gift-card.reports.no-orders-help')}
          sx={{ py: 6 }}
        />
      )}

      {!empty && view === 'chart' && (
        <Box sx={{ px: 1, pb: 2 }} className="ss02">
          <BarChart
            height={CHART_HEIGHT}
            loading={loading}
            dataset={dataset}
            borderRadius={4}
            grid={{ horizontal: true }}
            xAxis={[
              {
                scaleType: 'band',
                dataKey: 'day',
                categoryGapRatio: 0.3,
                // A label for every day crowds a month; a tick every few days is enough.
                tickLabelMinGap: 16,
                valueFormatter: (day: string, context) =>
                  toJalali(day, context.location === 'tooltip' ? 'YYYY/MM/DD' : 'MM/DD') ?? day,
              },
            ]}
            yAxis={[{ tickMinStep: 1, valueFormatter: (value: number) => fNumber(value) }]}
            series={STATUS_SERIES.map((key) => ({
              dataKey: key,
              label: seriesLabel(key),
              stack: 'orders',
              color: statusSeriesColor(theme, key),
              valueFormatter: (value: number | null) => fNumber(value ?? 0),
            }))}
            slotProps={{ legend: { position: { vertical: 'top', horizontal: 'start' } } }}
          />
        </Box>
      )}

      {!empty && view === 'table' && (
        <Scrollbar>
          <Table size="small" sx={{ minWidth: 760, fontVariantNumeric: 'tabular-nums' }}>
            <TableHeadCustom headCells={HEAD} />
            <TableBody>
              {loading ? (
                <TableSkeleton rowCount={5} cellCount={HEAD.length} />
              ) : (
                // Newest first for reading; the chart runs the other way, like a timeline.
                [...rows].reverse().map(({ day, counts, total }) => (
                  <TableRow key={day} className="ss02" hover>
                    <TableCell>{toJalali(day, 'YYYY/MM/DD')}</TableCell>
                    {SERVICE_REQUEST_STATUSES.map((status) => (
                      <TableCell
                        key={status}
                        align="center"
                        sx={{ color: counts[status] ? 'text.primary' : 'text.disabled' }}
                      >
                        {fNumber(counts[status] ?? 0)}
                      </TableCell>
                    ))}
                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      {fNumber(total)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      )}
    </ReportCard>
  );
};
