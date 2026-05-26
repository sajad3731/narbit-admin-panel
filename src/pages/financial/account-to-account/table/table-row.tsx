import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { FiatDepositStatusType } from 'src/api/generated/api';
import type { MappedSearchDeposits } from 'src/domains/deposits/mappers/search-deposits.mapper';

import { Chip, Stack, Button, Tooltip, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fThousandSeparator } from 'src/utils/format-number';
import { fullNameCreator } from 'src/utils/fullname-creator';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type AccountToAccountTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeposits;
  selected?: boolean;
  onRowAction?: () => void;
  onPaymentConfirmation?: () => void;
  onDepositSlip?: () => void;
  onRefund?: () => void;
};

export const AccountToAccountTableRow: FC<AccountToAccountTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  onPaymentConfirmation,
  onDepositSlip,
  onRefund,
}) => {
  const { t } = useTranslate('common');

  const financialStatusMapper: Record<
    FiatDepositStatusType,
    { color: ChipProps['color']; label: string }
  > = {
    PENDING: { color: 'warning', label: t('deposit-statuses.PENDING') },
    SUCCESSFUL: { color: 'success', label: t('deposit-statuses.SUCCESSFUL') },
    FAILED: { color: 'error', label: t('deposit-statuses.FAILED') },
    WAITING_FOR_ADMIN_APPROVAL: {
      color: 'warning',
      label: t('deposit-statuses.WAITING_FOR_ADMIN_APPROVAL'),
    },
    ADMIN_APPROVED: { color: 'success', label: t('deposit-statuses.ADMIN_APPROVED') },
    ADMIN_REJECTED: { color: 'error', label: t('deposit-statuses.ADMIN_REJECTED') },
  };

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
          {/* <Box sx={{ width: 24, height: 24 }}>
            <img src={row} style={{ width: '100%', height: '100%' }} />
          </Box> */}
          <Tooltip title={row.userBankAccount.bank_type}>
            <Typography variant="body2" noWrap maxWidth={50}>
              {row.userBankAccount.bank_type || '-'}
            </Typography>
          </Tooltip>
        </Stack>
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <Tooltip title={row.userBankAccount.sheba_number}>
          <Typography variant="body2" noWrap maxWidth={60}>
            {row.userBankAccount.sheba_number || '-'}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status ? (
          <Chip
            size="small"
            color={financialStatusMapper[row.status].color}
            label={financialStatusMapper[row.status].label}
          />
        ) : (
          t('unknown')
        )}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left" sx={{ direction: 'rtl' }}>
        <Tooltip title={fThousandSeparator(row.amount)}>
          <Typography variant="body2" noWrap maxWidth={60} textAlign="left">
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
        <Tooltip title={row.bankTransactionId}>
          <Typography variant="body2" noWrap maxWidth={60}>
            {row.bankTransactionId || '-'}
          </Typography>
        </Tooltip>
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
