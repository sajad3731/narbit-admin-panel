import type { FC } from 'react';

import { useState } from 'react';

import { Button, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface ReasonDialogProps {
  open: boolean;
  title: string;
  /** Says who reads the reason, so the operator words it accordingly. */
  label: string;
  helperText?: string;
  confirmLabel: string;
  color?: 'primary' | 'error' | 'warning';
  loading: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

/** Reject, void and reveal all take a required reason and nothing else. */
export const ReasonDialog: FC<ReasonDialogProps> = ({
  open,
  title,
  label,
  helperText,
  confirmLabel,
  color = 'primary',
  loading,
  onConfirm,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const [reason, setReason] = useState('');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      // A reason typed for one row must not reappear on the next.
      slotProps={{ transition: { onExited: () => setReason('') } }}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          required
          autoComplete="off"
          sx={{ mt: 1 }}
          label={label}
          helperText={helperText}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          {t('gift-card.actions.cancel')}
        </Button>
        <Button
          variant="contained"
          color={color}
          loading={loading}
          disabled={!reason.trim()}
          onClick={() => onConfirm(reason.trim())}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
