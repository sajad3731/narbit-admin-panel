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
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'start',
          height: 86,
        }}
      >
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
      {isActive && (
        <Stack
          direction="column"
          sx={{
            rowGap: 2,
          }}
        >
          <Field.Text name="title" label={t('title')} />
          <Field.Text name="message" rows={3} multiline label={t('message-text')} />
          <Field.Text name="imageUrl" label={t('image-url')} />
          <Field.Text name="clickAction" label={t('more-info-link')} />
          <Field.Text name="androidChannelId" label={t('android-channel-id')} />
          <Field.Text name="sound" label={t('sound')} />
          <Field.Text name="priority" label={t('priority')} />
        </Stack>
      )}
    </Stack>
  );
};
