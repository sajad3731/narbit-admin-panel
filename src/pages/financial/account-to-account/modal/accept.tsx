import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X, XCircle, CheckCircle2 } from 'lucide-react';

import {
  Box,
  Grid,
  Stack,
  Dialog,
  Button,
  Divider,
  useTheme,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { VerticalItem } from 'src/components/vertical-item';

interface AcceptModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onReject: () => void;
}

export const AcceptModal: FC<AcceptModalProps> = ({ onReject, id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  // const onReject = () => {};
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
        <Stack direction="column" divider={<Divider flexItem />} gap={6} py={3}>
          <VerticalItem title={t('full-name')} text="" />
          <VerticalItem title={t('sheba-number')} text="" />
          <VerticalItem title={t('amount')} text={`${fThousandSeparator(0)} ${t('toman')}`} />
          <VerticalItem title={t('tracking-code')} text="" />
          <Stack direction="column" gap={1}>
            <Typography variant="subtitle1">{t('deposit-slip-image')}</Typography>
            <Box borderRadius={1} overflow="hidden">
              {/* <img src={} alt="" style={{ width: '100%', height: '100%', borderRadius: '8px' }} /> */}
            </Box>
          </Stack>
        </Stack>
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
