import type { FC } from 'react';

import { Button, Grid } from '@mui/material';

import { CirclePlus, Grid2X2 } from 'lucide-react';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field } from '@/components/hook-form';

interface CampaignsToolbarProps {
  onDownloadTemplate: () => void;
  onCreate: () => void;
}

/**
 * The search box and the list's two actions. The box is the endpoint's `name`
 * filter — an ILIKE over the campaign name, the only text filter it has.
 *
 * The field lives in the list's form, so this has to render inside its `Form`.
 */
export const CampaignsToolbar: FC<CampaignsToolbarProps> = ({ onDownloadTemplate, onCreate }) => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.Text label={t('search')} name="name" fullWidth clearable />
      </Grid>
      <Grid size={{ xs: 6, sm: 6, md: 'auto' }} sx={{ marginInlineStart: { md: 'auto' } }}>
        <Button
          variant="text"
          startIcon={<Grid2X2 size={18} />}
          onClick={onDownloadTemplate}
          fullWidth
        >
          {t('campaign.users-flag-template')}
        </Button>
      </Grid>
      <Can perm={PERM.marketingCreateCampaign}>
        <Grid size={{ xs: 6, sm: 6, md: 'auto' }}>
          <Button
            variant="contained"
            startIcon={<CirclePlus size={18} />}
            onClick={onCreate}
            fullWidth
          >
            {t('campaign.new-campaign')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
