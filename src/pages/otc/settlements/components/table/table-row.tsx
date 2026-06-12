import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedSearchOtcTrades } from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { LoaderCircle } from 'lucide-react';

import { Box, Chip, TableCell, TableRow, Typography } from '@mui/material';

import { signedAmountSxColor } from 'src/utils/amount-color';
import { toJalali } from 'src/utils/date';

import { SideChipMapper, TradeStatusChipMapper } from 'src/constants/chips';

import { CopyableText } from 'src/components/copyable-text';
import { TChip } from 'src/components/translated-chip';

import { ShowCurrency } from 'src/components/show-currency';
import { useTranslate } from 'src/locales';
import {
  fmtAmount,
  marketLabel,
} from '../../../../user/components/trades/components/detail/detail-shared';

// ----------------------------------------------------------------------

const Spinner: FC = () => (
  <Box
    sx={{
      display: 'inline-flex',
      animation: 'otc-spin 1s linear infinite',
      '@keyframes otc-spin': { to: { transform: 'rotate(360deg)' } },
    }}
  >
    <LoaderCircle size={14} />
  </Box>
);

type SettlementDetailQuery = { isLoading: boolean; data?: MappedOtcTradeDetail } | undefined;

type SettlementsTableRowProps = {
  row: MappedSearchOtcTrades;
  rowNumber: number;
  settlementsEnabled: boolean;
  detailQuery: SettlementDetailQuery;
  onRowAction: () => void;
};

export const SettlementsTableRow: FC<SettlementsTableRowProps> = ({
  row,
  rowNumber,
  settlementsEnabled,
  detailQuery,
  onRowAction,
}) => {
  // const isBuy = row.transactionType === 'BUY';
  // const inputCurrency = isBuy ? row.quoteCurrency : row.baseCurrency;
  // const outputCurrency = isBuy ? row.baseCurrency : row.quoteCurrency;

  const renderSettlement = (kind: 'mismatch' | 'net') => {
    if (!settlementsEnabled) return '—';
    if (detailQuery?.isLoading) return <Spinner />;
    const detail = detailQuery?.data;
    if (!detail || !detail.hasSettlement) return '—';

    if (kind === 'mismatch') {
      return (
        <Typography
          variant="body2"
          dir="ltr"
          sx={{ color: signedAmountSxColor(detail.mismatchSignedNumber) }}
        >
          {fmtAmount(detail.settlement?.mismatchAmount, detail.mismatchCurrency)}
        </Typography>
      );
    }
    return (
      <Typography variant="body2" dir="ltr">
        {fmtAmount(detail.settlement?.netProfitAmount, detail.quoteCurrency)}
      </Typography>
    );
  };

  const { t } = useTranslate();

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={onRowAction}>
      {/* row */}
      <TableCell>{rowNumber}</TableCell>

      {/* otc-trade-uuid */}
      <TableCell>
        <CopyableText text={row.id} tooltip />
      </TableCell>

      {/* user-uuid */}
      <TableCell>
        <CopyableText text={row.userUuid} tooltip />
      </TableCell>

      {/* market */}
      <TableCell>
        {marketLabel(
          row.baseCurrency,
          row.quoteCurrency,
          row.baseCurrencyMeta,
          row.quoteCurrencyMeta
        )}
      </TableCell>

      {/* side */}
      <TableCell>
        <TChip size="small" {...SideChipMapper[row.side]} />
      </TableCell>

      {/* strategy */}
      <TableCell>
        <Chip size="small" variant="outlined" label={t(`strategy-type.${row.strategy}`)} />
      </TableCell>

      {/* status */}
      <TableCell>
        <TChip size="small" {...TradeStatusChipMapper[row.status]} />
      </TableCell>

      {/* input-amount */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.inputAmount} />
        {/* {(row.inputAmount, inputCurrency)} */}
      </TableCell>

      {/* expected-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.expectedOutputAmount} />
        {/* {fmtAmount(row.expectedOutputAmount, outputCurrency)} */}
      </TableCell>

      {/* actual-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.outputAmount} />
        {/* {fmtAmount(row.outputAmount, outputCurrency)} */}
      </TableCell>

      {/* mismatch */}
      <TableCell align="right">{renderSettlement('mismatch')}</TableCell>

      {/* net-profit */}
      <TableCell align="right">{renderSettlement('net')}</TableCell>

      {/* date */}
      <TableCell dir="ltr">{toJalali(row.date, 'YYYY/MM/DD HH:mm')}</TableCell>
    </TableRow>
  );
};
