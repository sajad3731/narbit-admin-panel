import type { FC } from 'react';
import type { DialogProps } from '@/components/dialog';

import z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Button, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { toast } from '@/components/snackbar';
import { Form, Field, getSchemaUtils } from '@/components/hook-form';
import { useRejectWithdrawal } from '@/domains/withdrawal/hooks/useRejectWithdrawals';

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
  const { mutate: rejectWithdraw, isPending } = useRejectWithdrawal(() => {
    closeFormHandler();
    toast.success(m('financial-management.withdrawal.successful-reject'));
  });

  const onSubmit = (values: { description: string }) => {
    if (!id) return;
    rejectWithdraw({ id, ...values });
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle>{t('reason-for-withdraw-slip-rejection')}</DialogTitle>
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
