import type { FC } from 'react';
import type { DialogProps } from '@/components/dialog';
import type { FormValues } from '../../schema';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Button, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Form, Field } from '@/components/hook-form';

import { defaultValues, getFormSchema } from '../../schema';

interface RejectModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const RejectModal: FC<RejectModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  const modalCloseHandler = (e: any) => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose(e, 'escapeKeyDown');
    methods.reset();
  };

  // ==================== API CALL ==================== //

  const onSubmit = async (values: FormValues) => {};

  return (
    <Dialog {...dialogProps} onClose={modalCloseHandler}>
      <DialogTitle>{t('reason-for-deposit-slip-rejection')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 3 }}>
          <Field.Text
            fullWidth
            name="description"
            label={t('additional-information')}
            rows={3}
            multiline
          />
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
              justifyContent: 'end',
              width: '100%',
            }}
          >
            <Button type="button" variant="outlined" onClick={modalCloseHandler}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              // loading={assessNationalCardLoading || assessCommitmentLoading}
              sx={{ minWidth: 'fit-content' }}
            >
              {t('authentication-rejection')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
