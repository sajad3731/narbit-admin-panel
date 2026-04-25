import type { FC } from 'react';
import type { UserOtcTradesRow } from 'src/domains/otc/hooks/useUserOtcTrades';

import { TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type WalletTableRowProps = {
  rowNumber: number;
  row: UserOtcTradesRow;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const WalletTableRow: FC<WalletTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="center">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* paymentCurrency */}
      <TableCell align="center">
        <Typography variant="body2" noWrap>
          {row.paymentCurrency || '-'}
        </Typography>
      </TableCell>

      {/* paymentAmount*/}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.paymentAmount}
        </Typography>
      </TableCell>

      {/* receivedCurrency */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.receivedCurrency || '-'}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
