import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSiteContent } from 'src/domains/content/site-content/mappers/search-site-contents.mapper';

import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Grid,
  Stack,
  Button,
  Dialog,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useCreateSiteContent } from 'src/domains/content/site-content/hooks/useCreateSiteContent';
import { useUpdateSiteContent } from 'src/domains/content/site-content/hooks/useUpdateSiteContent';

import { Form, Field } from 'src/components/hook-form';

import {
  getEditSchema,
  getModalSchema,
  editDefaultValues,
  modalDefaultValues,
  type EditFormValues,
  type ModalFormValues,
} from '../../schema';

// ----------------------------------------------------------------------

interface SiteContentModalProps extends Omit<DialogProps, 'id'> {
  item: MappedSiteContent | null;
}

export const SiteContentModal: FC<SiteContentModalProps> = ({ item, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const isEditing = Boolean(item);

  const methods = useForm<ModalFormValues | EditFormValues>({
    resolver: zodResolver(isEditing ? (getEditSchema(t) as any) : (getModalSchema(t) as any)),
    defaultValues: isEditing ? editDefaultValues : modalDefaultValues,
  });

  useEffect(() => {
    if (item) {
      methods.reset({
        bodyHtml: item.bodyHtml,
        isPublished: item.isPublished,
      });
    } else {
      methods.reset(modalDefaultValues);
    }
  }, [item, methods]);

  const close = () => {
    methods.reset(isEditing ? editDefaultValues : modalDefaultValues);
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
      if (item) {
        await updateAsync({
          id: item.id,
          bodyHtml: values.bodyHtml,
          isPublished: values.isPublished,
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
        {item ? t('content.edit-site') : t('content.create-site')}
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
                disabled={isEditing}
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
