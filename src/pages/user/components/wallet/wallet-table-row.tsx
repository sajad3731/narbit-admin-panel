import type { FC } from 'react';
import type { MappedUserAccounts } from 'src/domains/accounts/mappers/user-accounts.mapper';

import { Box, Stack, TableRow, TableCell, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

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

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* رمزارز */}
      <TableCell align="left">
        <Stack direction="row" gap={1} alignItems="center">
          <Box sx={{ width: 24, height: 24 }}>
            <img src={row.currencyData?.logo} style={{ width: '100%', height: '100%' }} />
          </Box>
          <Typography variant="body2" noWrap>
            {row.currencyData?.name || t('unknown')}
          </Typography>
          <Typography variant="body2" noWrap>
            {row.currencyData?.code || t('unknown')}
          </Typography>
        </Stack>
      </TableCell>

      {/* دارایی کل */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.valueInUsdt || row.value_in_irr
            ? fThousandSeparator(Number(row.valueInUsdt ?? 0) + Number(row.value_in_irr ?? 0))
            : '-'}
        </Typography>
      </TableCell>

      {/* دارایی قابل معامله */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.valueInUsdt ? fThousandSeparator(row.available) : '-'}
        </Typography>
      </TableCell>

      {/* دارایی بلوکه شده */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.valueInUsdt ? fThousandSeparator(row.blocked) : '-'}
        </Typography>
      </TableCell>

      {/* ارزش دارایی به تومان */}
      <TableCell align="left">
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="body2" dir="ltr">
            {row.value_in_irr ? fThousandSeparator(row.value_in_irr) : '-'}
          </Typography>
          <Typography>{t('toman')}</Typography>
        </Stack>
      </TableCell>

      {/* ارزش دارایی به تتر */}
      <TableCell align="left">
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="body2" dir="ltr">
            {row.valueInUsdt ? fThousandSeparator(row.valueInUsdt) : '-'}
          </Typography>
          <Typography>{t('usdt')}</Typography>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
