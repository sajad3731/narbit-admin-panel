import type { FC } from 'react';
import type { MappedSearchWithdrawals } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fThousandSeparator } from 'src/utils/format-number';

import { FiatWithdrawStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

type TomanWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedSearchWithdrawals;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TomanWithdrawalTableRow: FC<TomanWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => (
  <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>

    {/* bank */}
    <TableCell align="left">
      <Typography variant="body2">{row.userBankAccount.bank_type_meta.persian_name}</Typography>
    </TableCell>

    {/* registration-date*/}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.createdAt)}</Typography>
    </TableCell>

    {/* update-date */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.updatedAt)}</Typography>
    </TableCell>

    {/* amount */}
    <TableCell align="left">
      <Typography variant="body2">{fThousandSeparator(row.amount)}</Typography>
    </TableCell>

    {/* fee */}
    <TableCell align="left">
      <Typography variant="body2">{fThousandSeparator(row.serviceFee)}</Typography>
    </TableCell>

    {/* sheba */}
    <TableCell align="left">
      <Typography variant="body2">{row.userBankAccount.sheba_number || '-'}</Typography>
    </TableCell>

    {/* card-number */}
    <TableCell align="left">
      <Typography variant="body2">{row.userBankAccount.card_number}</Typography>
    </TableCell>

    {/* tracking-code */}
    <TableCell align="left">
      <Typography variant="body2">{row.bankTransactionId || '-'}</Typography>
    </TableCell>

    {/* status */}
    <TableCell align="left">
      <TChip {...FiatWithdrawStatusChipMapper[row.status]} />
    </TableCell>
  </TableRow>
);
