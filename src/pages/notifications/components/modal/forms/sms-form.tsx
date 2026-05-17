import type { FC } from 'react';

import { useWatch, useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface SmsConfigFormProps {}

export const SmsConfigForm: FC<SmsConfigFormProps> = () => {
  const { t } = useTranslate();

  const { control } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });

  return (
    <Stack direction="column">
      <Stack direction="row" alignItems="center" justifyContent="start" height={86}>
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
      {isActive && <Field.Text name="message" rows={3} multiline placeholder={t('message-text')} />}
    </Stack>
  );
};
