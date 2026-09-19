import type { FC } from 'react';

import { Grid } from '@mui/material';

import { GIFT_PAYOUT_STATUS } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

export const GiftCodesFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Status types -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }} className="ss02">
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={GIFT_PAYOUT_STATUS.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
    </Grid>
  );
};
