import type { FC } from 'react';
import type { MappedSearchOtcTrades } from '@/domains/otc/mappers/search-otc-trades.mapper';

import { ChevronLeft } from 'lucide-react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { fThousandSeparator } from '@/utils/number';

import { TradeStatusChipMapper } from '@/constants/chips';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type OtcTradesTableRowProps = {
  rowNumber: number;
  row: MappedSearchOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const OtcTradesTableRow: FC<OtcTradesTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  // The unit price is a quote-currency figure. IRR goes in as its code so
  // ShowCurrency labels it toman in whole units; any other quote falls back to
  // its code when the meta carries no name — never to nothing, which would read
  // as rial and cut a crypto price to a whole number.
  const quoteUnit = row.isQuoteRial
    ? 'IRR'
    : (row.quoteCurrencyMeta?.persian_name ?? row.quoteCurrency);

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
          {fThousandSeparator(row.paymentAmount)}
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
        <Typography variant="body2">
          {row.receivedAmount ? fThousandSeparator(row.receivedAmount) : '-'}
        </Typography>
      </TableCell>

      {/* unitPrice */}
      <TableCell align="left">
        <ShowCurrency value={row.unitPrice} currencyType={quoteUnit} />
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
};
