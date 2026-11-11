import type { FC } from 'react';
import type { DiscountFiltersValues } from '../schema';

import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useId, useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { Badge, Button, Collapse, Divider, Grid, MenuItem, Typography } from '@mui/material';

import { Field } from '@/components/hook-form';

import {
  CATALOGUE_STATUSES,
  DISCOUNT_AUDIENCES,
  DISCOUNT_TARGETS,
} from '@/domains/gift-cards/constants';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';
import { useTranslate } from '@/locales';

import { discountFiltersDefaults } from '../schema';
import { BrandPicker, CountryPicker } from './scope-pickers';

// ----------------------------------------------------------------------

/** The filters behind "more": everything the search takes beyond the four everyday ones. */
const BASIC_FIELDS = ['code', 'status_types', 'target_types', 'audience_types'];
const ADVANCED_DEFAULTS = Object.fromEntries(
  Object.entries(discountFiltersDefaults).filter(([key]) => !BASIC_FIELDS.includes(key))
) as DiscountFiltersValues;

interface RangeProps {
  from: string;
  to: string;
  label: string;
}

/** A from/to pair of plain numbers under one caption. */
const NumberRange: FC<RangeProps> = ({ from, to, label }) => {
  const { t } = useTranslate('common');

  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }} container spacing={1}>
      <Grid size={12}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
      </Grid>
      <Grid size={6}>
        <Field.Text name={from} type="number" size="small" label={t('gift-card.discount.from')} />
      </Grid>
      <Grid size={6}>
        <Field.Text name={to} type="number" size="small" label={t('gift-card.discount.to')} />
      </Grid>
    </Grid>
  );
};

const DateRange: FC<RangeProps> = ({ from, to, label }) => {
  const { t } = useTranslate('common');

  return (
    <Grid size={{ xs: 12, md: 4 }} container spacing={1} className="ss02">
      <Grid size={12}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
      </Grid>
      <Grid size={12}>
        <Field.DateRangePicker
          startName={from}
          endName={to}
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
    </Grid>
  );
};

// ----------------------------------------------------------------------

/**
 * Four filters cover the daily questions (which code, on or off, what kind); the rest
 * of the search's parameters wait behind "more filters" so the table stays in view.
 */
export const DiscountFilters: FC = () => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<DiscountFiltersValues>();
  const hasActiveFilters = useHasActiveFormFilters(discountFiltersDefaults);
  const hasAdvancedFilters = useHasActiveFormFilters(ADVANCED_DEFAULTS);

  // Starts open when the page is rebuilt with advanced filters already set.
  const [open, setOpen] = useState(hasAdvancedFilters);
  const panelId = useId();

  return (
    <>
      <Grid container spacing={2} sx={{ p: 2, alignItems: 'center' }}>
        <Grid size={{ xs: 12, md: 'grow' }}>
          <Field.Text
            name="code"
            label={t('gift-card.discount.fields.search')}
            clearable
            fullWidth
            slotProps={{ htmlInput: { dir: 'ltr', style: { textTransform: 'uppercase' } } }}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Field.MultiSelect
            name="status_types"
            label={t('gift-card.fields.status')}
            fullWidth
            clearable
            options={CATALOGUE_STATUSES.map((value) => ({
              value,
              label: t(`gift-card.catalogue-status.${value}`),
            }))}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Field.MultiSelect
            name="target_types"
            label={t('gift-card.discount.fields.target')}
            fullWidth
            clearable
            options={DISCOUNT_TARGETS.map((value) => ({
              value,
              label: t(`gift-card.discount.target.${value}`),
            }))}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Field.MultiSelect
            name="audience_types"
            label={t('gift-card.discount.fields.audience')}
            fullWidth
            clearable
            options={DISCOUNT_AUDIENCES.map((value) => ({
              value,
              label: t(`gift-card.discount.audience.${value}`),
            }))}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 'auto' }}>
          <Badge
            color="primary"
            variant="dot"
            invisible={!hasAdvancedFilters || open}
            sx={{ width: 1 }}
          >
            <Button
              fullWidth
              size="large"
              color="inherit"
              variant="outlined"
              aria-expanded={open}
              aria-controls={panelId}
              startIcon={<SlidersHorizontal size={16} />}
              endIcon={
                <ChevronDown
                  size={16}
                  style={{
                    transform: open ? 'rotate(180deg)' : 'none',
                    transition: 'transform 200ms ease-out',
                  }}
                />
              }
              onClick={() => setOpen((value) => !value)}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {t('gift-card.discount.filters.more')}
            </Button>
          </Badge>
        </Grid>
        <Grid size={{ xs: 6, md: 'auto' }}>
          <Button
            fullWidth
            size="large"
            variant="outlined"
            disabled={!hasActiveFilters}
            onClick={() => reset(discountFiltersDefaults)}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {t('remove-all-filters')}
          </Button>
        </Grid>
      </Grid>

      <Collapse in={open} id={panelId} unmountOnExit>
        <Divider sx={{ borderStyle: 'dashed' }} />
        <Grid container spacing={2} sx={{ p: 2, alignItems: 'flex-end' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CountryPicker name="country_codes" label={t('gift-card.discount.fields.countries')} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <BrandPicker
              name="gift_card_brand_uuids"
              label={t('gift-card.discount.fields.brands')}
            />
          </Grid>

          <NumberRange
            from="percent_from"
            to="percent_to"
            label={t('gift-card.discount.filters.percent')}
          />
          <NumberRange
            from="max_discount_irr_from"
            to="max_discount_irr_to"
            label={t('gift-card.discount.filters.max-discount')}
          />
          <NumberRange
            from="min_order_irr_from"
            to="min_order_irr_to"
            label={t('gift-card.discount.filters.min-order')}
          />
          <NumberRange
            from="max_uses_per_user_from"
            to="max_uses_per_user_to"
            label={t('gift-card.discount.filters.uses-per-user')}
          />
          <NumberRange
            from="max_users_from"
            to="max_users_to"
            label={t('gift-card.discount.filters.max-users')}
          />

          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Field.Select
              name="first_order"
              size="small"
              label={t('gift-card.discount.fields.first-order')}
              slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
            >
              <MenuItem value="">{t('all')}</MenuItem>
              <MenuItem value="yes">{t('yes')}</MenuItem>
              <MenuItem value="no">{t('no')}</MenuItem>
            </Field.Select>
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 2 }}>
            <Field.Switch
              name="include_deleted"
              label={t('gift-card.discount.filters.include-deleted')}
            />
          </Grid>

          <DateRange
            from="started_at_from"
            to="started_at_to"
            label={t('gift-card.discount.filters.started-at')}
          />
          <DateRange
            from="expires_at_from"
            to="expires_at_to"
            label={t('gift-card.discount.filters.expires-at')}
          />
          <DateRange
            from="created_at_from"
            to="created_at_to"
            label={t('gift-card.discount.filters.created-at')}
          />
        </Grid>
      </Collapse>
    </>
  );
};
