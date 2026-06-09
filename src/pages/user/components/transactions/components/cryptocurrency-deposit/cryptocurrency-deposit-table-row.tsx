import type { FC } from 'react';
import type { MappedSearchOtcTrades } from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { Button, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type CryptocurrencyDepositTableRowProps = {
  rowNumber: number;
  row: MappedSearchOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const CryptocurrencyDepositTableRow: FC<CryptocurrencyDepositTableRowProps> = ({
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

      {/* paymentCurrency */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.paymentCurrency || '-'}
        </Typography>
      </TableCell>

      {/* paymentAmount*/}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.paymentAmount}
        </Typography>
      </TableCell>

      {/* receivedCurrency */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {row.receivedCurrency || '-'}
        </Typography>
      </TableCell>

      {/* receivedAmount */}
      <TableCell align="left">
        <Typography variant="body2">{row.receivedAmount}</Typography>
      </TableCell>

      {/* unitPrice */}
      <TableCell align="left">
        <Typography variant="body2">{row.unitPrice}</Typography>
      </TableCell>

      {/* date */}
      <TableCell align="left">
        <Typography variant="body2">{row.date}</Typography>
      </TableCell>

      <TableCell align="left">
        <Button variant="soft" color="info" onClick={() => {}}>
          {t('transaction-link')}
        </Button>
      </TableCell>
    </TableRow>
  );
};
