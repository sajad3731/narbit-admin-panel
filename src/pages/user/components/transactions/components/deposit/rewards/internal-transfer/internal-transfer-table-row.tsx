import type { MappedInternalTransfer } from '@/domains/ledger/mappers/search-internal-transfers.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';

// ----------------------------------------------------------------------

interface InternalTransferTableRowProps {
  rowNumber: number;
  row: MappedInternalTransfer;
}

// ----------------------------------------------------------------------

export const InternalTransferTableRow: FC<InternalTransferTableRowProps> = ({ rowNumber, row }) => (
  <TableRow hover tabIndex={-1}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>

    {/* cryptocurrency */}
    <TableCell align="left">
      <ShowWithLogo
        url={row.currency_meta?.logo_url ?? row.currency.logo_path}
        name={row.currency.persian_name}
        code={row.currency.code}
      />
    </TableCell>

    {/* date */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.created_at)}</Typography>
    </TableCell>

    {/* amount */}
    <TableCell align="left">
      <ShowCurrency value={row.amount} currencyType={row.currency.code} />
    </TableCell>

    {/* source wallet — the sender's account, which is all the row names it by */}
    <TableCell align="left">
      <CopyableText text={row.sender_account.account_uuid} tooltip />
    </TableCell>
  </TableRow>
);
