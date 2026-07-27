import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { X, XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Stack,
  Dialog,
  Button,
  Divider,
  useTheme,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from '@mui/material';

import { fThousandSeparator } from '@/utils/number';
import { fullNameCreator } from '@/utils/format-name';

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
}

export const ApproveModal: FC<ApproveModalProps> = ({ onReject, id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const { data: withdrawalData, isFetching } = useWithdrawal(id);
  const { mutateAsync: approveWithdrawal, isPending } = useApproveWithdrawal(() => {
    closeFormHandler();
    toast.success(m('financial-management.withdrawal.successful-approve'));
  });

  const onSubmit = () => {
    if (!id) return;
    approveWithdrawal(id);
  };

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
        {t('withdraw-confirmation')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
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
          <Can perm={PERM.rejectFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidRejectPatch}>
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
          <Can perm={PERM.approveFiatWithdrawApiV1AdminFiatWithdrawalsFiatWithdrawUuidApprovePatch}>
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
                disabled={isFetching}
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
