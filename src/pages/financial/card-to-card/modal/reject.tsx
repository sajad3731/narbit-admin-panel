import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useRejectDeposit } from 'src/domains/deposits/hooks/useRejectDeposit';
import { useTranslate } from 'src/locales';

import { Field, Form, getSchemaUtils } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';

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
  const { mutateAsync: rejectDeposit, isPending } = useRejectDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.deposit.successful-reject'));
  });

  const onSubmit = (values: { description: string }) => {
    if (!id) return;
    rejectDeposit({ id, ...values });
  };

  return (
    <Dialog {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('reason-for-deposit-slip-rejection')}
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
