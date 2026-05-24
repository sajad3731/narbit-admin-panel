import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X } from 'lucide-react';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

interface ConfirmModalProps extends Omit<DialogProps, 'title'> {
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmColor?: 'primary' | 'error' | 'warning';
  loading?: boolean;
  onConfirm: () => void;
}

export const ConfirmModal: FC<ConfirmModalProps> = ({
  title,
  description,
  confirmLabel,
  confirmColor = 'error',
  loading,
  onConfirm,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const closeFormHandler = () => {
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  return (
    <Dialog {...dialogProps} fullWidth maxWidth="xs">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {description && <Typography variant="body2">{description}</Typography>}
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" onClick={closeFormHandler}>
            {t('cancel')}
          </Button>
          <Button variant="contained" color={confirmColor} onClick={onConfirm} loading={loading}>
            {confirmLabel ?? t('confirm')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
