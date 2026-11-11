import type { FC, ReactNode } from 'react';
import type { DiscountFormValues } from '../schema';

import { useWatch } from 'react-hook-form';

import { Card, CardContent, CardHeader, Divider, Stack, Typography } from '@mui/material';

import { DetailRow } from '@/components/detail-row';

import { normalizeDiscountCode, percentToRate } from '@/domains/gift-cards/utils/discount-rules';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { fDiscountValue, fRial } from '../utils';

// ----------------------------------------------------------------------

const fPicked = (value: Date | null) =>
  value instanceof Date && !Number.isNaN(value.getTime())
    ? toJalali(value, 'YYYY/MM/DD - HH:mm')
    : null;

/**
 * The code as it will behave, rebuilt from the form on every change: a long form of
 * optional fields is easy to leave half-meant, and this reads it back in one place.
 */
export const FormSummary: FC<{ actions: ReactNode }> = ({ actions }) => {
  const { t } = useTranslate('common');
  const values = useWatch<DiscountFormValues>() as DiscountFormValues;

  const percent = Number(values.discount_percent);
  const hasValue = percent > 0 && percent <= 100;
  const start = fPicked(values.started_at);
  const end = fPicked(values.expires_at);
  const all = t('gift-card.discount.summary.all');

  const limits = [
    values.is_first_order_only && t('gift-card.discount.summary.first-order'),
    values.max_uses_per_user &&
      t('gift-card.discount.summary.per-user', { count: fNumber(values.max_uses_per_user) }),
    values.max_users && t('gift-card.discount.summary.users', { count: fNumber(values.max_users) }),
    Number(values.min_order_irr) > 0 &&
      t('gift-card.discount.summary.min-order', { amount: fRial(t, values.min_order_irr) }),
  ].filter(Boolean) as string[];

  return (
    <Card sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
      <CardHeader
        title={t('gift-card.discount.summary.title')}
        slotProps={{ title: { variant: 'subtitle1' } }}
      />
      <CardContent>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Typography
              variant="h5"
              dir="ltr"
              translate="no"
              noWrap
              sx={{ fontFamily: 'monospace', letterSpacing: '0.04em', textAlign: 'start' }}
            >
              {normalizeDiscountCode(values.code) || '------'}
            </Typography>
            <Typography variant="body2" className="ss02" sx={{ color: 'text.secondary' }}>
              {hasValue
                ? fDiscountValue(t, {
                    discount_rate: percentToRate(values.discount_percent),
                    target_type: values.target_type,
                  })
                : t('gift-card.discount.summary.no-value')}
              {hasValue && Number(values.max_discount_irr) > 0 && (
                <> · {t('gift-card.discount.cap', { amount: fRial(t, values.max_discount_irr) })}</>
              )}
            </Typography>
          </Stack>

          <Stack spacing={1.5} divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
            <DetailRow
              label={t('gift-card.fields.status')}
              value={t(`gift-card.catalogue-status.${values.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
            />
            <DetailRow
              label={t('gift-card.discount.fields.started-at')}
              value={start ?? t('gift-card.discount.summary.immediately')}
            />
            <DetailRow
              label={t('gift-card.discount.fields.expires-at')}
              value={end ?? t('gift-card.discount.no-expiry')}
            />
            <DetailRow
              label={t('gift-card.discount.form.limits')}
              value={
                <Typography variant="caption" sx={{ textAlign: 'end', wordBreak: 'normal' }}>
                  {limits.length ? limits.join('، ') : t('gift-card.discount.summary.no-limit')}
                </Typography>
              }
            />
            <DetailRow
              label={t('gift-card.discount.form.conditions')}
              value={
                values.user_conditions.length
                  ? t('gift-card.discount.summary.conditions', {
                      count: fNumber(values.user_conditions.length),
                    })
                  : t('gift-card.discount.summary.none')
              }
            />
            <DetailRow
              label={t('gift-card.discount.fields.countries')}
              value={
                values.country_codes.length
                  ? t('gift-card.discount.summary.countries', {
                      count: fNumber(values.country_codes.length),
                    })
                  : all
              }
            />
            <DetailRow
              label={t('gift-card.discount.fields.brands')}
              value={
                values.gift_card_brand_uuids.length
                  ? t('gift-card.discount.summary.brands', {
                      count: fNumber(values.gift_card_brand_uuids.length),
                    })
                  : all
              }
            />
            <DetailRow
              label={t('gift-card.discount.fields.audience')}
              value={t(`gift-card.discount.audience.${values.audience_type}`)}
            />
          </Stack>

          {actions}
        </Stack>
      </CardContent>
    </Card>
  );
};
