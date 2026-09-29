import type { DialogProps } from '@/components/dialog';
import type { FC } from 'react';

import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { useRejectCryptoDeposit } from '@/domains/crypto/hooks/useRejectCryptoDeposit';

interface RejectModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  /**
   * Where the "back" button leads. Backing out of a rejection is not the same
   * as abandoning the deposit: the admin returns to the details they came from,
   * while the X in the corner still closes the flow outright.
   */
  onBack?: () => void;
}

export const RejectModal: FC<RejectModalProps> = ({ id, onBack, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // The endpoint takes an optional admin note and nothing else — unlike the
  // withdrawal, there is no reason the user gets to read.
  const methods = useForm({ defaultValues: { admin_note: '' } });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  // Without a step to go back to, "back" is the only way out and still closes.
  const backHandler = () => {
    if (!onBack) {
      closeFormHandler();
      return;
    }

    methods.reset();
    onBack();
  };

  // ==================== API CALL ==================== //
  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: rejectDeposit, isPending } = useRejectCryptoDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.crypto-deposit.successful-reject'));
  });

  const onSubmit = ({ admin_note }: { admin_note: string }) => {
    if (!id) return;
    rejectDeposit({ id, admin_note: admin_note || undefined });
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle>{t('reason-for-deposit-rejection')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 3 }}>
          <Field.Text
            fullWidth
            name="admin_note"
            label={`${t('admin-note')} (${t('optional')})`}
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
            <Button type="button" variant="outlined" onClick={backHandler}>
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
