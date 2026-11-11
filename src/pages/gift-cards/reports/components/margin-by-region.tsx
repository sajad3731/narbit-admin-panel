import type { GiftCardMarginItemOutputDTOV1 } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';
import type { ReportView } from './report-card';

import { BarChart } from '@mui/x-charts/BarChart';
import { useMemo, useState } from 'react';

import { useTheme } from '@mui/material/styles';
import { Box, Table, TableBody, TableCell, TableFooter, TableRow } from '@mui/material';

import { EmptyContent } from '@/components/empty-content';
import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableSkeleton } from '@/components/table';

import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { fUsdt } from '../../utils';
import { isNegative, marginLabel, sumMargins } from '../utils';
import { ReportCard } from './report-card';

// ----------------------------------------------------------------------

const TOP = 10;
const BAR_ROW = 36;

interface MarginByRegionProps {
  rows: GiftCardMarginItemOutputDTOV1[];
  loading: boolean;
  fetching: boolean;
  stale: boolean;
}

/** Ranked magnitude: one hue, longest bar first; a loss flips to the error colour and the left. */
export const MarginByRegion: FC<MarginByRegionProps> = ({ rows, loading, fetching, stale }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const [view, setView] = useState<ReportView>('chart');

  const ranked = useMemo(
    () => [...rows].sort((a, b) => Number(b.margin_usdt) - Number(a.margin_usdt)),
    [rows]
  );
  const top = ranked.slice(0, TOP).map((row) => ({
    label: marginLabel(row),
    margin: Number(row.margin_usdt),
  }));
  const totals = useMemo(() => sumMargins(rows), [rows]);

  const HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.platform') },
    { label: t('gift-card.fields.country-code') },
    { label: t('gift-card.fields.orders'), align: 'center' },
    { label: t('gift-card.fields.settled'), align: 'right' },
    { label: t('gift-card.fields.refunded'), align: 'right' },
    { label: t('gift-card.fields.revenue'), align: 'right' },
    { label: t('gift-card.fields.tax'), align: 'right' },
    { label: t('gift-card.discount.fields.discounts'), align: 'right' },
    { label: t('gift-card.fields.cost'), align: 'right' },
    { label: t('gift-card.fields.margin'), align: 'right' },
    { label: t('gift-card.fields.without-cost'), align: 'center' },
  ];

  const empty = !loading && !rows.length;

  return (
    <ReportCard
      title={t('gift-card.reports.margin-by-region')}
      subheader={
        view === 'chart'
          ? t('gift-card.reports.margin-by-region-help', { count: Math.min(TOP, rows.length) })
          : t('gift-card.reports.margin-help')
      }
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
            layout="horizontal"
            loading={loading}
            // Grows with the rows, so a single region is one bar, not a block.
            height={Math.max(top.length, 1) * BAR_ROW + 56}
            dataset={top}
            borderRadius={4}
            grid={{ vertical: true }}
            hideLegend
            yAxis={[{ scaleType: 'band', dataKey: 'label', width: 150, categoryGapRatio: 0.35 }]}
            xAxis={[
              {
                // A handful of ticks: small margins otherwise get one per cent.
                tickNumber: 5,
                valueFormatter: (value: number) => fNumber(value, { notation: 'compact' }),
                colorMap: {
                  type: 'piecewise',
                  thresholds: [0],
                  colors: [theme.palette.error.main, theme.palette.primary.main],
                },
              },
            ]}
            series={[
              {
                dataKey: 'margin',
                label: t('gift-card.fields.margin'),
                valueFormatter: (value: number | null) => fUsdt(String(value ?? 0)),
              },
            ]}
          />
        </Box>
      )}

      {!empty && view === 'table' && (
        <Scrollbar>
          <Table size="small" sx={{ minWidth: 1240, fontVariantNumeric: 'tabular-nums' }}>
            <TableHeadCustom headCells={HEAD} />
            <TableBody>
              {loading ? (
                <TableSkeleton rowCount={5} cellCount={HEAD.length} />
              ) : (
                ranked.map((row) => (
                  <TableRow key={`${row.brand_name}-${row.country_code}`} className="ss02" hover>
                    <TableCell translate="no">{row.brand_name}</TableCell>
                    <TableCell dir="ltr" translate="no" sx={{ textAlign: 'start' }}>
                      {row.country_code}
                    </TableCell>
                    <TableCell align="center">{fNumber(row.order_count)}</TableCell>
                    <TableCell align="right">{fUsdt(row.settled_usdt)}</TableCell>
                    <TableCell align="right">{fUsdt(row.refunded_usdt)}</TableCell>
                    <TableCell align="right">{fUsdt(row.revenue_fees_usdt)}</TableCell>
                    <TableCell align="right">{fUsdt(row.tax_usdt)}</TableCell>
                    <TableCell align="right">{fUsdt(row.discount_usdt)}</TableCell>
                    <TableCell align="right">{fUsdt(row.cost_usdt)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 600,
                        color: isNegative(row.margin_usdt) ? 'error.main' : 'inherit',
                      }}
                    >
                      {fUsdt(row.margin_usdt)}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ color: row.orders_without_cost ? 'warning.dark' : 'text.disabled' }}
                    >
                      {fNumber(row.orders_without_cost)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            {!loading && rows.length > 1 && (
              <TableFooter>
                <TableRow
                  className="ss02"
                  sx={{
                    bgcolor: 'background.neutral',
                    '& td': { fontWeight: 600, color: 'text.primary', borderBottom: 0 },
                  }}
                >
                  <TableCell colSpan={2}>{t('gift-card.fields.total-orders')}</TableCell>
                  <TableCell align="center">{fNumber(totals.order_count)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.settled_usdt)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.refunded_usdt)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.revenue_fees_usdt)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.tax_usdt)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.discount_usdt)}</TableCell>
                  <TableCell align="right">{fUsdt(totals.cost_usdt)}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ color: isNegative(totals.margin_usdt) ? 'error.main' : 'inherit' }}
                  >
                    {fUsdt(totals.margin_usdt)}
                  </TableCell>
                  <TableCell align="center">{fNumber(totals.orders_without_cost)}</TableCell>
                </TableRow>
              </TableFooter>
            )}
          </Table>
        </Scrollbar>
      )}
    </ReportCard>
  );
};
