import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';

import { Divider, Link, Stack, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { TradeStatusChipMapper } from 'src/constants/chips';
import { useTranslate } from 'src/locales';

import { CopyableText } from 'src/components/copyable-text';
import { TChip } from 'src/components/translated-chip';

import { fPercent } from 'src/utils/format-number';
import { DetailRow, fmtAmount, marketLabel, SideChip, StrategyChip } from './detail-shared';

interface SummarySectionProps {
  trade: MappedOtcTradeDetail;
  onOpenTrade?: (uuid: string) => void;
}

export const SummarySection: FC<SummarySectionProps> = ({ trade, onOpenTrade }) => {
  const { t } = useTranslate('common');

  const isBuy = trade.side === 'BUY';
  // Input is what the user provides; output is what they receive (the mismatch currency).
  const inputCurrency = isBuy ? trade.quoteCurrency : trade.baseCurrency;
  const outputCurrency = trade.mismatchCurrency;

  return (
    <Stack direction="column" divider={<Divider />} rowGap={1}>
      <DetailRow label={t('trade-side')} value={<SideChip side={trade.side} />} />
      <DetailRow
        label={t('status')}
        value={<TChip size="small" {...TradeStatusChipMapper[trade.status]} />}
      />
      <DetailRow label={t('strategy')} value={<StrategyChip strategy={trade.strategy} />} />
      <DetailRow
        label={t('market')}
        value={marketLabel(
          trade.baseCurrency,
          trade.quoteCurrency,
          trade.baseCurrencyMeta,
          trade.quoteCurrencyMeta
        )}
      />
      <DetailRow label={t('date')} value={toJalali(trade.createdAt, 'YYYY/MM/DD HH:mm') ?? '—'} />
      <DetailRow label={t('input-amount')} value={fmtAmount(trade.inputAmount, inputCurrency)} />
      <DetailRow label={t('output-amount')} value={fmtAmount(trade.outputAmount, outputCurrency)} />
      <DetailRow
        label={t('applied-price')}
        value={fmtAmount(trade.appliedPrice, trade.quoteCurrency)}
      />
      <DetailRow
        label={t('market-price')}
        value={fmtAmount(trade.marketPrice, trade.quoteCurrency)}
      />
      <DetailRow label={t('spread-rate')} value={fPercent(trade.spreadAsPercent)} />
      <DetailRow label={t('fee-rate')} value={fPercent(trade.feeRateAsPercent)} />
      <DetailRow label={t('fee')} value={fmtAmount(trade.feeAmount, trade.quoteCurrency)} />
      <DetailRow
        label={t('otc-provider-fee')}
        value={fmtAmount(trade.providerFeeAmount, trade.quoteCurrency)}
      />
      <DetailRow
        label={t('total-value')}
        value={fmtAmount(trade.totalValue, trade.quoteCurrency)}
      />
      <DetailRow label={t('value-in-toman')} value={fmtAmount(trade.valueInIrr, 'IRR')} />
      {trade.externalTraceId ? (
        <DetailRow
          label={t('external-trace-id')}
          value={
            <CopyableText text={trade.externalTraceId}>
              <Typography variant="caption" dir="ltr" sx={{ cursor: 'pointer' }}>
                {trade.externalTraceId}
              </Typography>
            </CopyableText>
          }
        />
      ) : null}
      {trade.parentTradeUuid ? (
        <DetailRow
          label={t('otc-parent-trade')}
          value={
            onOpenTrade ? (
              <Link
                component="button"
                type="button"
                variant="caption"
                dir="ltr"
                onClick={() => onOpenTrade(trade.parentTradeUuid as string)}
              >
                {trade.parentTradeUuid.slice(0, 8)}…
              </Link>
            ) : (
              <Typography variant="caption" dir="ltr">
                {trade.parentTradeUuid.slice(0, 8)}…
              </Typography>
            )
          }
        />
      ) : null}
    </Stack>
  );
};
