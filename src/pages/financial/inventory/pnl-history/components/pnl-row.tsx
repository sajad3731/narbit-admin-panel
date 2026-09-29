import type { MappedInventoryPnlTransaction } from '@/domains/inventory/mappers/inventory-pnl-transactions.mapper';
import type { FC } from 'react';

import { TableCell, TableRow } from '@mui/material';

import { toJalali } from '@/utils/date';
import { signedAmountSxColor } from '@/utils/ui';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { SideChipMapper } from '@/constants/chips';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

// ----------------------------------------------------------------------

interface PnlRowProps {
  rowNumber: number;
  row: MappedInventoryPnlTransaction;
}

const START = { sx: { justifyContent: 'flex-start' } };

// ----------------------------------------------------------------------

export const PnlRow: FC<PnlRowProps> = ({ rowNumber, row }) => {
  const { data: currencies } = useCurrencies();
  const meta = currencies?.metaByCode?.[row.currency_type];

  return (
    <TableRow hover tabIndex={-1} className="ss02">
      <TableCell>{rowNumber}</TableCell>

      <TableCell>{toJalali(row.occurred_at, 'YYYY/MM/DD HH:mm')}</TableCell>

      <TableCell>{row.provider_name}</TableCell>

      <TableCell>
        <ShowWithLogo
          url={meta?.logo_url}
          name={meta?.persian_name ?? row.currency_type}
          code={row.currency_type}
        />
      </TableCell>

      <TableCell>
        <TChip size="small" variant="soft" {...SideChipMapper[row.side_type]} />
      </TableCell>

      <TableCell>
        <ShowCurrency
          value={row.settlement_amount}
          currencyType={row.currency_type}
          stackProps={START}
        />
      </TableCell>

      {/* prices and P&L are toman */}
      <TableCell>
        <ShowCurrency value={row.loss_limit_price} stackProps={START} />
      </TableCell>

      <TableCell>
        <ShowCurrency value={row.settlement_price} stackProps={START} />
      </TableCell>

      <TableCell sx={{ color: signedAmountSxColor(row.profit_or_loss_amount) }}>
        <ShowCurrency value={row.profit_or_loss_amount} stackProps={START} />
      </TableCell>
    </TableRow>
  );
};
