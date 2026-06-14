import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface EmailConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const EmailConfigForm: FC<EmailConfigFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();

  const { watch } = useFormContext();

  const isActive = watch('status');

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
          <Field.Text name="subject" label={t('title')} />
          <Field.Editor
            fullItem
            name="message"
            variables={editorVariables}
            sx={{ maxHeight: 480 }}
          />
        </Stack>
      )}
    </Stack>
  );
};
