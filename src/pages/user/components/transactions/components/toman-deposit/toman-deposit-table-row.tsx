import type { FC } from 'react';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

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
        <Typography variant="body2">{row.userBankAccount.bank_type_meta.persian_name}</Typography>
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
        <Typography variant="body2">
          {fThousandSeparator(row.amount)} {t('toman')}
        </Typography>
      </TableCell>

      {/* fee */}
      <TableCell align="left">
        <Typography variant="body2">
          {fThousandSeparator(row.serviceFee)} {t('toman')}
        </Typography>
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
