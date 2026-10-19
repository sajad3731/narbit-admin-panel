import type { FC } from 'react';

import { useState } from 'react';
import { toast } from 'sonner';

import { Button, Stack, TextField, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { useCancelOtcLimitOrder } from '@/domains/otc/hooks/useCancelOtcLimitOrder';

import { ConfirmDialog } from '@/components/confirm-dialog';

// ----------------------------------------------------------------------

interface CancelLimitOrderDialogProps {
  open: boolean;
  otcTradeUuid: string;
  onClose: () => void;
}

export const CancelLimitOrderDialog: FC<CancelLimitOrderDialogProps> = ({
  open,
  otcTradeUuid,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const [reason, setReason] = useState('');

  const { mutateAsync, isPending } = useCancelOtcLimitOrder();

  const handleClose = () => {
    setReason('');
    onClose();
  };

  const handleConfirm = async () => {
    try {
      await mutateAsync({ otcTradeUuid, data: { reason: reason.trim() || null } });
      toast.success(t('otc-cancel-success'));
      handleClose();
    } catch (error) {
      // global toast handled by axios interceptor for 4xx/5xx
      console.error(error);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={handleClose}
      title={t('otc-cancel-title')}
      content={
        <Stack sx={{ rowGap: 2 }}>
          <Typography variant="body2">{t('otc-cancel-confirm')}</Typography>
          <TextField
            fullWidth
            multiline
            minRows={2}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            label={t('otc-cancel-reason-optional')}
          />
        </Stack>
      }
      action={
        <Button variant="contained" color="error" loading={isPending} onClick={handleConfirm}>
          {t('otc-cancel-title')}
        </Button>
      }
    />
  );
};
