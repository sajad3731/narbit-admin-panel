import type { MappedSearchDeposits } from '@/domains/deposits/mappers/search-deposits.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { DepositStatusChipMapper } from '@/constants/chips';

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
        <ShowWithLogo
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
        <ShowCurrency value={row.amount} />
      </TableCell>

      {/* fee */}
      <TableCell align="left">
        <ShowCurrency value={row.serviceFee} />
      </TableCell>

      {/* final deposit */}
      <TableCell align="left">
        <ShowCurrency value={row.finalDeposit} />
      </TableCell>

      {/* source-account */}
      <TableCell align="left">
        <CopyableText text={row.userBankAccount.account_number} tooltip />
      </TableCell>

      {/* source-card-number */}
      <TableCell align="left">
        <CopyableText text={row.userBankAccount.card_number} tooltip />
      </TableCell>

      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row?.type}`)}</Typography>
      </TableCell>

      {/* deposit-status */}
      <TableCell align="left">
        {row.status ? <TChip {...DepositStatusChipMapper[row.status]} /> : '-'}
      </TableCell>
    </TableRow>
  );
};
