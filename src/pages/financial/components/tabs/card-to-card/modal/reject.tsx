import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { useRejectDeposit } from '@/domains/deposits/hooks/useRejectDeposit';
import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Field, Form, getSchemaUtils } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

interface RejectModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const RejectModal: FC<RejectModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const methods = useForm({
    resolver: zodResolver(
      z.object({
        description: getSchemaUtils(t).string(),
      })
    ),
    defaultValues: { description: '' },
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  // ==================== API CALL ==================== //
  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: rejectDeposit, isPending } = useRejectDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.deposit.successful-reject'));
  });

  const onSubmit = (values: { description: string }) => {
    if (!id) return;
    rejectDeposit({ id, ...values });
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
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
            <Button type="button" variant="outlined" onClick={closeFormHandler}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              loading={isPending}
              sx={{ minWidth: 'fit-content' }}
            >
              {t('reject')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
