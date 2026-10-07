import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedInventoryPnlReportInput,
  MappedInventoryPnlReportRow,
} from '@/domains/inventory/mappers/inventory-pnl-report.mapper';
import type { FC } from 'react';

import { Paper, Stack, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { signedAmountSxColor } from '@/utils/ui';

import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { useInventoryPnlReport } from '@/domains/inventory/hooks/useInventoryPnlReport';

// ----------------------------------------------------------------------

interface PnlReportSectionProps extends MappedInventoryPnlReportInput {
  dense: boolean;
}

interface PnlReportRowProps {
  rowNumber: number;
  row: MappedInventoryPnlReportRow;
}

const START = { sx: { justifyContent: 'flex-start' } };

// ----------------------------------------------------------------------

/**
 * The price P&L over the picked period as a whole, from the same two dates as the list.
 *
 * It calls its own endpoint, so the page renders it behind that endpoint's permission.
 */
export const PnlReportSection: FC<PnlReportSectionProps> = ({ period_from, period_to, dense }) => {
  const { t } = useTranslate('common');

  const hasPeriod = Boolean(period_from && period_to);
  const { data, isLoading, isFetching } = useInventoryPnlReport({ period_from, period_to });
  const rows = data?.rows ?? [];
  const isRefetching = isFetching && !isLoading;

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('inventory.provider') },
    { label: t('currency') },
    { label: t('inventory.matched-volume') },
    { label: t('inventory.sold-avg-price') },
    { label: t('inventory.bought-avg-price') },
    { label: t('inventory.matched-pnl') },
  ];

  return (
    <Paper>
      <Stack sx={{ p: 2, rowGap: 0.5 }}>
        <Typography variant="h6">{t('inventory.price-pnl')}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('inventory.price-pnl-note')}
        </Typography>
      </Stack>

      {hasPeriod ? (
        <Scrollbar>
          <Table size={dense ? 'small' : 'medium'} sx={{ minWidth: 900 }}>
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody
              sx={{ opacity: isRefetching ? 0.5 : 1, transition: 'opacity 150ms ease-in-out' }}
            >
              {isLoading ? (
                <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <PnlReportRow
                      key={`${row.provider_name}-${row.currency_type}`}
                      row={row}
                      rowNumber={index + 1}
                    />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      ) : (
        <Typography variant="body2" sx={{ p: 2, color: 'text.secondary' }}>
          {t('inventory.pick-period')}
        </Typography>
      )}
    </Paper>
  );
};

// ----------------------------------------------------------------------

/** One provider and currency's matched price P&L over the period (see the section's note). */
export const PnlReportRow: FC<PnlReportRowProps> = ({ rowNumber, row }) => {
  const { data: currencies } = useCurrencies();
  const meta = currencies?.metaByCode?.[row.currency_type];

  return (
    <TableRow hover tabIndex={-1} className="ss02">
      <TableCell>{rowNumber}</TableCell>

      <TableCell>{row.provider_name}</TableCell>

      <TableCell>
        <ShowWithLogo
          url={meta?.logo_url}
          name={meta?.persian_name ?? row.currency_type}
          code={row.currency_type}
        />
      </TableCell>

      <TableCell>
        <ShowCurrency
          value={row.matched_volume}
          currencyType={row.currency_type}
          stackProps={START}
        />
      </TableCell>

      {/* prices and P&L are toman */}
      <TableCell>
        <ShowCurrency value={row.sold_to_user_avg_price} stackProps={START} />
      </TableCell>

      <TableCell>
        <ShowCurrency value={row.bought_from_user_avg_price} stackProps={START} />
      </TableCell>

      <TableCell sx={{ color: signedAmountSxColor(row.matched_price_profit_or_loss) }}>
        <ShowCurrency value={row.matched_price_profit_or_loss} stackProps={START} />
      </TableCell>
    </TableRow>
  );
};
