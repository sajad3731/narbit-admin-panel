import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Box,
  Stack,
  Dialog,
  Button,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useUploadContentFile } from 'src/domains/content/content-files/hooks/useUploadContentFile';
import {
  CONTENT_FILE_ACCEPT,
  CONTENT_FILE_MAX_SIZE_BYTES,
  CONTENT_FILE_ALLOWED_MIME_TYPES,
} from 'src/domains/content/content-files/constants';

import { Form, Field } from 'src/components/hook-form';

import { getUploadSchema, uploadDefaultValues, type UploadFormValues } from '../../schema';

// ----------------------------------------------------------------------

interface UploadFileModalProps extends DialogProps {}

export const UploadFileModal: FC<UploadFileModalProps> = ({ ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { t: tValidation } = useTranslate('validation');

  const methods = useForm<UploadFormValues>({
    resolver: zodResolver(getUploadSchema(t) as any),
    defaultValues: uploadDefaultValues,
  });

  const fileValue = methods.watch('file');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    accept: CONTENT_FILE_ACCEPT,
    maxSize: CONTENT_FILE_MAX_SIZE_BYTES,
    onDrop: (accepted, rejections) => {
      if (rejections?.length) {
        const reason = rejections[0]?.errors?.[0]?.code;
        if (reason === 'file-too-large') {
          toast.error(tValidation('content.file-too-large'));
        } else {
          toast.error(tValidation('content.file-type-not-allowed'));
        }
        return;
      }
      const file = accepted?.[0];
      if (file) {
        if (!(CONTENT_FILE_ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
          toast.error(tValidation('content.file-type-not-allowed'));
          return;
        }
        methods.setValue('file', file, { shouldValidate: true });
      }
    },
  });

  const { mutateAsync, isPending } = useUploadContentFile(() => {
    toast.success(tMessages('content.uploaded'));
    methods.reset(uploadDefaultValues);
    dialogProps.onClose?.({}, 'escapeKeyDown');
  });

  const closeFormHandler = () => {
    methods.reset(uploadDefaultValues);
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  const onSubmit = async (values: UploadFormValues) => {
    try {
      await mutateAsync({
        file: values.file,
        altText: values.altText,
      });
    } catch {
      // global interceptor handles toast
    }
  };

  return (
    <Dialog {...dialogProps} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('content.upload-file')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack
            spacing={2}
            sx={{
              py: 1,
            }}
          >
            <Box
              {...getRootProps()}
              sx={{
                p: 3,
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'divider',
                borderRadius: 2,
                textAlign: 'center',
                cursor: 'pointer',
                bgcolor: isDragActive ? 'action.hover' : 'transparent',
              }}
            >
              <input {...getInputProps()} />
              {fileValue ? (
                <Stack
                  spacing={0.5}
                  sx={{
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="subtitle2">{fileValue.name}</Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    {(fileValue.size / 1024).toFixed(1)} KB
                  </Typography>
                </Stack>
              ) : (
                <Stack
                  spacing={0.5}
                  sx={{
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2">{t('content.file.drop-or-click')}</Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    {t('content.file.accepted-formats')}
                  </Typography>
                </Stack>
              )}
            </Box>
            <Field.Text name="altText" label={t('content.file.alt-text')} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
            }}
          >
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending} disabled={!fileValue}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
