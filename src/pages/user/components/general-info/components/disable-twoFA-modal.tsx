import type { DialogProps } from '@mui/material';
import type { MappedUser } from 'src/domains/user/mappers/user.mapper';
import type { MappedDisableTwoFA_Input } from 'src/domains/user/mappers/disable-two-fa.mapper';

import { useForm } from 'react-hook-form';
import { type FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useDisableTwoFA } from 'src/domains/user/hooks/useDisableTwoFA';

import { Form, Field } from 'src/components/hook-form';

import { getDisableTwoFAFormSchema, disableTwoFA_DefaultValues } from './schema';

interface DisableTwoFAModalProps extends DialogProps {
  userId: string;
  userLevel?: MappedUser['level'] | null;
}

export const DisableTwoFAModal: FC<DisableTwoFAModalProps> = ({ userId, userLevel, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<MappedDisableTwoFA_Input>({
    resolver: zodResolver(getDisableTwoFAFormSchema(t)),
    defaultValues: disableTwoFA_DefaultValues,
  });

  useEffect(() => {
    if (!userId || methods.watch('id')) return;
    methods.setValue('id', userId);
  }, [methods, userId]);

  const closeForm = () => {
    if (!props.onClose) return;
    props.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  const { mutate: disableTwoFA, isPending: disableTwoFA_Loading } = useDisableTwoFA(closeForm);

  const onSubmit = (values: MappedDisableTwoFA_Input) => {
    disableTwoFA(values);
  };

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: { sx: { minWidth: { sm: 480 } } },
      }}
    >
      <DialogTitle>{t('modal.title.2fa-deactivation')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ paddingTop: '10px !important' }}>
          <DialogContentText component="div" variant="caption" sx={{ mb: 2 }}>
            {t('modal.warning-text.disable-2fa')}
          </DialogContentText>
          <Stack
            direction="column"
            sx={{
              rowGap: 2,
            }}
          >
            <Field.Text required name="desc" label={t('description')} rows={3} multiline />
            <Field.Upload
              sx={{
                width: '100%',
                height: 106,
              }}
              onDelete={() => methods.resetField('file')}
              name="file"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'end',
              gap: 1.5,
            }}
          >
            <Button type="button" variant="outlined" onClick={closeForm}>
              {t('cancel')}
            </Button>
            <Button type="submit" loading={disableTwoFA_Loading} variant="contained">
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
