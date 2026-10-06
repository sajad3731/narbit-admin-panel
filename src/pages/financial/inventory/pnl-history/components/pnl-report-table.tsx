import type { MappedInventoryPnlReportRow } from '@/domains/inventory/mappers/inventory-pnl-report.mapper';
import type { FC } from 'react';

import { TableCell, TableRow } from '@mui/material';

import { signedAmountSxColor } from '@/utils/ui';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

// ----------------------------------------------------------------------

interface PnlReportRowProps {
  rowNumber: number;
  row: MappedInventoryPnlReportRow;
}

const START = { sx: { justifyContent: 'flex-start' } };

// ----------------------------------------------------------------------

/** One provider and currency's matched price P&L over the period (see the page's note). */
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
