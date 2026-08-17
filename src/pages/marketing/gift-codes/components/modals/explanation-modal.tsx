import type { DialogProps } from '@/components/dialog';
import { Dialog } from '@/components/dialog';
import { useTranslate } from '@/locales';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import type { FC } from 'react';

interface ExplanationModalProps extends DialogProps {}

export const ExplanationModal: FC<ExplanationModalProps> = ({ ...props }) => {
  const { t } = useTranslate();

  return (
    <Dialog {...props}>
      <DialogTitle>{t('gift-code-section-explanation')}</DialogTitle>
      <DialogContent>
        <DialogContentText> {t('gift-code-explanation')}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={(e) => {
            if (!props?.onClose) return;
            props.onClose(e, 'closeButtonClick');
          }}
        >
          {t('close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
