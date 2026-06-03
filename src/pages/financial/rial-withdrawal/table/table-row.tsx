import type { FC } from 'react';
import type { MappedSearchWithdrawals } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { Tooltip, TableRow, TableCell, Typography, Button, Stack } from '@mui/material';

import { toJalali } from 'src/utils/date';
import { fullNameCreator } from 'src/utils/format-name';

import { useTranslate } from 'src/locales';
import { FiatWithdrawStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';
import { ShowCurrency } from 'src/components/show-currency';
import { ShowWithLogo } from 'src/components/show-with-logo';
import { CopyableText } from 'src/components/copyable-text';

// ----------------------------------------------------------------------

type RialWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedSearchWithdrawals;
  selected?: boolean;
  onRowAction?: () => void;
  onPaymentConfirmation?: () => void;
};

export const RialWithdrawalTableRow: FC<RialWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  onPaymentConfirmation,
}) => {
  const { t } = useTranslate('common');

  const actionButtonRender = () => {
    switch (row.status) {
      case 'WAITING_FOR_ADMIN_APPROVAL':
        return (
          <Button
            size="small"
            sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
            variant="soft"
            color="info"
            onClick={onPaymentConfirmation}
          >
            {t('payment-confirmation')}
          </Button>
        );

      default:
        return <Stack direction="column" gap={0.5} />;
    }
  };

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
        <ShowWithLogo
          url={row.userBankAccount.bank_type_meta.logo_url}
          name={row.userBankAccount.bank_type_meta.persian_name}
          maxSize={120}
        />
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status ? <TChip {...FiatWithdrawStatusChipMapper[row.status]} /> : '-'}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <ShowCurrency value={row.amount} />
      </TableCell>
      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row.type}`)}</Typography>
      </TableCell>
      {/* tracking-code */}
      <TableCell align="left">
        {row.bankTransactionId ? (
          <Tooltip title={row.bankTransactionId}>
            <CopyableText text={row.bankTransactionId}>
              <Typography variant="body2" noWrap maxWidth={60}>
                {row.bankTransactionId}
              </Typography>
            </CopyableText>
          </Tooltip>
        ) : (
          '-'
        )}
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        {row.userBankAccount.sheba_number ? (
          <Tooltip title={row.userBankAccount.sheba_number}>
            <CopyableText text={row.userBankAccount.sheba_number}>
              <Typography variant="body2" noWrap maxWidth={60}>
                {row.userBankAccount.sheba_number}
              </Typography>
            </CopyableText>
          </Tooltip>
        ) : (
          '-'
        )}
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row?.createdAt)}</Typography>
      </TableCell>
      {/* action */}
      <TableCell>{actionButtonRender()}</TableCell>
    </TableRow>
  );
};
