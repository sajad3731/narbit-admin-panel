import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useUploadContentFile } from '@/domains/content/content-files/hooks/useUploadContentFile';
import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import {
  getUploadSchema,
  uploadDefaultValues,
  type UploadFormValues,
} from '@/pages/content/content-files/schema';

// ----------------------------------------------------------------------

interface UploadFileModalProps extends DialogProps {}

export const UploadFileModal: FC<UploadFileModalProps> = ({ ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const methods = useForm<UploadFormValues>({
    resolver: zodResolver(getUploadSchema(t) as any),
    defaultValues: uploadDefaultValues,
  });

  const fileValue = methods.watch('file');

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (dialogProps.open) methods.reset(uploadDefaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open]);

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
            <Field.Upload name="file" />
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
