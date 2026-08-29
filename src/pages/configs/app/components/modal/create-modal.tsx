import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { LoadingSection } from '@/components/loading-section';
import { useAppConfigs } from '@/domains/configs/app/hooks/useAppConfigs';
import { useCreateAppConfigs } from '@/domains/configs/app/hooks/useCreateAppConfigs';
import { nullsToEmptyStrings } from '@/utils/object';
import { defaultValues, getFormSchema, type FormValues } from './schema';

interface CreateAppConfigModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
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
    // Editing reuses the create API. The form is reset() with the loaded data,
    // so `isDirty` tells us whether the user actually changed anything — skip
    // the call entirely when editing without changes.
    if (id && !methods.formState.isDirty) {
      closeFormHandler();
      return;
    }
    createAppConfigs(values);
  };

  // =============== API CALLS =============== //
  const { data: appConfigs, isFetching: appConfigsLoading } = useAppConfigs(id);
  const { mutateAsync: createAppConfigs, isPending: createAppConfigsLoading } =
    useCreateAppConfigs(closeFormHandler);

  // =============== FILL FORM WITH EXISTED DATA =============== //
  // Keyed on `open` because the modal stays mounted: reopening the same row
  // doesn't change `id`/`appConfigs`, so without this the form would keep the
  // empty state left behind by the cancel handler's reset.
  useEffect(() => {
    if (!dialogProps.open) return;
    // Optional fields come back as `null` from the API, but the inputs are
    // controlled — coerce nulls to '' so React doesn't warn on null values.
    const values = id && appConfigs ? nullsToEmptyStrings(appConfigs) : defaultValues;
    methods.reset({ ...values, file: null } as FormValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open, appConfigs, id]);

  // =============== RENDERS =============== //
  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {id ? t('edit-version') : t('create-new-version')}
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
            <Field.Upload
              name="file"
              accept={{
                'application/vnd.android.package-archive': ['.apk'],
                'application/x-authorware-bin': ['.aab'],
                'application/octet-stream': ['.ipa'],
                'application/x-msdownload': ['.exe'],
                'application/x-apple-diskimage': ['.dmg'],
              }}
            />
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
            <Button
              variant="contained"
              type="submit"
              disabled={appConfigsLoading || (Boolean(id) && !methods.formState.isDirty)}
              loading={createAppConfigsLoading}
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
