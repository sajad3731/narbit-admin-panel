import type { MappedCryptoWithdrawal } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';
import type { FC } from 'react';

import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CryptoWithdrawStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { UsernameLink } from '@/components/username-link';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

type CryptoWithdrawTableRowProps = {
  rowNumber: number;
  row: MappedCryptoWithdrawal;
  onWithdrawConfirmation?: () => void;
};

export const CryptoWithdrawTableRow: FC<CryptoWithdrawTableRowProps> = ({
  rowNumber,
  row,
  onWithdrawConfirmation,
}) => {
  const { t } = useTranslate('common');

  // Once the transaction is on-chain its real cost is known; until then the
  // estimate is the only figure there is.
  const networkFee = row.network_actual_fee ?? row.network_estimated_fee;

  return (
    <TableRow hover>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* user — the withdrawal carries a uuid, not the person behind it */}
      <TableCell align="left">
        <UsernameLink id={row.user_uuid} username={row.user_uuid} tooltip />
      </TableCell>
      {/* cryptocurrency */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.currency_meta?.logo_url}
          name={row.currency_meta?.persian_name}
          code={row.currency_type}
        />
      </TableCell>
      {/* status */}
      <TableCell align="left">
        {row.status_type ? <TChip {...CryptoWithdrawStatusChipMapper[row.status_type]} /> : '-'}
      </TableCell>
      {/* amount */}
      <TableCell align="left">
        <ShowCurrency
          value={row.amount}
          currencyType={row.currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* network fee — paid in the chain's own coin, which the row does not name */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {networkFee || '-'}
        </Typography>
      </TableCell>
      {/* value in toman */}
      <TableCell align="left">
        <ShowCurrency value={row.value_in_irr} stackProps={{ sx: { justifyContent: 'start' } }} />
      </TableCell>
      {/* destination address */}
      <TableCell align="left">
        <CopyableText text={row.destination_address} tooltip />
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
      {/* action */}
      <TableCell>
        {row.status_type === 'WAITING_FOR_ADMIN_APPROVAL' && (
          <Can anyOf={[PERM.cryptoApproveWithdraw, PERM.cryptoRejectWithdraw]}>
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onWithdrawConfirmation}
            >
              {t('withdraw-confirmation')}
            </Button>
          </Can>
        )}
      </TableCell>
    </TableRow>
  );
};
