import type { FC } from 'react';

import { useWatch, useFormContext } from 'react-hook-form';

import { Stack, MenuItem } from '@mui/material';

import { SMSType } from 'src/api/generated/api';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface SmsConfigFormProps {}

export const SmsConfigForm: FC<SmsConfigFormProps> = () => {
  const { t } = useTranslate();

  const { control } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });
  const smsType = useWatch({ control, name: 'type' });

  return (
    <Stack direction="column">
      <Stack direction="row" alignItems="center" justifyContent="start" height={86}>
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
      {isActive && (
        <Stack direction="column" rowGap={2}>
          <Field.Select name="type" label={t('sms-type')}>
            <MenuItem value={SMSType.PLAIN_TEXT}>{t('sms-type-plain-text')}</MenuItem>
            <MenuItem value={SMSType.TEMPLATE}>{t('sms-type-template')}</MenuItem>
          </Field.Select>
          {smsType === SMSType.TEMPLATE ? (
            <Field.Text name="templateName" placeholder={t('template-name')} />
          ) : (
            <Field.Text name="message" rows={3} multiline placeholder={t('message-text')} />
          )}
        </Stack>
      )}
    </Stack>
  );
};
