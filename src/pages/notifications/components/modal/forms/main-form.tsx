import type { FC } from 'react';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

import { t } from 'i18next';
import { useFormContext } from 'react-hook-form';

import { Stack, Switch, TextField, FormControlLabel } from '@mui/material';

type MainNotificationFormProps = {
  notificationType?: string;
  category?: string;
};

export const MainNotificationForm: FC<MainNotificationFormProps> = ({
  notificationType,
  category,
}) => {
  const { register, watch } = useFormContext<MainNotificationFormData>();

  const isActive = watch('isActive');

  return (
    <Stack direction="column" gap={2} sx={{ pt: 2 }}>
      <TextField
        value={notificationType ? t(`notification-types.${notificationType}`) : '-'}
        label={t('notification-type')}
        disabled
      />
      <TextField value={category || '-'} label={t('category')} disabled />
      <TextField
        {...register('description')}
        label={t('description')}
        multiline
        rows={3}
        sx={{ mb: 1 }}
      />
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
        <FormControlLabel
          label={t('display-in-panel')}
          control={<Switch {...register('isActive')} checked={isActive} />}
        />
      </Stack>
    </Stack>
  );
};
