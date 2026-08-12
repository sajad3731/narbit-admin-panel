import type { MappedCryptoDeposit } from '@/domains/crypto/mappers/search-crypto-deposits.mapper';
import type { FC } from 'react';

import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CryptoDepositStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { UserNameCell } from '../../components/user-name-cell';

// ----------------------------------------------------------------------

type CryptoDepositTableRowProps = {
  rowNumber: number;
  row: MappedCryptoDeposit;
  onDepositConfirmation?: () => void;
};

export const CryptoDepositTableRow: FC<CryptoDepositTableRowProps> = ({
  rowNumber,
  row,
  onDepositConfirmation,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* name — the deposit carries a uuid, not the person behind it */}
      <TableCell align="left">
        <UserNameCell userId={row.user_uuid} />
      </TableCell>
      {/* cryptocurrency */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.currency_meta?.logo_url}
          name={row.currency_meta?.persian_name}
          code={row.currency_type}
        />
      </TableCell>
      {/* amount */}
      <TableCell align="left">
        <ShowCurrency
          value={row.amount}
          currencyType={row.currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* value in toman */}
      <TableCell align="left">
        <ShowCurrency value={row.value_in_irr} stackProps={{ sx: { justifyContent: 'start' } }} />
      </TableCell>
      {/* confirmations */}
      <TableCell align="left">
        <Typography variant="body2">{row.confirmation_number}</Typography>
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
        {row.status_type ? <TChip {...CryptoDepositStatusChipMapper[row.status_type]} /> : '-'}
      </TableCell>
      {/* action */}
      <TableCell>
        {row.status_type === 'WAITING_FOR_ADMIN_APPROVAL' && (
          <Can anyOf={[PERM.cryptoApproveDeposit, PERM.cryptoRejectDeposit]}>
            <Button
              size="small"
              sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
              variant="soft"
              color="info"
              onClick={onDepositConfirmation}
            >
              {t('deposit-confirmation')}
            </Button>
          </Can>
        )}
      </TableCell>
    </TableRow>
  );
};
