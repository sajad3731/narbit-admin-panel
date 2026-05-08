import type { FC } from 'react';

import { Stack } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

type MainNotificationFormProps = {};

export const MainNotificationForm: FC<MainNotificationFormProps> = () => {
  const { t } = useTranslate();

  // const {} = useFormContext<NotificationConfigFormValues>();

  return (
    <Stack direction="column" gap={2} sx={{ pt: 2 }}>
      <Field.Text name="" label={t('notification-type')} disabled />
      <Field.Text name="" label={t('category')} disabled />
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
