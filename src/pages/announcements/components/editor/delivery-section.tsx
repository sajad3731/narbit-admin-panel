import type { FC } from 'react';
import type { AnnouncementFormValues } from '../../schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, FormLabel, FormGroup, FormControl, FormHelperText } from '@mui/material';

import { useTranslate } from '@/locales';
import { AnnouncementDisplayFrequencyType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';

import { SectionCard } from './section-card';
import { APP_VERSION_MAX_LENGTH } from '../../schema';

// ----------------------------------------------------------------------

/** Platforms (+ app version range), frequency and priority. */
export const DeliverySection: FC = () => {
  const { t } = useTranslate('common');
  const { control, formState } = useFormContext<AnnouncementFormValues>();
  const showOnApp = useWatch({ control, name: 'show_on_mobile_app' });
  const platformError = formState.errors.show_on_web?.message;

  return (
    <SectionCard
      section="delivery"
      title={t('announcement.sections.delivery')}
      subtitle={t('announcement.section-help.delivery')}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <FormControl component="fieldset" error={!!platformError}>
            <FormLabel component="legend">{t('announcement.fields.platforms')}</FormLabel>
            <FormGroup row>
              <Field.Checkbox name="show_on_web" label={t('announcement.platform.WEB')} />
              <Field.Checkbox
                name="show_on_mobile_app"
                label={t('announcement.platform.MOBILE_APP')}
              />
            </FormGroup>
            {platformError && <FormHelperText role="alert">{platformError}</FormHelperText>}
          </FormControl>
        </Grid>
        {showOnApp && (
          <>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="mobile_app_min_version"
                label={t('announcement.fields.app-min')}
                placeholder="1.4.0"
                dir="ltr"
                helperText={t('announcement.app-version-help')}
                slotProps={{
                  htmlInput: { maxLength: APP_VERSION_MAX_LENGTH, inputMode: 'decimal' },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="mobile_app_max_version"
                label={t('announcement.fields.app-max')}
                placeholder="2.0.0"
                dir="ltr"
                helperText={t('announcement.app-version-help')}
                slotProps={{
                  htmlInput: { maxLength: APP_VERSION_MAX_LENGTH, inputMode: 'decimal' },
                }}
              />
            </Grid>
          </>
        )}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.RadioGroup
            row
            name="display_frequency_type"
            label={t('announcement.fields.frequency')}
            options={Object.values(AnnouncementDisplayFrequencyType).map((value) => ({
              value,
              label: t(`announcement.frequency.${value}`),
            }))}
            helperText={t('announcement.frequency-help')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="priority"
            type="number"
            label={t('announcement.fields.priority')}
            helperText={t('announcement.priority-help')}
            slotProps={{ htmlInput: { step: 1 } }}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
};
