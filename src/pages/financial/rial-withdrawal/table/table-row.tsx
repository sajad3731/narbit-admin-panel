import type { MappedSearchWithdrawals } from '@/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { FC } from 'react';

import { Button, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { FiatWithdrawStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { UsernameLink } from '@/components/username-link';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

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
  onPaymentConfirmation,
}) => {
  const { t } = useTranslate('common');

  const actionButtonRender = () => {
    switch (row.status) {
      case 'WAITING_FOR_ADMIN_APPROVAL':
        return (
          <Can
            anyOf={[
              PERM.approveFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidApprovePatch,
              PERM.rejectFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidRejectPatch,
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
    <TableRow hover>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* name */}
      <TableCell align="left">
        <UsernameLink
          firstName={row.user.first_name}
          lastName={row.user.last_name}
          id={row.user.user_uuid}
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
      {/* status */}
      <TableCell align="left">
        {row.status ? <TChip {...FiatWithdrawStatusChipMapper[row.status]} /> : '-'}
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <ShowCurrency
          value={row.amount}
          stackProps={{
            sx: { justifyContent: 'start' },
          }}
        />
      </TableCell>
      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{t(`deposit-types.${row.type}`)}</Typography>
      </TableCell>
      {/* tracking-code */}
      <TableCell align="left">
        <CopyableText text={row.bankTransactionId} />
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <CopyableText text={row.userBankAccount.sheba_number} />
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
