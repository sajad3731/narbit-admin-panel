import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { useContentFile } from '@/domains/content/content-files/hooks/useContentFile';
import { useUpdateContentFile } from '@/domains/content/content-files/hooks/useUpdateContentFile';

import { Form, Field } from '@/components/hook-form';

import {
  getEditSchema,
  editDefaultValues,
  type EditFormValues,
} from '@/pages/content/content-files/schema';

// ----------------------------------------------------------------------

interface EditFileModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const EditFileModal: FC<EditFileModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data: file } = useContentFile(id);

  const methods = useForm<EditFormValues>({
    resolver: zodResolver(getEditSchema(t) as any),
    defaultValues: editDefaultValues,
  });

  useEffect(() => {
    if (file) {
      methods.reset({ altText: file.altText ?? '' });
    } else {
      methods.reset(editDefaultValues);
    }
  }, [file, methods]);

  const { mutateAsync, isPending } = useUpdateContentFile(() => {
    toast.success(tMessages('content.updated'));
    dialogProps.onClose?.({}, 'escapeKeyDown');
  });

  const closeFormHandler = () => {
    methods.reset(editDefaultValues);
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  const onSubmit = async (values: EditFormValues) => {
    if (!file) return;
    try {
      await mutateAsync({ id: file.id, altText: values.altText });
    } catch {
      // global interceptor handles toast
    }
  };

  return (
    <Dialog {...dialogProps} fullWidth maxWidth="xs">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('content.edit-file')}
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
            <Field.Text name="altText" label={t('content.file.alt-text')} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
