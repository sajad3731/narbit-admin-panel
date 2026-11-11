import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Link,
  Stack,
  Typography,
} from '@mui/material';

import { DetailRow } from '@/components/detail-row';
import { FlagIcon } from '@/components/flag-icon';
import { UsernameLink } from '@/components/username-link';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { rateToPercent } from '@/domains/gift-cards/utils/discount-rules';
import { hasTax, isSettledStatus } from '@/domains/gift-cards/utils/order-rules';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { fNumber } from '@/utils/number';

import { fDiscountValue, discountPath } from '../../discount-codes/utils';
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

/**
 * The discount the user's code took off, last before the total they paid. `fee_usdt` is
 * the fee before the discount and the tax is on that gross fee, so cards + fee + tax −
 * discount is the total as the API sends it.
 */
const DiscountRows: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  if (!order.discount_code) return null;

  const codeId = order.gift_card_discount_code_uuid;
  const code = (
    <Typography
      variant="caption"
      component="span"
      dir="ltr"
      translate="no"
      sx={{ fontFamily: 'monospace', letterSpacing: '0.04em' }}
    >
      {order.discount_code}
    </Typography>
  );

  return (
    <Stack spacing={0.5}>
      <DetailRow
        label={t('gift-card.discount.fields.discount')}
        value={`− ${fUsdt(order.discount_usdt)}`}
      />
      <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
        {codeId && can(PERM.cardServiceGetGiftCardDiscountCode) ? (
          <Link component={RouterLink} href={discountPath(codeId)} underline="hover">
            {code}
          </Link>
        ) : (
          code
        )}
        {order.discount_rate && order.discount_target_type && (
          <>
            {' · '}
            {fDiscountValue(t, {
              discount_rate: order.discount_rate,
              target_type: order.discount_target_type,
            })}
          </>
        )}
      </Typography>
    </Stack>
  );
};

/** One line of the price breakdown, with how it was arrived at underneath. */
const MoneyRow: FC<{ label: string; value: string; caption?: string | null }> = ({
  label,
  value,
  caption,
}) => (
  <Stack spacing={0.5}>
    <DetailRow label={label} value={value} />
    {caption && (
      <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
        {caption}
      </Typography>
    )}
  </Stack>
);

const fRate = (rate: string | null | undefined) =>
  Number(rate) > 0 ? fNumber(rateToPercent(rate!), { maximumFractionDigits: 4 }) : null;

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
  const taxed = hasTax(order);
  const feePercent = fRate(order.fee_rate);
  const taxPercent = fRate(order.tax_rate);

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

      {/* Every figure is the API's: the panel shows the breakdown, it never works one out. */}
      <Section title={t('gift-card.order.money')}>
        <MoneyRow
          label={t('gift-card.fields.subtotal')}
          value={fUsdt(order.subtotal_usdt)}
          caption={`${fNumber(order.quantity)} × ${fUsdt(order.unit_price_usdt)}`}
        />
        <MoneyRow
          label={t('gift-card.fields.fee')}
          value={fUsdt(order.fee_usdt)}
          caption={feePercent && t('gift-card.order.fee-rate', { percent: feePercent })}
        />
        {taxed && (
          <MoneyRow
            label={t('gift-card.fields.tax')}
            value={fUsdt(order.tax_usdt)}
            caption={taxPercent && t('gift-card.order.tax-rate', { percent: taxPercent })}
          />
        )}
        {order.discount_code && <DiscountRows order={order} />}
        <DetailRow
          label={t('gift-card.fields.total')}
          value={fUsdt(order.total_usdt)}
          typographyProps={{ variant: 'subtitle2' }}
        />
      </Section>

      {isSettledStatus(order.status_type) && (
        <Section title={t('gift-card.order.settlement')}>
          <DetailRow label={t('gift-card.fields.settled')} value={fUsdt(order.settled_usdt)} />
          {taxed && (
            <DetailRow
              label={t('gift-card.fields.settled-tax')}
              value={fUsdt(order.settled_tax_usdt)}
            />
          )}
          {Number(order.settled_discount_usdt) > 0 && (
            <DetailRow
              label={t('gift-card.fields.applied-discount')}
              value={fUsdt(order.settled_discount_usdt)}
            />
          )}
          <DetailRow
            label={t('gift-card.fields.refunded-to-user')}
            value={fUsdt(order.refunded_usdt)}
          />
        </Section>
      )}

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
