import type { FC } from 'react';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { Chip, Divider, Link, Stack, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { SideChipMapper, TradeStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

import { marketLabel } from './detail-shared';
import { DetailRow } from '@/components/detail-row';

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
    <Stack
      direction="column"
      divider={<Divider />}
      sx={{
        rowGap: 1,
      }}
    >
      <DetailRow
        label={t('trade-side')}
        value={<TChip size="small" {...SideChipMapper[trade.side]} />}
      />
      <DetailRow
        label={t('status')}
        value={<TChip size="small" {...TradeStatusChipMapper[trade.status]} />}
      />
      <DetailRow
        label={t('strategy')}
        value={
          <Chip size="small" variant="outlined" label={t(`strategy-type.${trade.strategy}`)} />
        }
      />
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
      <DetailRow
        label={t('otc-order-type')}
        value={
          <Chip size="small" variant="outlined" label={t(`otc-order-types.${trade.order_type}`)} />
        }
      />
      {trade.order_type === 'LIMIT' ? (
        <>
          <DetailRow
            label={t('otc-limit-price')}
            value={
              <ShowCurrency
                value={trade.limit_price}
                currencyType={trade.quoteCurrency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />
          <DetailRow
            label={t('otc-expires-at')}
            value={toJalali(trade.expires_at, 'YYYY/MM/DD HH:mm') ?? '—'}
          />
          <DetailRow
            label={t('otc-triggered-at')}
            value={toJalali(trade.triggered_at, 'YYYY/MM/DD HH:mm') ?? '—'}
          />
        </>
      ) : null}
      {trade.canceled_at ? (
        <DetailRow
          label={t('otc-canceled-at')}
          value={toJalali(trade.canceled_at, 'YYYY/MM/DD HH:mm') ?? '—'}
        />
      ) : null}
      {trade.cancel_reason_type ? (
        <DetailRow
          label={t('otc-cancel-reason')}
          value={t(`otc-cancel-reason-types.${trade.cancel_reason_type}`)}
        />
      ) : null}
      <DetailRow
        label={t('input-amount')}
        value={
          <ShowCurrency
            value={trade.inputAmount}
            currencyType={inputCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('output-amount')}
        value={
          <ShowCurrency
            value={trade.outputAmount}
            currencyType={outputCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('applied-price')}
        value={
          <ShowCurrency
            value={trade.appliedPrice}
            currencyType={trade.quoteCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('market-price')}
        value={
          <ShowCurrency
            value={trade.marketPrice}
            currencyType={trade.quoteCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow label={t('spread-rate')} value={`${trade.spreadAsPercent}%`} />
      <DetailRow label={t('fee-rate')} value={`${trade.feeRateAsPercent}%`} />
      <DetailRow
        label={t('fee')}
        value={
          <ShowCurrency
            value={trade.feeAmount}
            currencyType={trade.quoteCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('otc-provider-fee')}
        value={
          <ShowCurrency
            value={trade.providerFeeAmount}
            currencyType={trade.quoteCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('total-value')}
        value={
          <ShowCurrency
            value={trade.totalValue}
            currencyType={trade.quoteCurrency}
            typographyProps={{ variant: 'caption' }}
          />
        }
      />
      <DetailRow
        label={t('value-in-toman')}
        value={<ShowCurrency value={trade.valueInIrr} typographyProps={{ variant: 'caption' }} />}
      />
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
