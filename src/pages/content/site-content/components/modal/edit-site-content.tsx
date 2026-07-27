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
  Grid,
  IconButton,
  Stack,
} from '@mui/material';

import { useCreateSiteContent } from '@/domains/content/site-content/hooks/useCreateSiteContent';
import { useUpdateSiteContent } from '@/domains/content/site-content/hooks/useUpdateSiteContent';
import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { useSiteContent } from '@/domains/content/site-content/hooks/useSiteContent';
import {
  editDefaultValues,
  getEditSchema,
  getModalSchema,
  modalDefaultValues,
  type EditFormValues,
  type ModalFormValues,
} from '@/pages/content/site-content/schema';

// ----------------------------------------------------------------------

interface SiteContentModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const SiteContentModal: FC<SiteContentModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data } = useSiteContent(id);

  const methods = useForm<ModalFormValues | EditFormValues>({
    resolver: zodResolver(id ? (getEditSchema(t) as any) : (getModalSchema(t) as any)),
    defaultValues: id ? editDefaultValues : modalDefaultValues,
  });

  // Keep the form in sync with the current target. Resetting to defaults when
  // there is no id (create mode) — and while an edit row is still loading —
  // prevents a previously opened row's data from lingering in the modal.
  useEffect(() => {
    if (!id) {
      methods.reset(modalDefaultValues);
    } else if (data) {
      methods.reset({
        bodyHtml: data.bodyHtml,
        isPublished: data.isPublished,
        contentKey: data.contentKey,
      });
    } else {
      methods.reset(editDefaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, id]);

  const close = () => {
    methods.reset(id ? editDefaultValues : modalDefaultValues);
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  const { mutateAsync: createAsync, isPending: createLoading } = useCreateSiteContent(() => {
    toast.success(tMessages('content.created'));
    close();
  });
  const { mutateAsync: updateAsync, isPending: updateLoading } = useUpdateSiteContent(() => {
    toast.success(tMessages('content.updated'));
    close();
  });

  const onSubmit = async (values: ModalFormValues | EditFormValues) => {
    try {
      if (id) {
        // Send only the fields the user actually changed; if nothing changed,
        // skip the request entirely and just close the modal.
        const { dirtyFields } = methods.formState;
        if (!dirtyFields.bodyHtml && !dirtyFields.isPublished) {
          close();
          return;
        }
        await updateAsync({
          id,
          ...(dirtyFields.bodyHtml && { bodyHtml: values.bodyHtml }),
          ...(dirtyFields.isPublished && { isPublished: values.isPublished }),
        });
      } else {
        const create = values as ModalFormValues;
        await createAsync({
          contentKey: create.contentKey,
          bodyHtml: create.bodyHtml,
          isPublished: create.isPublished,
        });
      }
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Dialog {...dialogProps} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {id ? t('content.edit-site') : t('content.create-site')}
        <IconButton size="small" onClick={close} edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid
            container
            columnSpacing={2}
            rowSpacing={3}
            sx={{
              py: 1,
            }}
          >
            <Grid size={{ xs: 12, sm: 8 }}>
              <Field.Text
                name="contentKey"
                label={t('content.site.content-key')}
                disabled={!!id}
                placeholder="hero_subtitle"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Field.Switch name="isPublished" label={t('content.is-published')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Field.Editor name="bodyHtml" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={close}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={createLoading || updateLoading}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
