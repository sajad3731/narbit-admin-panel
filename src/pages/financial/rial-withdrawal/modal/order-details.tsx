import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSearchWithdrawals } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { X } from 'lucide-react';

import {
  Box,
  Stack,
  Dialog,
  Button,
  Divider,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { VerticalItem } from 'src/components/vertical-item';

interface OrderDetailsModalProps extends Omit<DialogProps, 'id'> {
  data?: MappedSearchWithdrawals | null;
}

export const OrderDetailsModal: FC<OrderDetailsModalProps> = ({ data, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const handleCloseModal = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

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
        <IconButton onClick={handleCloseModal} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack direction="column" divider={<Divider flexItem />} gap={4} py={2}>
          <VerticalItem title={t('bank')} text="" />
          <VerticalItem title={t('sheba-number')} text="" />
          <VerticalItem title={t('amount')} text={`${fThousandSeparator(0)} ${t('toman')}`} />
          <VerticalItem title={t('uuid')} text="" />
          <VerticalItem title={t('tracking-code')} text="" />
          <VerticalItem title={t('description')} text="" />
          <Stack direction="column" gap={1}>
            <Typography variant="subtitle1">{t('deposit-slip-image')}</Typography>
            <Box borderRadius={1} overflow="hidden">
              {/* <img src={} alt="" style={{ width: '100%', height: '100%', borderRadius: '8px' }} /> */}
            </Box>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" gap={2} alignItems="center" justifyContent="end">
          <Button variant="outlined" onClick={handleCloseModal}>
            {t('cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={onSubmit}
            // loading={assessNationalCardLoading || assessCommitmentLoading}
          >
            {t('confirm')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
