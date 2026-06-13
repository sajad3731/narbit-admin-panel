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
import { marketLabel } from 'src/pages/user/components/trades/components/detail/detail-shared';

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
  const renderSettlement = (kind: 'mismatch' | 'net') => {
    if (!settlementsEnabled) return '-';
    if (detailQuery?.isLoading) return <Spinner />;
    const detail = detailQuery?.data;
    if (!detail || !detail.hasSettlement) return '—';

    if (kind === 'mismatch') {
      return (
        <ShowCurrency
          value={detail.settlement?.mismatchAmount}
          currencyType={detail.mismatchCurrency}
          typographyProps={{
            variant: 'body2',
            sx: { color: signedAmountSxColor(detail.mismatchSignedNumber) },
          }}
        />
      );
    }
    return (
      <ShowCurrency
        value={detail.settlement?.netProfitAmount}
        currencyType={detail.quoteCurrency}
        typographyProps={{ variant: 'body2' }}
      />
    );
  };

  const { t } = useTranslate();

  // The currency each side is denominated in: paid (input) vs received (output).
  const inputCurrency = row.side === 'BUY' ? row.quoteCurrency : row.baseCurrency;
  const receivedCurrency = row.side === 'BUY' ? row.baseCurrency : row.quoteCurrency;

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
        <Typography variant="body2" noWrap>
          {marketLabel(
            row.baseCurrency,
            row.quoteCurrency,
            row.baseCurrencyMeta,
            row.quoteCurrencyMeta
          )}
        </Typography>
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
        <ShowCurrency value={row.inputAmount} currencyType={inputCurrency} />
      </TableCell>

      {/* expected-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.expectedOutputAmount} currencyType={receivedCurrency} />
      </TableCell>

      {/* actual-output */}
      <TableCell align="right" dir="rtl">
        <ShowCurrency value={row.outputAmount} currencyType={receivedCurrency} />
      </TableCell>

      {/* mismatch */}
      <TableCell align="center">{renderSettlement('mismatch')}</TableCell>

      {/* net-profit */}
      <TableCell align="center">{renderSettlement('net')}</TableCell>

      {/* date */}
      <TableCell dir="ltr">
        <Typography variant="body2" noWrap>
          {toJalali(row.date, 'YYYY/MM/DD HH:mm')}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
