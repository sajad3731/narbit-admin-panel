import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';

import { Box, Stack, Divider, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';
import { signedAmountSxColor } from 'src/utils/amount-color';

import { useTranslate } from 'src/locales';

import { ShowCurrency } from 'src/components/show-currency';
import { DetailRow } from 'src/components/detail-row';

interface SettlementSectionProps {
  trade: MappedOtcTradeDetail;
  /** Smaller heading/spacing for the compact child rendering. */
  compact?: boolean;
}

export const SettlementSection: FC<SettlementSectionProps> = ({ trade, compact = false }) => {
  const { t } = useTranslate('common');
  const { settlement, quoteCurrency, mismatchCurrency, mismatchSignedNumber } = trade;

  return (
    <Stack
      direction="column"
      sx={{
        rowGap: 1,
      }}
    >
      <Typography variant={compact ? 'caption' : 'subtitle2'}>{t('otc-settlement')}</Typography>
      {!settlement ? (
        <Typography
          variant="caption"
          sx={{
            color: 'text.disabled',
          }}
        >
          {t('otc-no-settlement')}
        </Typography>
      ) : (
        <Stack
          direction="column"
          divider={<Divider />}
          sx={{
            rowGap: 1,
          }}
        >
          <DetailRow
            label={t('otc-mismatch')}
            value={
              <ShowCurrency
                value={settlement.mismatchAmount}
                currencyType={mismatchCurrency}
                typographyProps={{
                  variant: 'caption',
                  sx: { color: signedAmountSxColor(mismatchSignedNumber) },
                }}
              />
            }
          />
          <DetailRow
            label={t('otc-spread-income')}
            value={
              <ShowCurrency
                value={settlement.spreadIncomeAmount}
                currencyType={quoteCurrency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />
          <DetailRow
            label={t('otc-fee-income')}
            value={
              <ShowCurrency
                value={settlement.feeIncomeAmount}
                currencyType={quoteCurrency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />
          <DetailRow
            label={t('otc-provider-cost')}
            value={
              <ShowCurrency
                value={settlement.providerCostAmount}
                currencyType={quoteCurrency}
                typographyProps={{ variant: 'caption' }}
              />
            }
          />

          <Stack
            direction="row"
            sx={{
              gap: 2,
              justifyContent: 'space-between',
            }}
          >
            <Stack
              sx={{
                flex: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('otc-gross-profit')}
              </Typography>
              <ShowCurrency
                value={settlement.grossProfitAmount}
                currencyType={quoteCurrency}
                stackProps={{ sx: { justifyContent: 'flex-start' } }}
              />
            </Stack>
            <Box sx={{ width: '1px', bgcolor: 'divider' }} />
            <Stack
              sx={{
                flex: 1,
                alignItems: 'flex-end',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('otc-net-profit')}
              </Typography>
              <ShowCurrency
                value={settlement.netProfitAmount}
                currencyType={quoteCurrency}
                typographyProps={{ variant: 'subtitle2', color: 'primary.main' }}
                stackProps={{ sx: { justifyContent: 'flex-end' } }}
              />
            </Stack>
          </Stack>

          <Typography
            variant="caption"
            sx={{
              color: 'text.disabled',
            }}
          >
            {t('otc-settled-by')}: {settlement.settledBy ?? '—'}
            {settlement.settledAt ? ` · ${toJalali(settlement.settledAt, 'YYYY/MM/DD HH:mm')}` : ''}
          </Typography>
        </Stack>
      )}
    </Stack>
  );
};
