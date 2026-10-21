import type { FC } from 'react';
import type { RefundFormValues } from '../schema';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Button,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { useRefundIdentifiedDeposit } from '@/domains/identified-deposits/hooks/useRefundIdentifiedDeposit';

import { Dialog } from '@/components/dialog';
import { toast } from '@/components/snackbar';
import { Form, Field } from '@/components/hook-form';

import { getRefundSchema, refundDefaults } from '../schema';

// ----------------------------------------------------------------------

interface RefundModalProps {
  row: MappedIdentifiedDeposit | null;
  onClose: () => void;
  onBack: () => void;
}

export const RefundModal: FC<RefundModalProps> = ({ row, onClose, onBack }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const formSchema = useMemo(() => getRefundSchema(t), [t]);

  const methods = useForm<RefundFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: refundDefaults,
  });

  const open = Boolean(row);

  // Start fresh on every open so nothing lingers after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(refundDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: refund, isPending } = useRefundIdentifiedDeposit();

  const onSubmit = (values: RefundFormValues) => {
    if (!row) return;
    // No `amount`: the deposit goes back whole.
    refund(
      { id: row.id, reason: values.reason.trim() },
      {
        onSuccess: () => {
          toast.success(m('financial-management.unassigned-payment.successful-refund'));
          onClose();
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('unassigned-payment.refund')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack direction="column" sx={{ gap: 3, pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('unassigned-payment.refund-confirm-text')}
            </Typography>
            <Field.Text
              fullWidth
              name="reason"
              label={t('unassigned-payment.refund-reason')}
              rows={3}
              multiline
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', justifyContent: 'end', width: '100%' }}
          >
            <Button type="button" variant="outlined" onClick={onBack} disabled={isPending}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              loading={isPending}
              sx={{ minWidth: 'fit-content' }}
            >
              {t('unassigned-payment.confirm-refund')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
