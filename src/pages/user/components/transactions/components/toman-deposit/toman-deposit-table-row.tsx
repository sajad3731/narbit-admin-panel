import type { FC } from 'react';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type TomanDepositTableRowProps = {
  rowNumber: number;
  row: MappedUserOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TomanDepositTableRow: FC<TomanDepositTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* bank */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* registration-type */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* update-date */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* amount */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* fee */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* source-account */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* source-card-number */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>
    </TableRow>
  );
};
