import type { FC } from 'react';
import type { UserOtcTradesRow } from 'src/domains/otc/hooks/useUserOtcTrades';

import { TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type ActivitiesTableRowProps = {
  rowNumber: number;
  row: UserOtcTradesRow;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const ActivitiesTableRow: FC<ActivitiesTableRowProps> = ({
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

      {/* activities */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* date-of-operation*/}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* documents */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* description */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* by */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>
    </TableRow>
  );
};
