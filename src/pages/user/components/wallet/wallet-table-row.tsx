import type { MappedUserAccounts } from '@/domains/accounts/mappers/search-user-accounts.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { addDecimalStrings } from '@/utils/number';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';

// ----------------------------------------------------------------------

type WalletTableRowProps = {
  rowNumber: number;
  row: MappedUserAccounts;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const WalletTableRow: FC<WalletTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  const isRial = row.currency === 'IRR';

  // IRR goes in as its code so ShowCurrency labels it toman in whole units. Any
  // other currency falls back to its code when the meta carries no name — never
  // to nothing, which would read as rial and cut a crypto balance to a whole
  // number.
  const currencyType = isRial ? 'IRR' : (row.currencyData?.name ?? row.currency);

  // Balances carry up to 18 decimals, so the two sides are added on their string
  // form — `Number()` would render a total like 0.30000000000000004 in the cell.
  const total = addDecimalStrings(row?.blocked, row?.available) ?? '0';

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* رمزارز */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.currencyData?.logo}
          code={row.currencyData?.code}
          name={row.currencyData?.name}
        />
      </TableCell>

      {/* دارایی کل */}
      <TableCell align="center">
        <ShowCurrency value={total} currencyType={currencyType} />
      </TableCell>

      {/* دارایی قابل معامله */}
      <TableCell align="center">
        <ShowCurrency value={row.available} currencyType={currencyType} />
      </TableCell>

      {/* دارایی بلوکه شده */}
      <TableCell align="center">
        <ShowCurrency value={row.blocked} currencyType={currencyType} />
      </TableCell>

      {/* ارزش دارایی به تومان */}
      <TableCell align="center">
        <ShowCurrency value={row.value_in_irr} />
      </TableCell>

      {/* ارزش دارایی به تتر */}
      <TableCell align="center">
        <ShowCurrency value={row.valueInUsdt} currencyType={t('usdt')} />
      </TableCell>
    </TableRow>
  );
};
