import type { FC } from 'react';

import { XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Stack,
  Button,
  Divider,
  useTheme,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { fThousandSeparator } from '@/utils/number';
import { fullNameCreator } from '@/utils/string';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { toast } from '@/components/snackbar';
import { VerticalItem } from '@/components/vertical-item';
import { LoadingSection } from '@/components/loading-section';
import { useWithdrawal } from '@/domains/withdrawal/hooks/useWithdrawal';
import { useApproveWithdrawal } from '@/domains/withdrawal/hooks/useApproveWithdrawals';

interface ApproveModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onReject: () => void;
  openManualFiatWithdrawModal: () => void;
}

export const ApproveModal: FC<ApproveModalProps> = ({
  onReject,
  openManualFiatWithdrawModal,
  id,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const { data: withdrawalData, isFetching } = useWithdrawal(id);
  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: approveWithdrawal, isPending } = useApproveWithdrawal(() => {
    closeFormHandler();
    toast.success(m('financial-management.withdrawal.successful-approve'));
  });

  const onSubmit = () => {
    if (!id) return;
    approveWithdrawal(id);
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
        {t('withdraw-confirmation')}
      </DialogTitle>
      <DialogContent sx={{ position: 'relative' }} className="ss02">
        <LoadingSection show={isFetching} />
        <Typography>{t('withdrawal-confirmation-message')}</Typography>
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
            text={fullNameCreator(withdrawalData?.user.first_name, withdrawalData?.user.last_name)}
          />
          <VerticalItem
            title={t('sheba-number')}
            text={withdrawalData?.userBankAccount.sheba_number || '-'}
          />
          <VerticalItem
            title={t('amount')}
            text={`${fThousandSeparator(withdrawalData?.amount || 0)} ${t('toman')}`}
          />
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
          <Can perm={PERM.fiatCompleteManualFiatWithdraw}>
            <Grid size={{ xs: 4 }}>
              <Button
                variant="outlined"
                fullWidth
                onClick={openManualFiatWithdrawModal}
                size="large"
                disabled={isFetching}
              >
                {t('manual-submit')}
              </Button>
            </Grid>
          </Can>
          <Can perm={PERM.fiatRejectFiatWithdraw}>
            <Grid size={{ xs: 4 }}>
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
          <Can perm={PERM.fiatApproveFiatWithdraw}>
            <Grid size={{ xs: 4 }}>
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
                // Nothing to approve until the request has loaded — never sign off
                // on a withdrawal the admin hasn't seen.
                disabled={isFetching || !withdrawalData}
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
