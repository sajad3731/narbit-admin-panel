import type { FC } from 'react';

import { MenuItem, Stack } from '@mui/material';

import { NOTIFICATION_CATEGORY, NOTIFICATION_TYPE } from 'src/constants/selects';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface MainNotificationFormProps {
  variables?: MappedTemplateVariable[];
}

export const MainNotificationForm: FC<MainNotificationFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();

  const editorVariables = useEditorVariables(variables);

  return (
    <Stack
      direction="column"
      sx={{
        gap: 2,
        pt: 2,
      }}
    >
      <Field.Select
        name="type"
        label={t('notification-type')}
        disabled
        slotProps={{
          select: {
            disabled: true,
          },
        }}
      >
        <MenuItem value="" sx={{ display: 'none' }} />
        {NOTIFICATION_TYPE.map((item, index) => (
          <MenuItem key={`notification_type_${index}`} value={item.value}>
            {t(item.label)}
          </MenuItem>
        ))}
      </Field.Select>
      <Field.Select name="category" label={t('category')} disabled>
        <MenuItem value="" sx={{ display: 'none' }} />
        {NOTIFICATION_CATEGORY.map((item, index) => (
          <MenuItem key={`notification_category_${index}`} value={item.value}>
            {t(item.label)}
          </MenuItem>
        ))}
      </Field.Select>
      <Field.Text name="title" label={t('description')} sx={{ mb: 1 }} disabled />
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'start',
          height: 86,
          border: 1,
          borderColor: (tm) => tm.palette.grey[300],
          borderRadius: 1,
          px: 2,
        }}
      >
        <Field.Switch name="shouldPersist" label={t('display-in-panel')} />
      </Stack>
      <Field.Editor
        name="message"
        placeholder={t('notification-message')}
        variables={editorVariables}
      />
      <Field.Text name="navigation-ink" label={t('navigation-link')} />
      <Field.Text name="image_url" label={t('image-url')} />
    </Stack>
  );
};
