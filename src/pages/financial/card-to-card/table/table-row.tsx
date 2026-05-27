import type { FC } from 'react';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { Box, Stack, Tooltip, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fullNameCreator } from 'src/utils/fullname-creator';
import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { FiatWithdrawStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

type CardToCardTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeposits;
  selected?: boolean;
  onRowAction?: () => void;
};

export const CardToCardTableRow: FC<CardToCardTableRowProps> = ({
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
      {/* name */}
      <TableCell align="left">
        <Tooltip title={fullNameCreator(row.user.first_name, row.user.last_name)}>
          <Typography variant="body2" noWrap maxWidth={70}>
            {fullNameCreator(row.user.first_name, row.user.last_name) || '-'}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* bank */}
      <TableCell align="left">
        <Stack direction="row" gap={1} alignItems="center">
          <Box sx={{ width: 24, height: 24 }}>
            <img
              src={row.userBankAccount.bank_type_meta.logo_url}
              style={{ width: '100%', height: '100%' }}
            />
          </Box>
          <Tooltip title={row.userBankAccount.bank_type_meta.persian_name}>
            <Typography variant="body2" noWrap maxWidth={120}>
              {row.userBankAccount.bank_type_meta.persian_name || '-'}
            </Typography>
          </Tooltip>
        </Stack>
      </TableCell>
      {/* card number */}
      <TableCell align="left">
        <Tooltip title={row.userBankAccount.card_number}>
          <Typography variant="body2" noWrap maxWidth={60}>
            {row.userBankAccount.card_number || '-'}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status ? <TChip {...FiatWithdrawStatusChipMapper[row.status]} /> : t('unknown')}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <Typography variant="body2">{fThousandSeparator(row.amount)}</Typography>
      </TableCell>
      {/* tracking-code */}
      <TableCell align="left">
        <Typography variant="body2">{row.bankTransactionId || '-'}</Typography>
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row?.createdAt)}</Typography>
      </TableCell>
      {/* update */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row?.updatedAt)}</Typography>
      </TableCell>
    </TableRow>
  );
};
