import type { FC } from 'react';
import type { MappedBankAccountsConfigs } from '@/domains/bank-account/mappers/bank-accounts-configs.mapper';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';

import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { getShebaBank } from '@/utils/bank/sheba';

import { IdentifiedDepositStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type UnassignedPaymentsTableRowProps = {
  rowNumber: number;
  row: MappedIdentifiedDeposit;
  banks?: MappedBankAccountsConfigs[];
  /** Absent when the role can complete neither assign nor refund. */
  onReview?: () => void;
};

export const UnassignedPaymentsTableRow: FC<UnassignedPaymentsTableRowProps> = ({
  rowNumber,
  row,
  banks,
  onReview,
}) => {
  const { t } = useTranslate('common');

  // The deposit names no source bank, but the sender's sheba carries its code.
  const shebaBank = getShebaBank(row.source_iban);
  const bank = banks?.find(({ code }) => code === shebaBank?.bankType);

  return (
    <TableRow hover tabIndex={-1}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* name */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.source_account_holder_name || t('unassigned-payment.no-name')}
        </Typography>
      </TableCell>
      {/* bank */}
      <TableCell align="left">
        {shebaBank ? (
          <ShowWithLogo name={bank?.name ?? shebaBank.persianName} url={bank?.logo} maxSize={120} />
        ) : (
          '-'
        )}
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <CopyableText text={row.source_iban} tooltip />
      </TableCell>
      {/* status */}
      <TableCell align="left">
        <TChip {...IdentifiedDepositStatusChipMapper[row.status_type]} />
      </TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <ShowCurrency value={row.amount} />
      </TableCell>
      {/* created-at */}
      <TableCell align="left">
        <Typography variant="body2" noWrap sx={{ maxWidth: 75 }}>
          {toJalali(row.created_at)}
        </Typography>
      </TableCell>
      {/* update */}
      <TableCell align="left">
        <Typography variant="body2" noWrap sx={{ maxWidth: 75 }}>
          {toJalali(row.updated_at)}
        </Typography>
      </TableCell>
      {/* action */}
      <TableCell>
        {onReview && row.status_type === 'UNASSIGNED' && (
          <Button
            size="small"
            sx={{ fontWeight: 'medium', textWrap: 'nowrap' }}
            variant="soft"
            color="info"
            onClick={onReview}
          >
            {t('unassigned-payment.review')}
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
};
