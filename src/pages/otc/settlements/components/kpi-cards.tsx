import type { FC } from 'react';

import { Grid, Paper, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { fmtAmount } from 'src/pages/user/components/trades/components/detail/detail-shared';

export interface CurrencyAmount {
  currency: string;
  amount: number;
}

export interface SettlementsKpi {
  tradesOnPage: number;
  mismatchCount: number;
  positiveMismatch: CurrencyAmount[];
  negativeMismatch: CurrencyAmount[];
  netProfit: CurrencyAmount[];
}

interface KpiCardProps {
  title: string;
  lines: CurrencyAmount[];
  color?: string;
}

const KpiCard: FC<KpiCardProps> = ({ title, lines, color }) => (
  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
    <Typography variant="caption" color="text.secondary">
      {title}
    </Typography>
    {lines.length === 0 ? (
      <Typography variant="h6" dir="ltr" sx={{ color }}>
        0
      </Typography>
    ) : (
      <Stack rowGap={0.25} mt={0.5}>
        {lines.map((line) => (
          <Typography key={line.currency} variant="subtitle1" dir="ltr" sx={{ color }}>
            {fmtAmount(line.amount, line.currency)}
          </Typography>
        ))}
      </Stack>
    )}
  </Paper>
);

interface KpiCardsProps {
  kpi: SettlementsKpi;
}

export const KpiCards: FC<KpiCardsProps> = ({ kpi }) => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} px={2} pb={1}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
          <Typography variant="caption" color="text.secondary">
            {t('otc-kpi-trades-on-page')}
          </Typography>
          <Stack direction="row" alignItems="baseline" gap={1} mt={0.5}>
            <Typography variant="h6" dir="ltr">
              {kpi.tradesOnPage}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('otc-kpi-with-mismatch', { count: kpi.mismatchCount })}
            </Typography>
          </Stack>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <KpiCard
          title={t('otc-kpi-positive-mismatch')}
          lines={kpi.positiveMismatch}
          color="success.main"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <KpiCard
          title={t('otc-kpi-negative-mismatch')}
          lines={kpi.negativeMismatch}
          color="error.main"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <KpiCard title={t('otc-kpi-net-profit')} lines={kpi.netProfit} />
      </Grid>
    </Grid>
  );
};

// ----------------------------------------------------------------------

export const sumByCurrency = (entries: CurrencyAmount[]): CurrencyAmount[] => {
  const map = new Map<string, number>();
  entries.forEach(({ currency, amount }) => map.set(currency, (map.get(currency) ?? 0) + amount));
  return Array.from(map.entries()).map(([currency, amount]) => ({ currency, amount }));
};
