import type { FC } from 'react';

import { Stack } from '@mui/material';

import { useTranslate } from 'src/locales';
import { NOTIFICATION_TYPE, NOTIFICATION_CATEGORY } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

type MainNotificationFormProps = {};

export const MainNotificationForm: FC<MainNotificationFormProps> = () => {
  const { t } = useTranslate();

  return (
    <Stack direction="column" gap={2} sx={{ pt: 2 }}>
      <Field.Select
        name="type"
        label={t('notification-type')}
        disabled
        slotProps={{
          select: {
            disabled: true,
          },
        }}
      >
        <option value="" style={{ display: 'none' }} />
        {NOTIFICATION_TYPE.map((item, index) => (
          <option key={`notification_type_${index}`} value={item.value}>
            {t(item.label)}
          </option>
        ))}
      </Field.Select>
      <Field.Select
        name="category"
        label={t('category')}
        disabled
        slotProps={{
          select: {
            disabled: true,
          },
        }}
      >
        <option value="" style={{ display: 'none' }} />
        {NOTIFICATION_CATEGORY.map((item, index) => (
          <option key={`notification_category_${index}`} value={item.value}>
            {t(item.label)}
          </option>
        ))}
      </Field.Select>
      <Field.Text name="" label={t('description')} sx={{ mb: 1 }} disabled />
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="start"
        height={86}
        border={1}
        borderColor={(tm) => tm.palette.grey[300]}
        borderRadius={1}
        px={2}
      >
        <Field.Switch name="shouldPersist" label={t('display-in-panel')} />
      </Stack>
    </Stack>
  );
};
