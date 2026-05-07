import type { FC } from 'react';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

import { t } from 'i18next';
import { Form, useForm } from 'react-hook-form';

import { Stack, Switch, TextField, FormControlLabel } from '@mui/material';

type MainNotificationFormProps = {
  defaultValues?: Partial<MainNotificationFormData>;
  onSubmitMain: (data: MainNotificationFormData) => Promise<void>;
};

export const MainNotificationForm: FC<MainNotificationFormProps> = ({
  defaultValues,
  onSubmitMain,
}) => {
  const methods = useForm<MainNotificationFormData>({
    defaultValues: {
      title: '',
      description: '',
      isActive: true,
      priority: 'medium',
      ...defaultValues,
    },
  });

  return (
    <Form methods={methods}>
      <Stack direction="column" gap={2} sx={{ pt: 2 }}>
        <TextField
          value={t(`notification-types.${notificationConfig?.type}`) || ''}
          label={t('notification-type')}
          disabled
        />
        <TextField value="-" label={t('category')} disabled />
        <TextField label={t('description')} sx={{ mb: 1 }} />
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
          <FormControlLabel label={t('display-in-panel')} control={<Switch />} />
        </Stack>
      </Stack>
    </Form>
  );
};
