import { useTranslate } from '@/locales';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import type { FC } from 'react';

import { Dialog } from '@/components/dialog';

import type { ConfirmDialogProps } from './types';

// ----------------------------------------------------------------------

export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  title,
  action,
  content,
  onClose,
  cancelLabel,
  ...other
}) => {
  const { t } = useTranslate();

  return (
    <Dialog fullWidth maxWidth="xs" open={open} onClose={onClose} {...other}>
      <DialogTitle sx={{ pb: 2 }}>{title}</DialogTitle>

      {content && <DialogContent sx={{ typography: 'body2' }}>{content}</DialogContent>}

      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={onClose}>
          {cancelLabel ?? t('cancel')}
        </Button>
        {action}
      </DialogActions>
    </Dialog>
  );
};
