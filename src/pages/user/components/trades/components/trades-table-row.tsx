import type { FC } from 'react';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { ChevronLeft } from 'lucide-react';

import { TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';
import { fNumber } from 'src/utils/format-number';

import { TradeStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

type TradesTableRowProps = {
  rowNumber: number;
  row: MappedUserOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TradesTableRow: FC<TradesTableRowProps> = ({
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

    {/* paymentCurrency */}
    <TableCell align="left">
      <Typography variant="body2" noWrap>
        {row.paymentCurrency || '-'}
      </Typography>
    </TableCell>

    {/* paymentAmount*/}
    <TableCell align="left">
      <Typography variant="body2" dir="ltr">
        {fNumber(row.paymentAmount)}
      </Typography>
    </TableCell>

    {/* receivedCurrency */}
    <TableCell align="left">
      <Typography variant="body2" dir="ltr">
        {fNumber(row.receivedCurrency) || '-'}
      </Typography>
    </TableCell>

    {/* receivedAmount */}
    <TableCell align="left">
      <Typography variant="body2">{fNumber(row.receivedAmount)}</Typography>
    </TableCell>

    {/* unitPrice */}
    <TableCell align="left">
      <Typography variant="body2">{fNumber(row.unitPrice)}</Typography>
    </TableCell>

    {/* status */}
    <TableCell align="left">
      <TChip {...TradeStatusChipMapper[row.status]} />
    </TableCell>

    {/* date */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.date)}</Typography>
    </TableCell>

    <TableCell align="left">
      <ChevronLeft />
    </TableCell>
  </TableRow>
);
