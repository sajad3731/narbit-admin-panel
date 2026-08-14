import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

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

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

interface FormStepProps extends Omit<DialogProps, 'id'> {
  onCancel: () => void;
  onSubmit: () => void;
}

/**
 * Second step of the manual flow: what the admin actually sent. The form itself
 * lives in the flow container so the values survive the confirmation step.
 */
export const FormStep: FC<FormStepProps> = ({ onCancel, onSubmit, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('manual-withdraw-submit')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent className="ss02">
        <Stack direction="column" sx={{ gap: 2.5, py: 1 }}>
          <Field.Text
            fullWidth
            name="manual_source_address"
            label={t('source-wallet-address')}
            dir="ltr"
          />
          <Field.DateTimePicker name="manual_sent_at" label={t('deposit-date')} />
          <Field.Text
            fullWidth
            name="manual_transaction_hash"
            label={t('transaction-hash')}
            dir="ltr"
          />
          <Field.Text
            fullWidth
            name="manual_transaction_link"
            label={`${t('transaction-link')} (${t('optional')})`}
            dir="ltr"
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'end' }}>
          <Button variant="outlined" color="inherit" onClick={onCancel}>
            {t('cancel')}
          </Button>
          <Button variant="contained" onClick={onSubmit}>
            {t('submit')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
