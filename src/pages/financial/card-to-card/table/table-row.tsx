import type { FC } from 'react';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { CopyableText } from 'src/components/copyable-text';
import { ShowCurrency } from 'src/components/show-currency';
import { ShowWithLogo } from 'src/components/show-with-logo';
import { TChip } from 'src/components/translated-chip';
import { UsernameLink } from 'src/components/username-link';
import { DepositStatusChipMapper } from 'src/constants/chips';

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
}) => (
  <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>
    {/* name */}
    <TableCell align="left">
      <UsernameLink
        firstName={row.user.first_name}
        lastName={row.user.last_name}
        id={row.userId}
        tooltip
      />
    </TableCell>
    {/* bank */}
    <TableCell align="left">
      <ShowWithLogo
        url={row.userBankAccount.bank_type_meta.logo_url}
        name={row.userBankAccount.bank_type_meta.persian_name}
        maxSize={120}
      />
    </TableCell>
    {/* card number */}
    <TableCell align="left">
      <CopyableText text={row.userBankAccount.card_number} tooltip />
    </TableCell>
    {/* status */}
    <TableCell align="left">
      {row.status ? <TChip {...DepositStatusChipMapper[row.status]} /> : '-'}
    </TableCell>
    {/* deposit-amount */}
    <TableCell align="left">
      <ShowCurrency value={row.amount} />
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
