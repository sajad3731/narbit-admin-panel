import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { Box, XCircle, ArrowLeft } from 'lucide-react';

import {
  Stack,
  Dialog,
  Divider,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface TradeDetailsModalProps extends DialogProps {}

export const TradeDetailsModal: FC<TradeDetailsModalProps> = ({ ...props }) => {
  const { t } = useTranslate('common');

  return (
    <Dialog {...props} slotProps={{ paper: { sx: { minWidth: { sm: 375 } } } }}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {t('buy-', { currency: 'تتر' })}
        <IconButton
          aria-label="close"
          onClick={(e) => {
            if (!props.onClose) return;
            props.onClose(e, 'escapeKeyDown');
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <XCircle />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack direction="row" alignItems="center" columnGap={1} position="relative">
          <Stack
            direction="column"
            alignItems="center"
            justifyContent="center"
            flexGrow={1}
            p={2}
            rowGap={1}
            borderRadius={2}
            bgcolor={({ palette }) => palette.background.default}
          >
            <Box>image</Box>
            <Typography variant="body2">متن</Typography>
            <Typography variant="caption">نوع معامله</Typography>
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            borderRadius="50%"
            width={32}
            height={32}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%,-50%)',
              zIndex: 100,
              bgcolor: '#F4F4F5',
            }}
          >
            <ArrowLeft color="#71717A" size={15} />
          </Stack>
          <Stack
            direction="column"
            alignItems="center"
            justifyContent="center"
            flexGrow={1}
            p={2}
            rowGap={1}
            borderRadius={2}
            bgcolor={({ palette }) => palette.background.default}
          >
            <Box>image</Box>
            <Typography variant="body2">متن</Typography>
            <Typography variant="caption">نوع معامله</Typography>
          </Stack>
        </Stack>
        <Stack direction="column" divider={<Divider />} mt={2} rowGap={1}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('payment-currency')}</Typography>
            <Typography variant="caption">payment-currency</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('payment-amount')}</Typography>
            <Typography variant="caption">payment-amount</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('unit-price')}</Typography>
            <Typography variant="caption">unit-price</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('transaction-type')}</Typography>
            <Typography variant="caption">transaction-type</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('date')}</Typography>
            <Typography variant="caption">date</Typography>
          </Stack>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption">{t('fee')}</Typography>
            <Typography variant="caption">fee</Typography>
          </Stack>
        </Stack>
        <br />
      </DialogContent>
    </Dialog>
  );
};
