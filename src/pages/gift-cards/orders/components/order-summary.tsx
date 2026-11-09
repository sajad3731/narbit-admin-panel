import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import { Card, CardContent, CardHeader, Chip, Divider, Stack, Typography } from '@mui/material';

import { DetailRow } from '@/components/detail-row';
import { FlagIcon } from '@/components/flag-icon';
import { UsernameLink } from '@/components/username-link';

import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { displayPhone, fDateTime, fUsdt } from '../../utils';

// ----------------------------------------------------------------------

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <Card>
    <CardHeader title={title} slotProps={{ title: { variant: 'subtitle1' } }} />
    <CardContent>
      <Stack spacing={1.5} divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
        {children}
      </Stack>
    </CardContent>
  </Card>
);

/** Rows with no value yet (say a cost before completion) are left out, not shown as `-`. */
const has = (value: unknown) => value !== null && value !== undefined && value !== '';

/** What was bought, as one line the operator matches against the supplier's catalogue. */
const ItemCard: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <FlagIcon code={order.country_code} />
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap translate="no">
                {order.brand_name}
              </Typography>
              <Typography
                variant="body2"
                dir="ltr"
                className="ss02"
                sx={{ color: 'text.secondary', textAlign: 'start' }}
              >
                {order.country_code} · {fNumber(order.face_value)} {order.currency_code} ×{' '}
                {order.quantity}
              </Typography>
            </Stack>
          </Stack>
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
            className="ss02"
          >
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('gift-card.fields.total')}
            </Typography>
            <Typography variant="h5">{fUsdt(order.total_usdt)}</Typography>
          </Stack>
          <DetailRow
            label={t('gift-card.fields.delivered')}
            value={`${order.delivered_quantity} / ${order.quantity}`}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

/**
 * The order's facts, stacked for the side column so the operator's work sits first
 * in the main one.
 */
export const OrderSummary: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { user } = order;

  return (
    <Stack spacing={2}>
      <ItemCard order={order} />

      <Section title={t('gift-card.order.user')}>
        <DetailRow
          label={t('gift-card.fields.user')}
          value={
            <UsernameLink
              id={order.user_uuid}
              username={displayPhone(user)}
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
              <Chip size="small" variant="outlined" label={t(`kyc-level.${user.kyc_level_type}`)} />
            ) : (
              '-'
            )
          }
        />
      </Section>

      <Section title={t('gift-card.order.money')}>
        <DetailRow label={t('gift-card.fields.unit-price')} value={fUsdt(order.unit_price_usdt)} />
        <DetailRow label={t('gift-card.fields.fee')} value={fUsdt(order.fee_usdt)} />
        <DetailRow label={t('gift-card.fields.total')} value={fUsdt(order.total_usdt)} />
        {has(order.settled_usdt) && (
          <DetailRow label={t('gift-card.fields.settled')} value={fUsdt(order.settled_usdt)} />
        )}
        {has(order.refunded_usdt) && (
          <DetailRow label={t('gift-card.fields.refunded')} value={fUsdt(order.refunded_usdt)} />
        )}
      </Section>

      {(has(order.cost_usdt) ||
        has(order.provider_name) ||
        has(order.provider_reference) ||
        has(order.admin_note)) && (
        <Section title={t('gift-card.order.purchase')}>
          {has(order.cost_usdt) && (
            <DetailRow label={t('gift-card.fields.cost')} value={fUsdt(order.cost_usdt)} />
          )}
          {has(order.provider_name) && (
            <DetailRow label={t('gift-card.fields.provider')} value={order.provider_name!} />
          )}
          {has(order.provider_reference) && (
            <DetailRow
              label={t('gift-card.fields.provider-reference')}
              value={order.provider_reference!}
            />
          )}
          {has(order.admin_note) && (
            <Stack spacing={0.5}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('gift-card.fields.admin-note')}
              </Typography>
              <Typography variant="body2" dir="auto" sx={{ wordBreak: 'break-word' }}>
                {order.admin_note}
              </Typography>
            </Stack>
          )}
        </Section>
      )}

      <Section title={t('gift-card.order.timing')}>
        <DetailRow label={t('gift-card.fields.created-at')} value={fDateTime(order.created_at)} />
        {has(order.claimed_at) && (
          <DetailRow label={t('gift-card.fields.claimed-at')} value={fDateTime(order.claimed_at)} />
        )}
        {has(order.completed_at) && (
          <DetailRow
            label={t('gift-card.fields.completed-at')}
            value={fDateTime(order.completed_at)}
          />
        )}
        <DetailRow
          label={t('gift-card.fields.assigned-admin')}
          value={order.assigned_admin ?? '-'}
        />
      </Section>
    </Stack>
  );
};
