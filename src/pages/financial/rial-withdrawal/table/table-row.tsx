import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { FiatWithdrawStatusType } from 'src/api/generated/api';
import type { MappedSearchWithdrawals } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { Chip, Stack, Tooltip, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fullNameCreator } from 'src/utils/fullname-creator';
import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type RialWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedSearchWithdrawals;
  selected?: boolean;
  onRowAction?: () => void;
  showDetails?: () => void;
};

export const RialWithdrawalTableRow: FC<RialWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  showDetails,
}) => {
  const { t } = useTranslate('common');

  const financialStatusMapper: Record<
    FiatWithdrawStatusType,
    { color: ChipProps['color']; label: string }
  > = {
    INITIATED: { color: 'warning', label: t('withdraw-statuses.INITIATED') },
    PENDING: { color: 'warning', label: t('withdraw-statuses.PENDING') },
    SENT: { color: 'warning', label: t('withdraw-statuses.SENT') },
    SUCCESSFUL: { color: 'success', label: t('withdraw-statuses.SUCCESSFUL') },
    FAILED: { color: 'error', label: t('withdraw-statuses.FAILED') },
    REVERSED: { color: 'info', label: t('withdraw-statuses.REVERSED') },
    WAITING_FOR_ADMIN_APPROVAL: {
      color: 'warning',
      label: t('withdraw-statuses.WAITING_FOR_ADMIN_APPROVAL'),
    },
    ADMIN_APPROVED: { color: 'success', label: t('withdraw-statuses.ADMIN_APPROVED') },
    ADMIN_REJECTED: { color: 'error', label: t('withdraw-statuses.ADMIN_REJECTED') },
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
      {/* status */}
      <TableCell align="left">
        {row.status ? (
          <Chip
            slotProps={{
              label: { sx: { padding: '1px 4px !important' } },
            }}
            size="small"
            color={financialStatusMapper[row.status].color}
            label={financialStatusMapper[row.status].label}
          />
        ) : (
          t('unknown')
        )}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <Typography variant="body2">{fThousandSeparator(row.amount)}</Typography>
      </TableCell>
      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row.type}`)}</Typography>
      </TableCell>
      {/* tracking-code */}
      <TableCell align="left">
        <Typography variant="body2">{row.paymentServiceTransactionId || '-'}</Typography>
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <Tooltip title={row.userBankAccount.sheba_number}>
          <Typography variant="body2" noWrap maxWidth={60}>
            {row.userBankAccount.sheba_number || '-'}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row?.createdAt)}</Typography>
      </TableCell>
      {/* action */}
      {/* <TableCell>
        <Button
          size="small"
          sx={{ padding: 0, fontWeight: 'medium' }}
          variant="soft"
          color="info"
          onClick={showDetails}
        >
          {t('details')}
        </Button>
      </TableCell> */}
    </TableRow>
  );
};
