import type { FC } from 'react';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { TradeStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

type TomanWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedUserOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TomanWithdrawalTableRow: FC<TomanWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => (
  <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>

    {/* bank */}
    <TableCell align="left">
      <Typography variant="body2">{}</Typography>
    </TableCell>

    {/* registration-date*/}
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

    {/* sheba/card-number */}
    <TableCell align="left">
      <Typography variant="body2">{}</Typography>
    </TableCell>

    {/* tracking-code */}
    <TableCell align="left">
      <Typography variant="body2">{}</Typography>
    </TableCell>

    {/* status */}
    <TableCell align="left">
      <TChip {...TradeStatusChipMapper[row.status]} />
    </TableCell>
  </TableRow>
);
