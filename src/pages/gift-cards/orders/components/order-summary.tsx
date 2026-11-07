import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import { Alert, Card, CardContent, CardHeader, Chip, Divider, Grid, Stack } from '@mui/material';

import { DetailRow } from '@/components/detail-row';
import { UsernameLink } from '@/components/username-link';

import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { fUsdt } from '../../utils';

// ----------------------------------------------------------------------

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <Grid size={{ xs: 12, md: 4 }}>
    <Card sx={{ height: 1 }}>
      <CardHeader title={title} slotProps={{ title: { variant: 'subtitle1' } }} />
      <CardContent>
        <Stack spacing={1.5} divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
          {children}
        </Stack>
      </CardContent>
    </Card>
  </Grid>
);

const dateTime = (value: string | null) => (value ? toJalali(value, 'YYYY/MM/DD HH:mm') : '-');

export const OrderSummary: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { user } = order;

  return (
    <Stack spacing={2}>
      {order.reject_reason && (
        <Alert severity="error">
          {t('gift-card.order.user-saw-reason', { reason: order.reject_reason })}
        </Alert>
      )}
      <Grid container spacing={2}>
        <Section title={t('gift-card.order.summary')}>
          <DetailRow label={t('gift-card.fields.platform')} value={order.brand_name} />
          <DetailRow label={t('gift-card.fields.country-code')} value={order.country_code} />
          <DetailRow
            label={t('gift-card.fields.face-value')}
            value={`${fNumber(order.face_value)} ${order.currency_code}`}
          />
          <DetailRow label={t('gift-card.fields.quantity')} value={order.quantity} />
          <DetailRow
            label={t('gift-card.fields.delivered')}
            value={`${order.delivered_quantity} / ${order.quantity}`}
          />
          <DetailRow label={t('gift-card.fields.created-at')} value={dateTime(order.created_at)} />
          <DetailRow label={t('gift-card.fields.claimed-at')} value={dateTime(order.claimed_at)} />
          <DetailRow
            label={t('gift-card.fields.completed-at')}
            value={dateTime(order.completed_at)}
          />
          <DetailRow
            label={t('gift-card.fields.assigned-admin')}
            value={order.assigned_admin ?? '-'}
          />
        </Section>

        <Section title={t('gift-card.order.user')}>
          <DetailRow
            label={t('gift-card.fields.user')}
            value={
              <UsernameLink
                id={order.user_uuid}
                firstName={user?.first_name ?? undefined}
                lastName={user?.last_name ?? undefined}
              />
            }
          />
          <DetailRow label={t('gift-card.fields.phone')} value={user?.phone_number ?? '-'} />
          <DetailRow
            label={t('gift-card.fields.kyc-level')}
            value={
              user ? (
                <Chip
                  size="small"
                  variant="outlined"
                  label={t(`kyc-level.${user.kyc_level_type}`)}
                />
              ) : (
                '-'
              )
            }
          />
        </Section>

        <Section title={t('gift-card.order.money')}>
          <DetailRow
            label={t('gift-card.fields.unit-price')}
            value={fUsdt(order.unit_price_usdt)}
          />
          <DetailRow label={t('gift-card.fields.fee')} value={fUsdt(order.fee_usdt)} />
          <DetailRow label={t('gift-card.fields.total')} value={fUsdt(order.total_usdt)} />
          <DetailRow label={t('gift-card.fields.settled')} value={fUsdt(order.settled_usdt)} />
          <DetailRow label={t('gift-card.fields.refunded')} value={fUsdt(order.refunded_usdt)} />
          <DetailRow label={t('gift-card.fields.cost')} value={fUsdt(order.cost_usdt)} />
          <DetailRow label={t('gift-card.fields.provider')} value={order.provider_name ?? '-'} />
          <DetailRow
            label={t('gift-card.fields.provider-reference')}
            value={order.provider_reference ?? '-'}
          />
          <DetailRow
            label={t('gift-card.fields.admin-note')}
            value={order.admin_note ?? '-'}
            typographyProps={{ dir: 'auto' }}
          />
        </Section>
      </Grid>
    </Stack>
  );
};
