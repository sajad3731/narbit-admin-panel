import type { TableHeadCellProps } from '@/components/table';
import type { QueueAgeBucketDTO } from '@/domains/gift-cards/api/types';
import type { FC } from 'react';

import dayjs from 'dayjs';
import { useForm, useWatch } from 'react-hook-form';

import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';

import { SERVICE_REQUEST_STATUSES } from '@/domains/gift-cards/constants';
import {
  useMarginReport,
  useOrdersPerDay,
  useQueueAge,
} from '@/domains/gift-cards/hooks/useReports';
import { useTranslate } from '@/locales';
import { toApiDateTime, toJalali } from '@/utils/date';

import { fUsdt } from '../utils';

// ----------------------------------------------------------------------

const DEFAULT_RANGE_DAYS = 29;

interface RangeValues {
  from: unknown;
  to: unknown;
}

const Stat: FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <Card sx={{ height: 1 }}>
    <CardContent>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="h4" className="ss02">
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const QueueAgeSection: FC = () => {
  const { t } = useTranslate('common');
  const { data, isPending } = useQueueAge();

  const bucketLabel = ({ from_minutes, to_minutes }: QueueAgeBucketDTO) =>
    to_minutes === null
      ? t('gift-card.reports.bucket-over', { from: from_minutes })
      : t('gift-card.reports.bucket', { from: from_minutes, to: to_minutes });

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.age') },
    { label: t('gift-card.status.PENDING'), align: 'center' },
    { label: t('gift-card.status.IN_PROGRESS'), align: 'center' },
  ];

  return (
    <Stack spacing={2}>
      <Typography variant="h6">{t('gift-card.reports.queue-age')}</Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={2} sx={{ height: 1 }}>
            <Stat label={t('gift-card.reports.open-count')} value={data?.open_count ?? '-'} />
            <Stat
              label={t('gift-card.reports.oldest')}
              value={
                (data?.oldest_created_at && toJalali(data.oldest_created_at, 'MM/DD HH:mm')) || '-'
              }
            />
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined">
            <Table size="small">
              <TableHeadCustom headCells={TABLE_HEAD} />
              <TableBody>
                {isPending ? (
                  <TableSkeleton rowCount={4} cellCount={TABLE_HEAD.length} />
                ) : (
                  data?.buckets.map((bucket) => (
                    <TableRow key={bucket.from_minutes} className="ss02">
                      <TableCell>{bucketLabel(bucket)}</TableCell>
                      <TableCell align="center">{bucket.pending_count}</TableCell>
                      <TableCell align="center">{bucket.in_progress_count}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
};

// ----------------------------------------------------------------------

/** Plain tables: the panel has no chart library, and ops read these figures exactly. */
const ReportsPage: FC = () => {
  const { t } = useTranslate('common');

  const methods = useForm<RangeValues>({ defaultValues: { from: null, to: null } });
  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] });

  const range = {
    from: toApiDateTime((from ?? dayjs().subtract(DEFAULT_RANGE_DAYS, 'day')) as never, 'start'),
    to: toApiDateTime((to ?? dayjs()) as never, 'end'),
  };

  const perDay = useOrdersPerDay(range);
  const margin = useMarginReport(range);

  const dayRows = perDay.data?.items ?? [];
  const marginRows = margin.data?.items ?? [];

  const DAY_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.date') },
    ...SERVICE_REQUEST_STATUSES.map((status) => ({
      label: t(`gift-card.status.${status}`),
      align: 'center' as const,
    })),
    { label: t('gift-card.fields.total-orders'), align: 'center' },
  ];

  const MARGIN_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.platform') },
    { label: t('gift-card.fields.country-code') },
    { label: t('gift-card.fields.orders'), align: 'center' },
    { label: t('gift-card.fields.revenue') },
    { label: t('gift-card.fields.cost') },
    { label: t('gift-card.fields.margin') },
    { label: t('gift-card.fields.without-cost'), align: 'center' },
  ];

  return (
    <Stack spacing={4} sx={{ my: 3 }}>
      <Typography variant="h4">{t('gift-card.reports.title')}</Typography>

      <QueueAgeSection />

      <Card>
        <Form methods={methods}>
          <CardContent className="ss02" sx={{ maxWidth: 560 }}>
            <Field.DateRangePicker
              startName="from"
              endName="to"
              startLabel={t('from-date')}
              endLabel={t('to-date')}
              clearable
            />
          </CardContent>
        </Form>
      </Card>

      <Card>
        <CardHeader
          title={t('gift-card.reports.orders-per-day')}
          slotProps={{ title: { variant: 'h6' } }}
        />
        <Scrollbar>
          <Table sx={{ minWidth: 860 }}>
            <TableHeadCustom headCells={DAY_HEAD} />
            <TableBody>
              {perDay.isPending ? (
                <TableSkeleton rowCount={5} cellCount={DAY_HEAD.length} />
              ) : (
                <>
                  {dayRows.map((row) => (
                    <TableRow key={row.date} className="ss02">
                      <TableCell>{toJalali(row.date, 'YYYY/MM/DD')}</TableCell>
                      {SERVICE_REQUEST_STATUSES.map((status) => (
                        <TableCell key={status} align="center">
                          {row.counts[status] ?? 0}
                        </TableCell>
                      ))}
                      <TableCell align="center">
                        {Object.values(row.counts).reduce((sum, n) => sum + (n ?? 0), 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableNoData notFound={!dayRows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      </Card>

      <Card>
        <CardHeader
          title={t('gift-card.reports.margin')}
          subheader={t('gift-card.reports.margin-help')}
          slotProps={{ title: { variant: 'h6' } }}
        />
        <Scrollbar>
          <Table sx={{ minWidth: 860 }}>
            <TableHeadCustom headCells={MARGIN_HEAD} />
            <TableBody>
              {margin.isPending ? (
                <TableSkeleton rowCount={5} cellCount={MARGIN_HEAD.length} />
              ) : (
                <>
                  {marginRows.map((row) => (
                    <TableRow key={`${row.brand_name}-${row.country_code}`} className="ss02">
                      <TableCell>{row.brand_name}</TableCell>
                      <TableCell dir="ltr" sx={{ textAlign: 'start' }}>
                        {row.country_code}
                      </TableCell>
                      <TableCell align="center">{row.order_count}</TableCell>
                      <TableCell>{fUsdt(row.revenue_usdt)}</TableCell>
                      <TableCell>{fUsdt(row.cost_usdt)}</TableCell>
                      <TableCell>{fUsdt(row.margin_usdt)}</TableCell>
                      <TableCell align="center">{row.orders_without_cost}</TableCell>
                    </TableRow>
                  ))}
                  <TableNoData notFound={!marginRows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      </Card>
    </Stack>
  );
};

export default ReportsPage;
