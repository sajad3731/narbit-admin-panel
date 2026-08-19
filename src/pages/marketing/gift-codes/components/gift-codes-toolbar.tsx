import { PERM, type Permission } from '@/auth/permissions.generated';
import type { FC } from 'react';
import type { GiftCodesFiltersValues } from '../schema';

import { CirclePlus, Settings } from 'lucide-react';

import { Button, Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { Field } from '@/components/hook-form';
import { GIFT_CAMPAIGN_STATUS, GIFT_CODE_VARIANT } from '@/constants/selects';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';
import { useFormContext } from 'react-hook-form';

import { giftCodesFiltersDefaults } from '../schema';

interface GiftCodesToolbarProps {
  onCreate: () => void;
  /** Differs per tab — static and unique campaigns are separate endpoints. */
  createPerm: Permission;
  /** Only the fixed-code tab draws against the shared social cap. */
  onEditSocialCap?: () => void;
}

/**
 * Filters on one side, the tab's actions on the other. Both tabs filter by the
 * same three things, so they share this row; the tab itself supplies the
 * gift-code-type filter behind the scenes.
 *
 * The filters live in the tab's form, so this has to render inside its `Form`.
 */
export const GiftCodesToolbar: FC<GiftCodesToolbarProps> = ({
  onCreate,
  createPerm,
  onEditSocialCap,
}) => {
  const { t } = useTranslate('common');

  const { reset } = useFormContext<GiftCodesFiltersValues>();
  const hasActiveFilters = useHasActiveFormFilters(giftCodesFiltersDefaults);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
        <Field.Text label={t('search')} name="search" fullWidth clearable />
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2 }}>
        <Field.MultiSelect
          label={t('gift.code-type')}
          fullWidth
          name="variant_types"
          clearable
          options={GIFT_CODE_VARIANT.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2 }}>
        <Field.MultiSelect
          label={t('status')}
          fullWidth
          name="status_types"
          clearable
          options={GIFT_CAMPAIGN_STATUS.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2 }}>
        <Can perm={createPerm}>
          <Button
            size="large"
            fullWidth
            variant="contained"
            startIcon={<CirclePlus size={18} />}
            onClick={onCreate}
          >
            {t('gift.new-code')}
          </Button>
        </Can>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2 }}>
        {onEditSocialCap && (
          <Can perm={PERM.marketingGetPayoutLimitConfig}>
            <Button
              size="large"
              fullWidth
              variant="outlined"
              startIcon={<Settings size={18} />}
              onClick={onEditSocialCap}
            >
              {t('gift.social-cap')}
            </Button>
          </Can>
        )}
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2 }}>
        <Button
          size="large"
          fullWidth
          variant="outlined"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(giftCodesFiltersDefaults);
          }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
