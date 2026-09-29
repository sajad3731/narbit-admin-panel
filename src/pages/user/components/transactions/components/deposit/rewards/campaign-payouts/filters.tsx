import type { FC } from 'react';

import { Grid } from '@mui/material';

import { CAMPAIGN_PARTICIPATOR } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

export const CampaignPayoutsFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Participator types -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 4 }} className="ss02">
        <Field.MultiSelect
          name="participator_types"
          label={t('campaign.participator-role')}
          clearable
          options={CAMPAIGN_PARTICIPATOR.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, lg: 8 }}>
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
    </Grid>
  );
};
