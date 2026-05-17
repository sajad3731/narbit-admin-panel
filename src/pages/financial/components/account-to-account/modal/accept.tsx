import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X, XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Dialog,
  Button,
  useTheme,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface AcceptModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const AcceptModal: FC<AcceptModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const onReject = () => {};
  const onSubmit = () => {};

  return (
    <Dialog {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('deposit-slip-confirmation')}
        <IconButton onClick={closeForm} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Typography />
      </DialogContent>
      <DialogActions>
        <Grid container alignItems="center" spacing={1.5} width="100%">
          <Grid size={{ xs: 6 }}>
            <Button
              variant="soft"
              color="error"
              fullWidth
              startIcon={<XCircle color={theme.palette.error.main} />}
              onClick={onReject}
              size="large"
            >
              {t('reject')}
            </Button>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Button
              variant="soft"
              color="success"
              fullWidth
              startIcon={<CheckCircle2 color={theme.palette.success.main} />}
              // startIcon={
              //   !assessNationalCardLoading && !assessCommitmentLoading ? (
              //     <CheckCircle2 color={theme.palette.success.main} />
              //   ) : undefined
              // }
              onClick={onSubmit}
              // loading={assessNationalCardLoading || assessCommitmentLoading}
              size="large"
            >
              {t('confirm')}
            </Button>
          </Grid>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
