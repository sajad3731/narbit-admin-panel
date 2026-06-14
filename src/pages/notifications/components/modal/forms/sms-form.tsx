import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { MenuItem, Stack } from '@mui/material';

import { SMSType } from 'src/api/generated/api';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface SmsConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const SmsConfigForm: FC<SmsConfigFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();

  const { control } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });
  const smsType = useWatch({ control, name: 'type' });

  const editorVariables = useEditorVariables(variables);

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
          <Field.Select name="type" label={t('sms-type')}>
            <MenuItem value={SMSType.PLAIN_TEXT}>{t('sms-type-plain-text')}</MenuItem>
            <MenuItem value={SMSType.TEMPLATE}>{t('sms-type-template')}</MenuItem>
          </Field.Select>
          {smsType === SMSType.TEMPLATE ? (
            <Field.Text name="templateName" label={t('template-name')} />
          ) : (
            <Field.Editor
              name="message"
              placeholder={t('message-text')}
              variables={editorVariables}
            />
          )}
        </Stack>
      )}
    </Stack>
  );
};
