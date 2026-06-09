import type { FC } from 'react';
import type { MappedSearchOtcTrades } from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { Button, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TradeStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

// ----------------------------------------------------------------------

type CryptocurrencyWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedSearchOtcTrades;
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

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* cryptocurrency */}
      <TableCell align="left">
        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
          {}
        </Typography>
      </TableCell>

      {/* creation*/}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* update */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* amount */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* network */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* fee */}
      <TableCell align="left">
        <TChip {...TradeStatusChipMapper[row.status]} />
      </TableCell>

      {/* source */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* status */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* action */}
      <TableCell align="left">
        <Button variant="soft" color="info" onClick={() => {}}>
          {t('transaction-link')}
        </Button>
      </TableCell>
    </TableRow>
  );
};
