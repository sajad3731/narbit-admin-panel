import type { FC } from 'react';
import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';

import { useFormContext, useWatch } from 'react-hook-form';

import { Chip, MenuItem, Stack, Tooltip, Typography } from '@mui/material';

import { NOTIFICATION_CATEGORY, NOTIFICATION_TYPE } from 'src/constants/selects';
import { useUploadContentFile } from 'src/domains/content/content-files/hooks/useUploadContentFile';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';
import { Upload } from 'src/components/upload';

import { type NotificationConfigFormValues } from '../schema';

type MainNotificationFormProps = {
  variables?: MappedTemplateVariable[];
};

// Image field for the notification's `img_url`. The form stores a plain URL
// string, so dropping a file first uploads it through the content-file endpoint
// and then writes the returned url back into the form.
const NotificationImageField = () => {
  const { t } = useTranslate();
  const { control, setValue } = useFormContext<NotificationConfigFormValues>();
  const imgUrl = useWatch({ control, name: 'image_url' });
  const { mutateAsync: uploadFile, isPending } = useUploadContentFile();

  const handleDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    try {
      const uploaded = await uploadFile({ file });
      if (uploaded.url) {
        setValue('image_url', uploaded.url, { shouldDirty: true, shouldValidate: true });
      }
    } catch {
      // The axios interceptor surfaces the upload error toast globally.
    }
  };

  const handleDelete = () => setValue('image_url', '', { shouldDirty: true });

  return (
    <Stack
      direction="column"
      sx={{
        gap: 0.5,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
        }}
      >
        {t('image-url')}
      </Typography>
      <Upload
        value={imgUrl || null}
        accept={{ 'image/*': [] }}
        loading={isPending}
        onDrop={handleDrop}
        onDelete={handleDelete}
      />
    </Stack>
  );
};

export const MainNotificationForm: FC<MainNotificationFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();
  const { control, getValues, setValue } = useFormContext<NotificationConfigFormValues>();

  const messageIsRequired = useWatch({ control, name: 'shouldPersist' });

  // Append the chosen placeholder to the message so admins don't have to type
  // `{name}` by hand and can't misspell a key the dispatcher won't resolve.
  const insertVariable = (name: string) => {
    const current = getValues('message') ?? '';
    const token = `{${name}}`;
    setValue('message', current ? `${current} ${token}` : token, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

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
      {variables.length ? (
        <Stack
          direction="column"
          sx={{
            gap: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('available-variables')}
          </Typography>
          <Stack
            direction="row"
            sx={{
              gap: 0.5,
              flexWrap: 'wrap',
            }}
          >
            {variables.map((variable) => (
              <Tooltip key={variable.name} title={variable.description} placement="top">
                <Chip
                  size="small"
                  variant="outlined"
                  label={`{${variable.name}}`}
                  onClick={() => insertVariable(variable.name)}
                />
              </Tooltip>
            ))}
          </Stack>
        </Stack>
      ) : null}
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
      <Field.Text
        name="message"
        label={t('notification-message')}
        multiline
        rows={3}
        required={messageIsRequired}
      />
      <Field.Text name="navigationLink" label={t('navigation-link')} />
      <NotificationImageField />
    </Stack>
  );
};
