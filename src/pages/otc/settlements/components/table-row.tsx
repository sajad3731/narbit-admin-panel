import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';
import type { MappedSearchOtcTrades } from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { ChevronLeft, LoaderCircle } from 'lucide-react';

import { Box, TableRow, TableCell, Typography, IconButton } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { TradeStatusChipMapper } from 'src/constants/chips';
import { otcMismatchTextColor } from 'src/domains/otc/utils';

import { TChip } from 'src/components/translated-chip';
import { CopyableText } from 'src/components/copyable-text';

import {
  SideChip,
  fmtAmount,
  UuidShort,
  marketLabel,
  StrategyChip,
} from '../../../user/components/trades/components/detail/detail-shared';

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
  const isBuy = row.transactionType === 'BUY';
  const inputCurrency = isBuy ? row.quoteCurrency : row.baseCurrency;
  const outputCurrency = isBuy ? row.baseCurrency : row.quoteCurrency;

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
          sx={{ color: otcMismatchTextColor(detail.mismatchSignedNumber) }}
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

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={onRowAction}>
      {/* row */}
      <TableCell>{rowNumber}</TableCell>

      {/* otc-trade-uuid */}
      <TableCell onClick={(e) => e.stopPropagation()}>
        <CopyableText text={row.id}>
          <UuidShort uuid={row.id} />
        </CopyableText>
      </TableCell>

      {/* user-uuid */}
      <TableCell onClick={(e) => e.stopPropagation()}>
        <CopyableText text={row.userUuid}>
          <UuidShort uuid={row.userUuid} />
        </CopyableText>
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
        <SideChip side={row.transactionType} />
      </TableCell>

      {/* strategy */}
      <TableCell>
        <StrategyChip strategy={row.strategy} />
      </TableCell>

      {/* status */}
      <TableCell>
        <TChip size="small" {...TradeStatusChipMapper[row.status]} />
      </TableCell>

      {/* input-amount */}
      <TableCell align="right" dir="ltr">
        {fmtAmount(row.inputAmount, inputCurrency)}
      </TableCell>

      {/* expected-output */}
      <TableCell align="right" dir="ltr">
        {fmtAmount(row.expectedOutputAmount, outputCurrency)}
      </TableCell>

      {/* actual-output */}
      <TableCell align="right" dir="ltr">
        {fmtAmount(row.outputAmount, outputCurrency)}
      </TableCell>

      {/* mismatch */}
      <TableCell align="right">{renderSettlement('mismatch')}</TableCell>

      {/* net-profit */}
      <TableCell align="right">{renderSettlement('net')}</TableCell>

      {/* date */}
      <TableCell dir="ltr">{toJalali(row.date, 'YYYY/MM/DD HH:mm')}</TableCell>

      {/* action */}
      <TableCell>
        <IconButton size="small">
          <ChevronLeft size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
