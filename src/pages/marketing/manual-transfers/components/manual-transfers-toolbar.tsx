import type { FC } from 'react';

import { CirclePlus, Grid2X2 } from 'lucide-react';

import { Button, Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

interface ManualTransfersToolbarProps {
  onDownloadTemplate: () => void;
  onCreate: () => void;
}

// ----------------------------------------------------------------------

/**
 * The search box and the list's two actions. The template is the recipients
 * sheet a group transfer is uploaded as, served from `public/` — no endpoint
 * behind it, so nothing to guard.
 *
 * The field lives in the list's form, so this has to render inside its `Form`.
 */
export const ManualTransfersToolbar: FC<ManualTransfersToolbarProps> = ({
  onDownloadTemplate,
  onCreate,
}) => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="search" placeholder={t('search')} fullWidth clearable />
      </Grid>
      <Grid size={{ xs: 6, sm: 'auto' }} sx={{ marginInlineStart: { sm: 'auto' } }}>
        <Button
          variant="text"
          color="inherit"
          endIcon={<Grid2X2 size={20} />}
          onClick={onDownloadTemplate}
          fullWidth
        >
          {t('campaign.users-flag-template')}
        </Button>
      </Grid>
      {/* The sender is picked by phone, so the user lookup is as required as
          pricing the transfer and executing it. A group transfer also needs the
          file preview — without it the dialog simply offers the individual one. */}
      <Can
        allOf={[
          PERM.userSearchUsers,
          PERM.marketingConfirmManualTransfer,
          PERM.marketingExecuteManualTransfer,
        ]}
      >
        <Grid size={{ xs: 6, sm: 'auto' }}>
          <Button
            variant="contained"
            endIcon={<CirclePlus size={20} />}
            onClick={onCreate}
            fullWidth
          >
            {t('manual-transfer.new-transfer')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
