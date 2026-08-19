import type { FC } from 'react';

import { Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

/**
 * The from/to pair above a report table. Lives inside the tab's `Form`, so the
 * tab owns the values and this only draws them. The row is laid out here rather
 * than by the caller — `Form` renders a bare `<form>`, which would otherwise
 * swallow the parent stack's gap.
 */
export const ReportRangeFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Stack direction="row" sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
      <Field.DateTimePicker
        name="from"
        label={t('inventory.from')}
        slotProps={{ textField: { size: 'small' } }}
      />
      <Field.DateTimePicker
        name="to"
        label={t('inventory.to')}
        slotProps={{ textField: { size: 'small' } }}
      />
    </Stack>
  );
};
