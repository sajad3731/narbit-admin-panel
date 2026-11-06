import type { FC, ChangeEvent } from 'react';
import type { AnnouncementFormValues } from '../../schema';

import axios from 'axios';
import { useId, useState } from 'react';
import { Trash2, ImageUp, RotateCw } from 'lucide-react';
import { useWatch, useFormState, useFormContext } from 'react-hook-form';

import {
  Box,
  Stack,
  Button,
  FormLabel,
  Typography,
  LinearProgress,
  FormHelperText,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { useAnnouncementImageUpload } from '@/domains/announcements/hooks/useAnnouncementImageUpload';
import { getApiErrorCode, getApiMessageFa } from '@/domains/announcements/utils/api-errors';
import {
  checkAnnouncementImage,
  ANNOUNCEMENT_IMAGE_ACCEPT,
  ANNOUNCEMENT_IMAGE_MAX_MB,
  ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH,
} from '@/domains/announcements/utils/image-upload';

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;

/**
 * The modal's image. A picked file uploads at once; the returned id goes into
 * `image_file_uuid`, the URL into `image_url` for the thumbnail and previews.
 * A failed upload keeps the file for a retry and leaves the current image (and
 * every other field) as it was; only a successful upload replaces it.
 *
 * The native file input is the one focus stop — visually hidden, labelled by
 * the field label, and drawn as the button next to it — so Space / Enter open
 * the picker and the error is announced with the field.
 */
export const ImageUploadField: FC = () => {
  const { t } = useTranslate('common');
  const { control, setValue, getValues } = useFormContext<AnnouncementFormValues>();
  const [imageUrl, imageAlt] = useWatch({ control, name: ['image_url', 'image_alt_text'] });
  const { errors } = useFormState({ control, name: 'image_file_uuid' });
  const upload = useAnnouncementImageUpload();

  /** Picked but not uploaded yet: in flight, or failed and waiting for a retry. */
  const [pending, setPending] = useState<File | null>(null);
  const [issue, setIssue] = useState<string | null>(null);

  const id = useId();
  const ids = {
    input: `${id}-input`,
    label: `${id}-label`,
    button: `${id}-button`,
    help: `${id}-help`,
    error: `${id}-error`,
    progress: `${id}-progress`,
  };

  const uploading = upload.isPending;
  const errorText = issue ?? errors.image_file_uuid?.message ?? null;

  const send = async (file: File) => {
    setIssue(null);
    try {
      const result = await upload.mutateAsync({
        image: file,
        alt_text: getValues('image_alt_text'),
      });
      setValue('image_file_uuid', result.image_file_uuid, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue('image_url', result.url, { shouldDirty: true });
      setPending(null);
    } catch (error) {
      if (axios.isCancel(error)) return;
      const code = getApiErrorCode(error);
      setIssue(
        getApiMessageFa(error) ??
          t(`announcement.image.errors.${code ?? 'upload-failed'}`, {
            defaultValue: t('announcement.image.errors.upload-failed'),
          })
      );
    }
  };

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Let the same file be picked again after a failure.
    event.target.value = '';
    if (!file) return;

    const problem = checkAnnouncementImage(file);
    if (problem) {
      setIssue(t(`announcement.image.errors.${problem}`, { max: ANNOUNCEMENT_IMAGE_MAX_MB }));
      return;
    }
    setPending(file);
    send(file);
  };

  const remove = () => {
    setValue('image_file_uuid', null, { shouldDirty: true, shouldValidate: true });
    setValue('image_url', null, { shouldDirty: true });
    setPending(null);
    setIssue(null);
  };

  const describedBy = [ids.help, errorText && ids.error, uploading && ids.progress]
    .filter(Boolean)
    .join(' ');

  return (
    <Stack spacing={1.5}>
      <FormLabel id={ids.label} htmlFor={ids.input} error={!!errorText}>
        {t('announcement.image.label')}
      </FormLabel>
      <Typography id={ids.help} variant="caption" sx={{ color: 'text.secondary', mt: -1 }}>
        {t('announcement.image.help', { max: ANNOUNCEMENT_IMAGE_MAX_MB })}
      </Typography>

      {imageUrl && (
        <Box
          sx={{
            p: 1,
            borderRadius: 1.5,
            border: 1,
            borderColor: errorText ? 'error.main' : 'divider',
            bgcolor: 'background.neutral',
            alignSelf: 'flex-start',
            maxWidth: '100%',
          }}
        >
          <Box
            component="img"
            src={imageUrl}
            alt={imageAlt.trim() || t('announcement.image.current')}
            sx={{
              display: 'block',
              maxWidth: '100%',
              width: 320,
              maxHeight: 180,
              objectFit: 'contain',
              borderRadius: 1,
            }}
          />
        </Box>
      )}

      {pending && (
        <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
          {pending.name} · {formatSize(pending.size)}
        </Typography>
      )}

      {uploading && (
        <Stack spacing={0.5}>
          <LinearProgress
            id={ids.progress}
            variant={upload.progress === null ? 'indeterminate' : 'determinate'}
            value={upload.progress ?? undefined}
            aria-label={t('announcement.image.uploading-label')}
          />
          <Typography variant="caption" role="status" sx={{ color: 'text.secondary' }}>
            {upload.progress === null
              ? t('announcement.image.uploading-label')
              : t('announcement.image.uploading', { progress: upload.progress })}
          </Typography>
        </Stack>
      )}

      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
        <Box
          component="input"
          type="file"
          id={ids.input}
          accept={ANNOUNCEMENT_IMAGE_ACCEPT}
          onChange={onPick}
          disabled={uploading}
          aria-labelledby={`${ids.label} ${ids.button}`}
          aria-describedby={describedBy}
          aria-invalid={errorText ? true : undefined}
          data-testid="announcement-image-input"
          sx={visuallyHidden}
        />
        {/* Clicking the label opens the input; the input itself takes the keyboard focus. */}
        <Button
          component="label"
          htmlFor={ids.input}
          id={ids.button}
          tabIndex={-1}
          variant="outlined"
          color="inherit"
          disabled={uploading}
          startIcon={<ImageUp size={16} aria-hidden />}
          sx={{
            'input:focus-visible + &': {
              outline: (theme) => `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }}
        >
          {imageUrl ? t('announcement.image.replace') : t('announcement.image.choose')}
        </Button>
        {pending && !uploading && (
          <Button
            variant="text"
            color="inherit"
            startIcon={<RotateCw size={16} aria-hidden />}
            onClick={() => send(pending)}
          >
            {t('announcement.image.retry')}
          </Button>
        )}
        {imageUrl && (
          <Button
            variant="text"
            color="error"
            disabled={uploading}
            startIcon={<Trash2 size={16} aria-hidden />}
            onClick={remove}
          >
            {t('announcement.image.remove')}
          </Button>
        )}
      </Stack>

      {errorText && (
        <FormHelperText id={ids.error} error role="alert" sx={{ mx: 0, mt: 0 }}>
          {errorText}
        </FormHelperText>
      )}

      <Field.Text
        name="image_alt_text"
        label={t('announcement.image.alt')}
        helperText={t('announcement.image.alt-help')}
        disabled={uploading}
        slotProps={{ htmlInput: { maxLength: ANNOUNCEMENT_IMAGE_ALT_MAX_LENGTH } }}
      />
    </Stack>
  );
};
