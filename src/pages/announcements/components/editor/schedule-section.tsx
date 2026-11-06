import type { FC } from 'react';
import type { AnnouncementFormValues } from '../../schema';

import { Moon } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Alert } from '@mui/material';

import { useTranslate } from '@/locales';
import { minutesOfDay } from '@/domains/announcements/utils/tehran-time';

import { Field } from '@/components/hook-form';

import { SectionCard } from './section-card';

// ----------------------------------------------------------------------

/** Date range + daily window, all Asia/Tehran wall-clock (spec §4.1). */
export const ScheduleSection: FC = () => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<AnnouncementFormValues>();
  const [dailyStart, dailyEnd] = useWatch({
    control,
    name: ['daily_start_time', 'daily_end_time'],
  });

  const start = minutesOfDay(dailyStart);
  const end = minutesOfDay(dailyEnd);
  const crossesMidnight = start !== null && end !== null && end < start;

  return (
    <SectionCard
      section="schedule"
      title={t('announcement.sections.schedule')}
      subtitle={t('announcement.tehran-time')}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.DateTimePicker
            name="starts_at"
            label={t('announcement.fields.starts-at')}
            clearable
            slotProps={{ textField: { helperText: t('announcement.starts-at-help') } }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.DateTimePicker
            name="expires_at"
            label={t('announcement.fields.expires-at')}
            clearable
            slotProps={{ textField: { helperText: t('announcement.expires-at-help') } }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.TimePicker
            name="daily_start_time"
            label={t('announcement.fields.daily-start')}
            clearable
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.TimePicker
            name="daily_end_time"
            label={t('announcement.fields.daily-end')}
            clearable
          />
        </Grid>
        {crossesMidnight && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="info" icon={<Moon size={20} />}>
              {t('announcement.crosses-midnight')}
            </Alert>
          </Grid>
        )}
      </Grid>
    </SectionCard>
  );
};
