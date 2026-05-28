import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';

import { Box, Stack, Divider, Typography } from '@mui/material';

import { toJalali } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { otcMismatchTextColor } from 'src/domains/otc/utils';

import { DetailRow, fmtAmount } from './detail-shared';

interface SettlementSectionProps {
  trade: MappedOtcTradeDetail;
  /** Smaller heading/spacing for the compact child rendering. */
  compact?: boolean;
}

export const SettlementSection: FC<SettlementSectionProps> = ({ trade, compact = false }) => {
  const { t } = useTranslate('common');
  const { settlement, quoteCurrency, mismatchCurrency, mismatchSignedNumber } = trade;

  return (
    <Stack direction="column" rowGap={1}>
      <Typography variant={compact ? 'caption' : 'subtitle2'}>{t('otc-settlement')}</Typography>

      {!settlement ? (
        <Typography variant="caption" color="text.disabled">
          {t('otc-no-settlement')}
        </Typography>
      ) : (
        <Stack direction="column" divider={<Divider />} rowGap={1}>
          <DetailRow
            label={t('otc-mismatch')}
            value={
              <Typography
                variant="caption"
                dir="ltr"
                sx={{ color: otcMismatchTextColor(mismatchSignedNumber) }}
              >
                {fmtAmount(settlement.mismatchAmount, mismatchCurrency)}
              </Typography>
            }
          />
          <DetailRow
            label={t('otc-spread-income')}
            value={fmtAmount(settlement.spreadIncomeAmount, quoteCurrency)}
          />
          <DetailRow
            label={t('otc-fee-income')}
            value={fmtAmount(settlement.feeIncomeAmount, quoteCurrency)}
          />
          <DetailRow
            label={t('otc-provider-cost')}
            value={fmtAmount(settlement.providerCostAmount, quoteCurrency)}
          />

          <Stack direction="row" gap={2} justifyContent="space-between">
            <Stack flex={1}>
              <Typography variant="caption" color="text.secondary">
                {t('otc-gross-profit')}
              </Typography>
              <Typography variant="body2" dir="ltr">
                {fmtAmount(settlement.grossProfitAmount, quoteCurrency)}
              </Typography>
            </Stack>
            <Box sx={{ width: '1px', bgcolor: 'divider' }} />
            <Stack flex={1} alignItems="flex-end">
              <Typography variant="caption" color="text.secondary">
                {t('otc-net-profit')}
              </Typography>
              <Typography variant="subtitle2" dir="ltr" color="primary.main">
                {fmtAmount(settlement.netProfitAmount, quoteCurrency)}
              </Typography>
            </Stack>
          </Stack>

          <Typography variant="caption" color="text.disabled">
            {t('otc-settled-by')}: {settlement.settledBy ?? '—'}
            {settlement.settledAt ? ` · ${toJalali(settlement.settledAt, 'YYYY/MM/DD HH:mm')}` : ''}
          </Typography>
        </Stack>
      )}
    </Stack>
  );
};
