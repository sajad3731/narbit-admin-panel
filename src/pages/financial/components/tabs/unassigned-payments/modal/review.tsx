import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';
import type { FC } from 'react';

import { CircleUserRound, RotateCcw } from 'lucide-react';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { fThousandSeparator } from '@/utils/number';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { VerticalItem } from '@/components/vertical-item';

// ----------------------------------------------------------------------

interface ReviewModalProps {
  row: MappedIdentifiedDeposit | null;
  onClose: () => void;
  /** Absent when the role cannot complete a refund. */
  onRefund?: () => void;
  /** Absent when the role cannot complete an assignment. */
  onAssign?: () => void;
}

export const ReviewModal: FC<ReviewModalProps> = ({ row, onClose, onRefund, onAssign }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery((tm) => tm.breakpoints.down('sm'));

  return (
    <Dialog
      open={Boolean(row)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('deposit-slip-confirmation')}</DialogTitle>
      <DialogContent className="ss02">
        <Stack direction="column" divider={<Divider flexItem />} sx={{ gap: 3, py: 2 }}>
          <VerticalItem
            title={t('full-name')}
            text={row?.source_account_holder_name || t('unassigned-payment.no-name')}
          />
          <VerticalItem title={t('sheba-number')} text={row?.source_iban || '-'} />
          <VerticalItem
            title={t('amount')}
            text={`${fThousandSeparator(row?.amount || 0)} ${t('toman')}`}
          />
          <VerticalItem title={t('tracking-code')} text={row?.bank_reference_number || '-'} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Grid container spacing={1.5} sx={{ alignItems: 'center', width: '100%' }}>
          {onRefund && (
            <Grid size={{ xs: onAssign ? 6 : 12 }}>
              <Button
                variant="soft"
                color="error"
                fullWidth
                size="large"
                startIcon={isMobile ? undefined : <RotateCcw color={theme.palette.error.main} />}
                onClick={onRefund}
              >
                {t('unassigned-payment.refund')}
              </Button>
            </Grid>
          )}
          {onAssign && (
            <Grid size={{ xs: onRefund ? 6 : 12 }}>
              <Button
                variant="soft"
                color="success"
                fullWidth
                size="large"
                startIcon={
                  isMobile ? undefined : <CircleUserRound color={theme.palette.success.main} />
                }
                onClick={onAssign}
              >
                {t('unassigned-payment.connect-to-account')}
              </Button>
            </Grid>
          )}
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
