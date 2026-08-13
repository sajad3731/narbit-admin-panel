import type { DialogProps } from '@mui/material';
import type { FC } from 'react';
import type { RejectFormValues } from './reject-schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { X } from 'lucide-react';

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

import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { useRejectCryptoWithdrawal } from '@/domains/crypto/hooks/useRejectCryptoWithdrawal';

import { getRejectFormSchema, rejectDefaultValues } from './reject-schema';

interface RejectModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  /**
   * Where the "back" button leads. Backing out of a rejection is not the same
   * as abandoning the withdrawal: the admin returns to the details they came
   * from, while the X in the corner still closes the flow outright.
   */
  onBack?: () => void;
}

export const RejectModal: FC<RejectModalProps> = ({ id, onBack, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // The reason is the only thing the endpoint takes, and it is required — the
  // user is told why their withdrawal was turned down.
  const methods = useForm<RejectFormValues>({
    resolver: zodResolver(getRejectFormSchema(t) as any),
    defaultValues: rejectDefaultValues,
    mode: 'onBlur',
  });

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
  const { mutateAsync: rejectWithdrawal, isPending } = useRejectCryptoWithdrawal(() => {
    closeFormHandler();
    toast.success(m('financial-management.crypto-withdrawal.successful-reject'));
  });

  const onSubmit = ({ rejection_reason }: RejectFormValues) => {
    if (!id) return;
    rejectWithdrawal({ id, rejection_reason });
  };

  return (
    <Dialog {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('reason-for-withdraw-slip-rejection')}
        <IconButton
          aria-label="close"
          onClick={closeFormHandler}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (tm) => tm.palette.grey[500],
          }}
        >
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 3 }}>
          <Field.Text
            fullWidth
            name="rejection_reason"
            label={t('additional-description')}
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
