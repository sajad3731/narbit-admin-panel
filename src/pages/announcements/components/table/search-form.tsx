import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Grid, Button } from '@mui/material';

import { useTranslate } from '@/locales';
import { AnnouncementType, AnnouncementStatusType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';
import { DateRangeField } from '@/components/date-range-field';

import { filtersDefaultValues, type FiltersFormValues } from '../../schema';

// ----------------------------------------------------------------------

/** Type, status and created-at range — the list endpoint's three filters. */
export const SearchForm: FC = () => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<FiltersFormValues>();

  const typeOptions = Object.values(AnnouncementType).map((value) => ({
    value,
    label: t(`announcement.type.${value}`),
  }));
  const statusOptions = Object.values(AnnouncementStatusType).map((value) => ({
    value,
    label: t(`announcement.status.${value}`),
  }));

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.MultiSelect
          name="announcementTypes"
          label={t('announcement.fields.type')}
          options={typeOptions}
          checkbox
          chip
          clearable
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.MultiSelect
          name="statusTypes"
          label={t('status')}
          options={statusOptions}
          checkbox
          chip
          clearable
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <DateRangeField startName="createdFrom" endName="createdTo" />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 'auto' }}>
        <Button fullWidth variant="text" size="large" onClick={() => reset(filtersDefaultValues)}>
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
