import type { DialogProps } from '@mui/material';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, type FC } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';

import { LoadingSection } from '@/components/loading-section';
import { useAppConfigs } from '@/domains/configs/app/hooks/useAppConfigs';
import { useCreateAppConfigs } from '@/domains/configs/app/hooks/useCreateAppConfigs';
import { defaultValues, getFormSchema, type FormValues } from './schema';

interface CreateAppConfigModalProps extends DialogProps {
  id?: string;
}

export const CreateAppConfigModal: FC<CreateAppConfigModalProps> = ({ id, ...dialogProps }) => {
  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

  // =============== FORM =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(defaultValues);
  };

  const onSubmit = (values: FormValues) => {
    createAppConfigs(values);
  };

  // =============== API CALLS =============== //
  const { data: appConfigs, isFetching: appConfigsLoading } = useAppConfigs(id);
  const { mutateAsync: createAppConfigs, isPending: createAppConfigsLoading } =
    useCreateAppConfigs(closeFormHandler);

  // =============== FILL FORM WITH EXISTED DATA =============== //
  useEffect(() => {
    if (!appConfigs) return;
    methods.reset(appConfigs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appConfigs]);

  // =============== RENDERS =============== //
  return (
    <Dialog {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('create-new-version')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }}>
          <LoadingSection show={appConfigsLoading} />
          <Stack
            direction="column"
            sx={{
              gap: 2,
              py: 3,
            }}
          >
            <Field.Text name="force_update_version" label={t('required-version')} required />
            <Field.Text
              name="force_update_message"
              label={t('required-description')}
              multiline
              rows={3}
            />
            <Field.Text name="optional_update_version" label={t('optional-version')} required />
            <Field.Text
              name="optional_update_message"
              label={t('optional-description')}
              multiline
              rows={3}
            />
            <Field.Text name="update_link" label={t('update-link')} />
            <Field.Text name="website_url" label={t('website-address')} required />
            <Field.Text name="web_version" label={t('web-version')} required />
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
            <Can
              perm={
                id
                  ? PERM.updateAppConfigApiV1AdminAppConfigsAppConfigUuidPut
                  : PERM.createAppConfigApiV1AdminAppConfigsPost
              }
            >
              <Button
                variant="contained"
                type="submit"
                disabled={appConfigsLoading}
                loading={createAppConfigsLoading}
              >
                {t('confirm')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
