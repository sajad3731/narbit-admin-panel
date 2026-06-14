import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface AppPushConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const AppPushConfigForm: FC<AppPushConfigFormProps> = ({ variables = [] }) => {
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
          <Field.Text name="title" label={t('title')} />
          <Field.Editor
            name="message"
            placeholder={t('message-text')}
            variables={editorVariables}
          />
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
