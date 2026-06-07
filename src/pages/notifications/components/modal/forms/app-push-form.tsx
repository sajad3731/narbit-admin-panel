import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface AppPushConfigFormProps {}

export const AppPushConfigForm: FC<AppPushConfigFormProps> = () => {
  const { t } = useTranslate();

  const { watch } = useFormContext();

  const isActive = watch('status');

  return (
    <Stack direction="column">
      <Stack direction="row" alignItems="center" justifyContent="start" height={86}>
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
      {isActive && (
        <Stack direction="column" rowGap={2}>
          <Field.Text name="title" placeholder={t('title')} />
          <Field.Text name="message" rows={3} multiline placeholder={t('message-text')} />
          <Field.Text name="imageUrl" placeholder={t('image-url')} />
          <Field.Text name="clickAction" placeholder={t('more-info-link')} />
          <Field.Text name="androidChannelId" placeholder={t('android-channel-id')} />
          <Field.Text name="sound" placeholder={t('sound')} />
          <Field.Text name="priority" placeholder={t('priority')} />
        </Stack>
      )}
    </Stack>
  );
};
