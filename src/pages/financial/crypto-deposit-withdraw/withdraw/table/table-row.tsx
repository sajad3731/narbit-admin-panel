import type { MappedCryptoWithdrawal } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';
import type { FC } from 'react';

import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CryptoWithdrawStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { UserNameCell } from '../../components/user-name-cell';

// ----------------------------------------------------------------------

type CryptoWithdrawTableRowProps = {
  rowNumber: number;
  row: MappedCryptoWithdrawal;
  /** Resolved from the row's network config uuid one level up. */
  networkLabel?: string;
  onDetails?: () => void;
};

export const CryptoWithdrawTableRow: FC<CryptoWithdrawTableRowProps> = ({
  rowNumber,
  row,
  networkLabel,
  onDetails,
}) => {
  const { t } = useTranslate('common');

  // A withdrawal the backend can still act on is the one worth opening to
  // review; every other status opens the very same details, read-only. One the
  // hot wallet could not cover is still waiting on an admin, so it reads as
  // something to review too.
  const isActionable =
    row.status_type === 'WAITING_FOR_ADMIN_APPROVAL' ||
    row.status_type === 'INSUFFICIENT_HOT_BALANCE' ||
    row.status_type === 'FAILED';

  return (
    <TableRow hover>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* name */}
      <TableCell align="left">
        <UserNameCell userId={row.user_uuid} />
      </TableCell>
      {/* withdrawal currency */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.currency_meta?.logo_url}
          name={row.currency_meta?.persian_name}
          code={row.currency_type}
        />
      </TableCell>
      {/* fee — the platform's own cut, in the currency being withdrawn */}
      <TableCell align="left">
        <ShowCurrency
          value={row.service_fee}
          currencyType={row.currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* final amount — what the user receives */}
      <TableCell align="left">
        <ShowCurrency
          value={row.final_amount}
          currencyType={row.currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* network */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr" sx={{ textAlign: 'start' }}>
          {networkLabel || '-'}
        </Typography>
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
      {/* update-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.updated_at)}</Typography>
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status_type ? <TChip {...CryptoWithdrawStatusChipMapper[row.status_type]} /> : '-'}
      </TableCell>
      {/* action */}
      <TableCell>
        {isActionable ? (
          <Can
            anyOf={[
              PERM.cryptoApproveWithdraw,
              PERM.cryptoRejectWithdraw,
              PERM.cryptoRevertWithdrawToPendingApproval,
            ]}
          >
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onDetails}
            >
              {t('review-and-approve')}
            </Button>
          </Can>
        ) : (
          <Button
            size="small"
            sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
            variant="soft"
            color="inherit"
            onClick={onDetails}
          >
            {t('details')}
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
};
