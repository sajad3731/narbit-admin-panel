import type { FC } from 'react';
import type { MappedSearchDeposits } from '@/domains/deposits/mappers/search-deposits.mapper';

import { Button, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { DepositStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { UsernameLink } from '@/components/username-link';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type AccountToAccountTableRowProps = {
  rowNumber: number;
  row: MappedSearchDeposits;
  selected?: boolean;
  onRowAction?: () => void;
  onPaymentConfirmation?: () => void;
};

export const AccountToAccountTableRow: FC<AccountToAccountTableRowProps> = ({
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
          <Can
            anyOf={[
              PERM.approveFiatDepositApiV1AdminFiatDepositsFiatDepositUuidApprovePatch,
              PERM.rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch,
            ]}
          >
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onPaymentConfirmation}
            >
              {t('payment-confirmation')}
            </Button>
          </Can>
        );

      default:
        return (
          <Stack
            direction="column"
            sx={{
              gap: 0.5,
            }}
          />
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
          name={row.userBankAccount.bank_type_meta.persian_name}
          url={row.userBankAccount.bank_type_meta.logo_url}
          maxSize={120}
        />
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <CopyableText text={row.userBankAccount.sheba_number} tooltip />
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status ? <TChip {...DepositStatusChipMapper[row.status]} /> : '-'}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <ShowCurrency value={row.amount} />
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
        <CopyableText text={row.bankTransactionId} />
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography
          variant="body2"
          noWrap
          sx={{
            maxWidth: 75,
          }}
        >
          {toJalali(row?.createdAt)}
        </Typography>
      </TableCell>
      {/* update */}
      <TableCell align="left">
        <Typography
          variant="body2"
          noWrap
          sx={{
            maxWidth: 75,
          }}
        >
          {toJalali(row?.updatedAt)}
        </Typography>
      </TableCell>
      {/* action */}
      <TableCell>{actionButtonRender()}</TableCell>
    </TableRow>
  );
};
