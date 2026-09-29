import type { FC } from 'react';

import { XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Stack,
  Button,
  Divider,
  useTheme,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { fThousandSeparator } from '@/utils/number';
import { fullNameCreator } from '@/utils/string';

import { useTranslate } from '@/locales';
import { useDeposit } from '@/domains/deposits/hooks/useDeposit';
import { useApproveDeposit } from '@/domains/deposits/hooks/useApproveDeposit';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { toast } from '@/components/snackbar';
import { VerticalItem } from '@/components/vertical-item';
import { ImageViewer } from '@/components/image-viewer';
import { LoadingSection } from '@/components/loading-section';

interface ApproveModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onReject: () => void;
}

export const ApproveModal: FC<ApproveModalProps> = ({ onReject, id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const { data: depositData, isFetching } = useDeposit(id);
  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: approveDeposit, isPending } = useApproveDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.deposit.successful-approve'));
  });

  const onSubmit = () => {
    if (!id) return;
    approveDeposit(id);
  };

  return (
    <Dialog {...dialogProps} onClose={closeFormHandler}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('deposit-slip-confirmation')}
      </DialogTitle>
      <DialogContent sx={{ position: 'relative' }} className="ss02">
        <LoadingSection show={isFetching} />
        <Stack
          direction="column"
          divider={<Divider flexItem />}
          sx={{
            gap: 3,
            py: 2,
          }}
        >
          <VerticalItem
            title={t('full-name')}
            text={fullNameCreator(depositData?.user.first_name, depositData?.user.last_name)}
          />
          <VerticalItem
            title={t('sheba-number')}
            text={depositData?.userBankAccount.sheba_number || '-'}
          />
          <VerticalItem
            title={t('amount')}
            text={`${fThousandSeparator(depositData?.amount || 0)} ${t('toman')}`}
          />
          <VerticalItem
            title={t('tracking-code')}
            text={depositData?.paymentServiceTransactionId || '-'}
          />
          <Stack
            direction="column"
            sx={{
              gap: 1,
            }}
          >
            <Typography variant="subtitle1">{t('deposit-slip-image')}</Typography>
            <ImageViewer src={depositData?.receiptFileUrl} title={t('deposit-slip-image')} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Grid
          container
          spacing={1.5}
          sx={{
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Can perm={PERM.fiatRejectFiatDeposit}>
            <Grid size={{ xs: 6 }}>
              <Button
                variant="soft"
                color="error"
                fullWidth
                startIcon={<XCircle color={theme.palette.error.main} />}
                onClick={onReject}
                size="large"
                disabled={isFetching}
              >
                {t('reject')}
              </Button>
            </Grid>
          </Can>
          <Can perm={PERM.fiatApproveFiatDeposit}>
            <Grid size={{ xs: 6 }}>
              <Button
                variant="soft"
                color="success"
                fullWidth
                startIcon={
                  !isPending ? <CheckCircle2 color={theme.palette.success.main} /> : undefined
                }
                onClick={onSubmit}
                loading={isPending}
                size="large"
                // Nothing to approve until the slip has loaded — never sign off on
                // a deposit the admin hasn't seen.
                disabled={isFetching || !depositData}
              >
                {t('confirm')}
              </Button>
            </Grid>
          </Can>
        </Grid>
      </DialogActions>
    </Dialog>
  );
};
