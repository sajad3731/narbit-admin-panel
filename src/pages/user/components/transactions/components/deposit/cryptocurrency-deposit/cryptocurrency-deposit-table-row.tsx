import type { MappedCryptoDeposit } from '@/domains/crypto/mappers/search-crypto-deposits.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CryptoDepositStatusChipMapper } from '@/constants/chips';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type CryptocurrencyDepositTableRowProps = {
  rowNumber: number;
  row: MappedCryptoDeposit;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const CryptocurrencyDepositTableRow: FC<CryptocurrencyDepositTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => (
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

    {/* value in toman */}
    <TableCell align="left">
      <ShowCurrency value={row.value_in_irr} />
    </TableCell>

    {/* confirmations */}
    <TableCell align="left">
      <Typography variant="body2">{row.confirmation_number}</Typography>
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
      {row.status_type ? <TChip {...CryptoDepositStatusChipMapper[row.status_type]} /> : '-'}
    </TableCell>
  </TableRow>
);
