import type { FC } from 'react';
import type { QueueFiltersValues } from '../schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { Field } from '@/components/hook-form';

import { SERVICE_REQUEST_STATUSES } from '@/domains/gift-cards/constants';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';
import { useTranslate } from '@/locales';

import { queueFiltersDefaults } from '../schema';

// ----------------------------------------------------------------------

interface QueueFiltersProps {
  /** Without a username "assigned to me" has nothing to match, and would list everyone. */
  assignedToMeDisabled?: boolean;
}

export const QueueFilters: FC<QueueFiltersProps> = ({ assignedToMeDisabled = false }) => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<QueueFiltersValues>();
  const hasActiveFilters = useHasActiveFormFilters(queueFiltersDefaults);

  return (
    <Grid container spacing={2} sx={{ p: 2, alignItems: 'center' }}>
      <Grid size={{ xs: 12, md: 3 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('gift-card.fields.status')}
          fullWidth
          clearable
          options={SERVICE_REQUEST_STATUSES.map((value) => ({
            value,
            label: t(`gift-card.status.${value}`),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 4.5 }} className="ss02">
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
      <Grid size={{ xs: 6, md: 2.5 }}>
        <Field.Switch
          name="assigned_to_me"
          label={t('gift-card.queue.assigned-to-me')}
          disabled={assignedToMeDisabled}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 2 }}>
        <Button
          fullWidth
          size="large"
          variant="outlined"
          disabled={!hasActiveFilters}
          onClick={() => reset(queueFiltersDefaults)}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
