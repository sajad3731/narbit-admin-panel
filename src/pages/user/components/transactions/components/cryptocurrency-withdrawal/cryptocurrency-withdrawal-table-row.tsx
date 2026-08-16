import type { MappedCryptoWithdrawal } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';
import type { FC } from 'react';

import { Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { CryptoWithdrawStatusChipMapper } from '@/constants/chips';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type CryptocurrencyWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedCryptoWithdrawal;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const CryptocurrencyWithdrawalTableRow: FC<CryptocurrencyWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  // Once the transaction is on-chain its real cost is known; until then the
  // estimate is the only figure there is.
  const networkFee = row.network_actual_fee ?? row.network_estimated_fee;

  return (
    <TableRow
      hover
      selected={selected}
      aria-checked={selected}
      tabIndex={-1}
      onClick={onRowAction}
      sx={{ cursor: onRowAction ? 'pointer' : undefined }}
    >
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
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
        <ShowCurrency value={row.amount} currencyType={row.currency_type} />
      </TableCell>

      {/* service fee */}
      <TableCell align="left">
        <ShowCurrency value={row.service_fee} currencyType={row.currency_type} />
      </TableCell>

      {/* network fee — paid in the chain's own coin, which the row does not name */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {networkFee || '-'}
        </Typography>
      </TableCell>

      {/* value in toman */}
      <TableCell align="left">
        <ShowCurrency value={row.value_in_irr} />
      </TableCell>

      {/* destination address */}
      <TableCell align="left">
        <Stack sx={{ gap: 0.25 }}>
          <CopyableText text={row.destination_address} tooltip />
          {row.destination_tag && (
            <Typography variant="caption" color="text.secondary" dir="ltr">
              {`${t('destination-tag')}: ${row.destination_tag}`}
            </Typography>
          )}
        </Stack>
      </TableCell>

      {/* transfer type */}
      <TableCell align="left">
        <Typography variant="body2">
          {row.transfer_type ? t(`crypto-transfer-types.${row.transfer_type}`) : '-'}
        </Typography>
      </TableCell>

      {/* registration-date */}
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
    </TableRow>
  );
};
