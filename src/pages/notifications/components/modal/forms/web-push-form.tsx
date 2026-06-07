import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface WebPushConfigFormProps {}

export const WebPushConfigForm: FC<WebPushConfigFormProps> = () => {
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
          <Field.Text name="iconUrl" placeholder={t('icon-url')} />
          <Field.Text name="badgeUrl" placeholder={t('badge-url')} />
          <Field.Text name="clickUrl" placeholder={t('more-info-link')} />
          <Field.Text name="tag" placeholder={t('tag')} />
        </Stack>
      )}
    </Stack>
  );
};
