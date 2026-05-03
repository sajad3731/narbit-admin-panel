import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Dialog,
  Button,
  useTheme,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { defaultValues, type FormValues, validationSchema } from './schema';

interface TradeDetailsModalProps extends DialogProps {}

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({ ...props }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const methods = useForm<FormValues>({
    resolver: zodResolver(validationSchema),
    defaultValues,
  });

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
    methods.reset();
  };

  return (
    <Dialog {...props} slotProps={{ paper: { sx: { minWidth: { sm: 375 } } } }}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {t('')}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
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
      <DialogContent />
      <DialogActions>
        <Grid container alignItems="center" spacing={1.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              variant="soft"
              color="error"
              fullWidth
              startIcon={<XCircle color={theme.palette.error.main} />}
            >
              {t('cancel')}
            </Button>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Button
              variant="soft"
              color="success"
              fullWidth
              startIcon={<CheckCircle2 color={theme.palette.success.main} />}
            >
              {t('confirm')}
            </Button>
          </Grid>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
