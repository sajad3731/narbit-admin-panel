import type { FC } from 'react';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';

import { ShowToman } from 'src/components/show-toman';
import { ShowCurrencyWithLogo } from 'src/components/show-currency-with-logo';

// ----------------------------------------------------------------------

type TomanDepositTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeposits;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TomanDepositTableRow: FC<TomanDepositTableRowProps> = ({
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

      {/* bank */}
      <TableCell align="left">
        <ShowCurrencyWithLogo
          url={row.userBankAccount.bank_type_meta?.logo_url}
          name={row.userBankAccount.bank_type_meta?.persian_name}
          maxSize={100}
        />
      </TableCell>

      {/* registration-type */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.createdAt)}</Typography>
      </TableCell>

      {/* update-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.updatedAt)}</Typography>
      </TableCell>

      {/* amount */}
      <TableCell align="left">
        <ShowToman value={row.amount} />
      </TableCell>

      {/* fee */}
      <TableCell align="left">
        <ShowToman value={row.serviceFee} />
      </TableCell>

      {/* source-account */}
      <TableCell align="left">
        <Typography variant="body2">{row.userBankAccount.account_number}</Typography>
      </TableCell>

      {/* source-card-number */}
      <TableCell align="left">
        <Typography variant="body2">{row.userBankAccount.card_number}</Typography>
      </TableCell>

      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row?.type}`)}</Typography>
      </TableCell>
    </TableRow>
  );
};
