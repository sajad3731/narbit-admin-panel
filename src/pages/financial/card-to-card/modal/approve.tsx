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
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { fThousandSeparator } from '@/utils/number';
import { fullNameCreator } from '@/utils/format-name';

import { useTranslate } from '@/locales';
import { useDeposit } from '@/domains/deposits/hooks/useDeposit';
import { useApproveDeposit } from '@/domains/deposits/hooks/useApproveDeposit';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { toast } from '@/components/snackbar';
import { VerticalItem } from '@/components/vertical-item';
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
  const { mutateAsync: approveDeposit, isPending } = useApproveDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.deposit.successful-approve'));
  });

  const onSubmit = () => {
    if (!id) return;
    approveDeposit(id);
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
        {t('deposit-slip-confirmation')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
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
            <Stack
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 1,
                overflow: 'hidden',
                height: 258,
                objectFit: 'cover',
                objectPosition: 'center',
              }}
            >
              {depositData?.receiptFileUrl && (
                <img
                  src={depositData.receiptFileUrl}
                  alt=""
                  style={{
                    height: 258,
                    borderRadius: '8px',
                  }}
                />
              )}
            </Stack>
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
          <Can perm={PERM.rejectFiatDepositApiV1AdminFiatDepositsFiatDepositUuidRejectPatch}>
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
          <Can perm={PERM.approveFiatDepositApiV1AdminFiatDepositsFiatDepositUuidApprovePatch}>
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
