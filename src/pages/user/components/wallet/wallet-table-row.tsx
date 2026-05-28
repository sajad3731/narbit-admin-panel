import type { FC } from 'react';
import type { MappedUserAccounts } from 'src/domains/accounts/mappers/user-accounts.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { ShowCurrencyWithLogo } from 'src/components/show-currency-with-logo';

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

  const currencyType = isRial ? t('toman') : row.currencyData?.name;

  const total = Number(row?.blocked ?? 0) + Number(row?.available ?? 0);

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* رمزارز */}
      <TableCell align="left">
        <ShowCurrencyWithLogo
          url={row.currencyData?.logo}
          code={row.currencyData?.code}
          name={row.currencyData?.name}
        />
      </TableCell>

      {/* دارایی کل */}
      <TableCell align="left">
        <Typography variant="body2" dir="rtl">
          {total ? `${fThousandSeparator(total)} ${currencyType}` : '-'}
        </Typography>
      </TableCell>

      {/* دارایی قابل معامله */}
      <TableCell align="left">
        <Typography variant="body2" dir="rtl">
          {row.available ? `${fThousandSeparator(row.available)} ${currencyType}` : '-'}
        </Typography>
      </TableCell>

      {/* دارایی بلوکه شده */}
      <TableCell align="left">
        <Typography variant="body2" dir="rtl">
          {row.blocked ? `${fThousandSeparator(row.blocked)} ${currencyType}` : '-'}
        </Typography>
      </TableCell>

      {/* ارزش دارایی به تومان */}
      <TableCell align="left">
        <Typography variant="body2" dir="rtl">
          {row.value_in_irr ? `${fThousandSeparator(row.value_in_irr)} ${t('toman')}` : '-'}
        </Typography>
      </TableCell>

      {/* ارزش دارایی به تتر */}
      <TableCell align="left">
        <Typography variant="body2" dir="rtl">
          {row.valueInUsdt ? `${fThousandSeparator(row.valueInUsdt)} ${t('usdt')}` : '-'}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
