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
  console.log(`${rowNumber}: `, row);
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* paymentCurrency */}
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

      {/* paymentAmount*/}
      <TableCell align="left">
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="body2" dir="ltr">
            {row.valueInUsdt ? fThousandSeparator(row.valueInUsdt) : '-'}
          </Typography>
          <Typography>{row.currencyData?.name}</Typography>
        </Stack>
        <Typography variant="body2" dir="ltr" />
      </TableCell>

      {/* receivedCurrency */}
      <TableCell align="left">
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="body2" dir="ltr">
            {row.valueInToman ? fThousandSeparator(row.valueInToman) : '-'}
          </Typography>
          <Typography>{t('toman')}</Typography>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
