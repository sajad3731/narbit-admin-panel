import type { MappedSearchWithdrawals } from '@/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { FiatWithdrawStatusChipMapper } from '@/constants/chips';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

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
      <ShowWithLogo
        url={row.userBankAccount.bank_type_meta?.logo_url}
        name={row.userBankAccount.bank_type_meta?.persian_name}
        maxSize={100}
      />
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
      <ShowCurrency value={row.amount} />
    </TableCell>

    {/* fee */}
    <TableCell align="left">
      <ShowCurrency value={row.serviceFee} />
    </TableCell>

    {/* final amount */}
    <TableCell align="left">
      <ShowCurrency value={row.finalAmount} />
    </TableCell>

    {/* sheba */}
    <TableCell align="left">
      <CopyableText text={row.userBankAccount.sheba_number} tooltip />
    </TableCell>

    {/* card-number */}
    <TableCell align="left">
      <CopyableText text={row.userBankAccount.card_number} tooltip />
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
