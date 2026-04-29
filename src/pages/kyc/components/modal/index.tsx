import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Grid,
  Dialog,
  Button,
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
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent />
      <DialogActions>
        <Grid container alignItems="center">
          <Grid size={{}}>
            <Button variant="soft" color="error" fullWidth>
              {t('')}
            </Button>
          </Grid>
          <Grid size={{}}>
            <Button variant="soft" color="success" fullWidth>
              {t('')}
            </Button>
          </Grid>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
