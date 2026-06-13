import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface EmailConfigFormProps {}

export const EmailConfigForm: FC<EmailConfigFormProps> = () => {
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
          <Field.Text name="subject" label={t('title')} />
          <Field.Editor fullItem name="message" sx={{ maxHeight: 480 }} />
        </Stack>
      )}
    </Stack>
  );
};
