import type { FC } from 'react';
import type { CurrencyAmount, SettlementsKpi } from '../use-otc-settlements';

import { Grid, Paper, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { ShowCurrency } from 'src/components/show-currency';

// ----------------------------------------------------------------------

interface KpiCardProps {
  title: string;
  lines: CurrencyAmount[];
  color?: string;
}

const KpiCard: FC<KpiCardProps> = ({ title, lines, color }) => (
  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
    <Typography
      variant="caption"
      sx={{
        color: 'text.secondary',
      }}
    >
      {title}
    </Typography>
    {lines.length === 0 ? (
      <Typography variant="h6" dir="ltr" sx={{ color }}>
        0
      </Typography>
    ) : (
      <Stack
        sx={{
          rowGap: 0.25,
          mt: 0.5,
        }}
      >
        {lines.map((line) => (
          <ShowCurrency
            key={line.currency}
            value={line.amount}
            currencyType={line.currency}
            typographyProps={{
              variant: 'subtitle1',
              sx: { color },
            }}
          />
        ))}
      </Stack>
    )}
  </Paper>
);

// ----------------------------------------------------------------------

interface KpiProps {
  /** The page KPI, or `null` until settlements are loaded (then hidden). */
  kpi: SettlementsKpi | null;
}

export const Kpi: FC<KpiProps> = ({ kpi }) => {
  const { t } = useTranslate('common');

  if (!kpi) return null;

  return (
    <Grid
      container
      spacing={2}
      sx={{
        px: 2,
        pb: 1,
      }}
    >
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('otc-kpi-trades-on-page')}
          </Typography>
          <Stack
            direction="row"
            sx={{
              alignItems: 'baseline',
              gap: 1,
              mt: 0.5,
            }}
          >
            <Typography variant="h6" dir="ltr">
              {kpi.tradesOnPage}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
              }}
            >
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
