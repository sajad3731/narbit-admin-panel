import type { Dayjs } from 'dayjs';
import type { FC } from 'react';

import dayjs from 'dayjs';
import { CircleAlert } from 'lucide-react';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Divider, Grid, Stack, Typography } from '@mui/material';

import { Field, Form } from '@/components/hook-form';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { useMarginReport, useOrdersPerDay } from '@/domains/gift-cards/hooks/useReports';
import { useTranslate } from '@/locales';
import { toApiDateTime } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { getTableLoadState } from '../components/table-fetching';
import { fUsdt } from '../utils';
import { LiveQueue } from './components/live-queue';
import { MarginByRegion } from './components/margin-by-region';
import { OrdersPerDay } from './components/orders-per-day';
import { StatTile } from './components/stat-tile';
import { fillDays, isNegative, pivotByDay, sumMargins, sumSeries } from './utils';
import { GuideButton } from '../components/guide/guide-button';

// ----------------------------------------------------------------------

const DEFAULT_RANGE_DAYS = 29;

interface RangeValues {
  from: unknown;
  to: unknown;
}

/**
 * Two halves: the queue as it is now, then one period that scopes every figure below
 * its filter row. Each chart has a table view with the exact numbers.
 */
const ReportsPage: FC = () => {
  const { t } = useTranslate('common');
  // Each report is its own endpoint role: the page opens on the orders-per-day one.
  const { can } = useRoles();
  const canQueueAge = can(PERM.cardServiceReportGiftCardQueueAge);
  const canMargins = can(PERM.cardServiceReportGiftCardMargins);

  const methods = useForm<RangeValues>({ defaultValues: { from: null, to: null } });
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] });

  const start = (from as Dayjs | null) ?? dayjs().subtract(DEFAULT_RANGE_DAYS, 'day');
  const end = (to as Dayjs | null) ?? dayjs();
  const rangeFrom = toApiDateTime(start as never, 'start');
  const rangeTo = toApiDateTime(end as never, 'end');

  const perDay = useOrdersPerDay({ created_at_from: rangeFrom, created_at_to: rangeTo });
  const margin = useMarginReport(
    { completed_at_from: rangeFrom, completed_at_to: rangeTo },
    canMargins
  );

  const dayRows = useMemo(() => pivotByDay(perDay.data?.items ?? []), [perDay.data]);
  const startKey = dayjs(start).format('YYYY-MM-DD');
  const endKey = dayjs(end).format('YYYY-MM-DD');
  const chartDays = useMemo(
    () => fillDays(dayRows, dayjs(startKey), dayjs(endKey)),
    [dayRows, startKey, endKey]
  );
  const marginRows = useMemo(() => margin.data?.items ?? [], [margin.data]);

  const perDayLoad = getTableLoadState(perDay);
  const marginLoad = getTableLoadState(margin);

  const series = useMemo(() => sumSeries(dayRows), [dayRows]);
  const totals = useMemo(() => sumMargins(marginRows), [marginRows]);

  const periodOrders = dayRows.reduce((sum, row) => sum + row.total, 0);
  const closed = series.COMPLETED + series.PARTIALLY_COMPLETED + series.REJECTED + series.CANCELED;
  const completionRate = closed ? series.COMPLETED / closed : null;

  return (
    <Stack spacing={5} sx={{ my: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
      >
        <Typography variant="h4" component="h1">
          {t('gift-card.reports.title')}
        </Typography>
        <GuideButton guide="reports" />
      </Stack>

      {canQueueAge && (
        <>
          <LiveQueue />
          <Divider />
        </>
      )}

      <Stack component="section" spacing={3} aria-labelledby="gc-report-period">
        {/* One filter row above everything it scopes. */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' } }}
        >
          <Stack spacing={0.5}>
            <Typography id="gc-report-period" variant="h6" component="h2">
              {t('gift-card.reports.range')}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('gift-card.reports.range-help')}
            </Typography>
          </Stack>
          <Form methods={methods}>
            <Stack className="ss02" sx={{ width: { xs: 1, md: 480 } }}>
              <Field.DateRangePicker
                startName="from"
                endName="to"
                startLabel={t('from-date')}
                endLabel={t('to-date')}
                clearable
              />
            </Stack>
          </Form>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatTile
              loading={perDayLoad.showSkeleton}
              label={t('gift-card.reports.period-orders')}
              value={fNumber(periodOrders)}
              caption={`${t('gift-card.reports.open')}: ${fNumber(series.OPEN)}`}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatTile
              loading={perDayLoad.showSkeleton}
              label={t('gift-card.reports.completion-rate')}
              value={completionRate === null ? '-' : fNumber(completionRate, { style: 'percent' })}
              caption={t('gift-card.reports.completion-rate-help', {
                count: fNumber(series.COMPLETED),
                total: fNumber(closed),
              })}
            />
          </Grid>
          {canMargins && (
            <>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatTile
                  loading={marginLoad.showSkeleton}
                  label={t('gift-card.reports.period-settled')}
                  value={fUsdt(totals.settled_usdt)}
                  caption={[
                    `${t('gift-card.fields.refunded')}: ${fUsdt(totals.refunded_usdt)}`,
                    // Settled is everything charged to users, the collected tax included.
                    ...(Number(totals.tax_usdt) > 0
                      ? [`${t('gift-card.reports.tax-short')}: ${fUsdt(totals.tax_usdt)}`]
                      : []),
                  ].join(' · ')}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <StatTile
                  loading={marginLoad.showSkeleton}
                  label={t('gift-card.reports.period-margin')}
                  value={fUsdt(totals.margin_usdt)}
                  tone={
                    isNegative(totals.margin_usdt)
                      ? 'error'
                      : totals.orders_without_cost
                        ? 'warning'
                        : 'default'
                  }
                  icon={<CircleAlert size={16} aria-hidden />}
                  caption={
                    totals.orders_without_cost
                      ? t('gift-card.reports.margin-missing-cost', {
                          count: fNumber(totals.orders_without_cost),
                        })
                      : `${t('gift-card.fields.cost')}: ${fUsdt(totals.cost_usdt)} · ${t('gift-card.reports.tax-excluded')}`
                  }
                />
              </Grid>
            </>
          )}
        </Grid>

        <OrdersPerDay
          rows={dayRows}
          chartDays={chartDays}
          loading={perDayLoad.showSkeleton}
          fetching={perDayLoad.showBar}
          stale={perDayLoad.stale}
        />
        {canMargins && (
          <MarginByRegion
            rows={marginRows}
            loading={marginLoad.showSkeleton}
            fetching={marginLoad.showBar}
            stale={marginLoad.stale}
          />
        )}
      </Stack>
    </Stack>
  );
};

export default ReportsPage;
