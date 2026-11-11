import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';

import { DetailRow } from '@/components/detail-row';
import { FlagIcon } from '@/components/flag-icon';

import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { fDateTime } from '../../../utils';
import { countryName, fDiscountValue, fRial, fWindowDate } from '../../utils';

// ----------------------------------------------------------------------

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <Card sx={{ height: 1 }}>
    <CardHeader title={title} slotProps={{ title: { variant: 'subtitle1' } }} />
    <CardContent>
      <Stack spacing={1.5} divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
        {children}
      </Stack>
    </CardContent>
  </Card>
);

const Empty: FC<{ children: ReactNode }> = ({ children }) => (
  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
    {children}
  </Typography>
);

/** Every field of the code, read-only, grouped the way the form asks for them. */
export const OverviewTab: FC<{ code: GiftCardDiscountCodeOutputDTOV1 }> = ({ code }) => {
  const { t, currentLang } = useTranslate('common');
  const unlimited = t('gift-card.discount.unlimited');

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.form.value')}>
          <DetailRow
            label={t('gift-card.discount.fields.value')}
            value={fDiscountValue(t, code)}
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.max-discount')}
            value={
              code.max_discount_irr
                ? fRial(t, code.max_discount_irr)
                : t('gift-card.discount.no-cap')
            }
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.min-order')}
            value={code.min_order_irr ? fRial(t, code.min_order_irr) : t('gift-card.discount.none')}
            typographyProps={{ dir: 'rtl' }}
          />
        </Section>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.form.availability')}>
          <DetailRow
            label={t('gift-card.discount.fields.started-at')}
            value={
              code.started_at
                ? fWindowDate(code.started_at)
                : t('gift-card.discount.summary.immediately')
            }
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.expires-at')}
            value={
              code.expires_at ? fWindowDate(code.expires_at) : t('gift-card.discount.no-expiry')
            }
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.audience')}
            value={t(`gift-card.discount.audience.${code.audience_type}`)}
            typographyProps={{ dir: 'rtl' }}
          />
        </Section>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.form.limits')}>
          <DetailRow
            label={t('gift-card.discount.fields.first-order')}
            value={t(code.is_first_order_only ? 'yes' : 'no')}
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.uses-per-user')}
            value={code.max_uses_per_user === null ? unlimited : fNumber(code.max_uses_per_user)}
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.max-users')}
            value={code.max_users === null ? unlimited : fNumber(code.max_users)}
            typographyProps={{ dir: 'rtl' }}
          />
        </Section>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.form.conditions')}>
          {code.user_conditions.length ? (
            code.user_conditions.map((condition) => (
              <Stack key={condition.action_type} spacing={0.25} className="ss02">
                <Typography variant="body2">
                  {t(`gift-card.discount.action.${condition.action_type}`)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {condition.from_at || condition.to_at
                    ? t('gift-card.discount.condition-window', {
                        from: condition.from_at ? fWindowDate(condition.from_at) : '…',
                        to: condition.to_at ? fWindowDate(condition.to_at) : '…',
                      })
                    : t('gift-card.discount.condition-ever')}
                </Typography>
              </Stack>
            ))
          ) : (
            <Empty>{t('gift-card.discount.form.conditions-empty')}</Empty>
          )}
        </Section>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.fields.countries')}>
          {code.country_codes.length ? (
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {code.country_codes.map((country) => (
                <Chip
                  key={country}
                  size="small"
                  variant="soft"
                  icon={
                    <FlagIcon code={country} sx={{ width: 18, height: 14, borderRadius: 0.25 }} />
                  }
                  label={countryName(country, currentLang.value)}
                />
              ))}
            </Stack>
          ) : (
            <Empty>{t('gift-card.discount.all-countries')}</Empty>
          )}
        </Section>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Section title={t('gift-card.discount.fields.brands')}>
          {code.brands.length ? (
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {code.brands.map((brand) => (
                <Chip
                  key={brand.gift_card_brand_uuid}
                  size="small"
                  variant="soft"
                  color={brand.is_archived ? 'error' : 'default'}
                  label={
                    brand.is_archived
                      ? t('gift-card.discount.archived-brand', { name: brand.name_fa })
                      : brand.name_fa
                  }
                />
              ))}
            </Stack>
          ) : (
            <Empty>{t('gift-card.discount.all-brands')}</Empty>
          )}
        </Section>
      </Grid>

      <Grid size={12}>
        <Section title={t('gift-card.discount.record')}>
          {code.description && (
            <Stack spacing={0.5}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('gift-card.discount.fields.description')}
              </Typography>
              <Typography variant="body2" dir="auto" sx={{ wordBreak: 'break-word' }}>
                {code.description}
              </Typography>
            </Stack>
          )}
          <DetailRow
            label={t('gift-card.discount.fields.created-by')}
            value={`${code.created_by_admin ?? '-'} · ${fDateTime(code.created_at)}`}
            typographyProps={{ dir: 'rtl' }}
          />
          <DetailRow
            label={t('gift-card.discount.fields.updated-by')}
            value={`${code.updated_by_admin ?? '-'} · ${fDateTime(code.updated_at)}`}
            typographyProps={{ dir: 'rtl' }}
          />
        </Section>
      </Grid>
    </Grid>
  );
};
