import type { FC } from 'react';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { Box, Stack, Button, Tooltip, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fThousandSeparator } from 'src/utils/format-number';
import { fullNameCreator } from 'src/utils/fullname-creator';

import { useTranslate } from 'src/locales';
import { FiatWithdrawStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';
import { CopyableText } from 'src/components/copyable-text';

// ----------------------------------------------------------------------

type AccountToAccountTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeposits;
  selected?: boolean;
  onRowAction?: () => void;
  onPaymentConfirmation?: () => void;
  // onDepositSlip?: () => void;
  // onRefund?: () => void;
};

export const AccountToAccountTableRow: FC<AccountToAccountTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  onPaymentConfirmation,
  // onDepositSlip,
  // onRefund,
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
        return (
          <Stack direction="column" gap={0.5}>
            {/* <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onPaymentConfirmation}
            >
              {t('payment-confirmation')}
            </Button>
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onDepositSlip}
            >
              {t('deposit-slip')}
            </Button>
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onRefund}
            >
              {t('refund')}
            </Button> */}
          </Stack>
        );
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
          t('unknown')
        )}
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status ? <TChip {...FiatWithdrawStatusChipMapper[row.status]} /> : t('unknown')}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left" sx={{ direction: 'rtl' }}>
        <Tooltip title={fThousandSeparator(row.amount)}>
          <Typography variant="body2" noWrap maxWidth={120} textAlign="left">
            {fThousandSeparator(row.amount)}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row.type}`)}</Typography>
      </TableCell>
      {/* ref-id */}
      <TableCell align="left">
        <Typography variant="body2">{row.paymentServiceTransactionId || '-'}</Typography>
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
          t('unknown')
        )}
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2" noWrap maxWidth={75}>
          {toJalali(row?.createdAt)}
        </Typography>
      </TableCell>
      {/* update */}
      <TableCell align="left">
        <Typography variant="body2" noWrap maxWidth={75}>
          {toJalali(row?.updatedAt)}
        </Typography>
      </TableCell>
      {/* action */}
      <TableCell>{actionButtonRender()}</TableCell>
    </TableRow>
  );
};
