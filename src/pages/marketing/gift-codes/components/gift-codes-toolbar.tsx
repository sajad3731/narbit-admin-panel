import { PERM, type Permission } from '@/auth/permissions.generated';
import type { FC } from 'react';
import type { GiftCodesFiltersValues } from '../schema';

import { CirclePlus, Settings } from 'lucide-react';

import { Button, Grid, MenuItem, TextField } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { GIFT_CAMPAIGN_STATUS, GIFT_CODE_VARIANT } from '@/constants/selects';

interface GiftCodesToolbarProps {
  filters: GiftCodesFiltersValues;
  onFilters: (filters: GiftCodesFiltersValues) => void;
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
 */
export const GiftCodesToolbar: FC<GiftCodesToolbarProps> = ({
  filters,
  onFilters,
  onCreate,
  createPerm,
  onEditSocialCap,
}) => {
  const { t } = useTranslate('common');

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
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <TextField
          label={t('search')}
          value={filters.search}
          onChange={(event) => onFilters({ ...filters, search: event.target.value })}
          fullWidth
        />
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2.4 }}>
        <TextField
          select
          label={t('gift.code-type')}
          value={filters.variantType}
          onChange={(event) =>
            onFilters({
              ...filters,
              variantType: event.target.value as GiftCodesFiltersValues['variantType'],
            })
          }
          fullWidth
        >
          <MenuItem value="">{t('all')}</MenuItem>
          {GIFT_CODE_VARIANT.map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2.4 }}>
        <TextField
          select
          label={t('status')}
          value={filters.status}
          onChange={(event) =>
            onFilters({
              ...filters,
              status: event.target.value as GiftCodesFiltersValues['status'],
            })
          }
          fullWidth
        >
          <MenuItem value="">{t('all')}</MenuItem>
          {GIFT_CAMPAIGN_STATUS.map(({ label, value }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </TextField>
      </Grid>

      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2.4 }}>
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
      <Grid size={{ xs: 6, sm: 6, md: 4, lg: 2.4 }}>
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
    </Grid>
  );
};
