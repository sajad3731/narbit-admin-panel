import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { useForm } from 'react-hook-form';

import { CheckCircle2, X, XCircle } from 'lucide-react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';

import { fThousandSeparator } from '@/utils/number';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { toast } from '@/components/snackbar';
import { VerticalItem } from '@/components/vertical-item';

import { useApproveCryptoWithdrawal } from '@/domains/crypto/hooks/useApproveCryptoWithdrawal';
import { useCryptoWithdrawal } from '@/domains/crypto/hooks/useCryptoWithdrawal';

interface ApproveModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
  onReject: () => void;
}

export const ApproveModal: FC<ApproveModalProps> = ({ onReject, id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');
  const theme = useTheme();

  // The note is the only thing the endpoint accepts alongside the approval, and
  // it is optional — approving without one stays a two-click flow.
  const methods = useForm({ defaultValues: { admin_note: '' } });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset();
  };

  const { data: withdrawal, isFetching } = useCryptoWithdrawal(id);
  const { mutateAsync: approveWithdrawal, isPending } = useApproveCryptoWithdrawal(() => {
    closeFormHandler();
    toast.success(m('financial-management.crypto-withdrawal.successful-approve'));
  });

  const onSubmit = ({ admin_note }: { admin_note: string }) => {
    if (!id) return;
    approveWithdrawal({ id, admin_note: admin_note || undefined });
  };

  // Once on-chain the real cost is known; until then the estimate is all there is.
  const networkFee = withdrawal?.network_actual_fee ?? withdrawal?.network_estimated_fee;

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
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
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
            <VerticalItem title={t('cryptocurrency')} text={withdrawal?.currency_type || '-'} />
            <VerticalItem
              title={t('amount')}
              text={`${withdrawal?.amount || '-'} ${withdrawal?.currency_type ?? ''}`}
            />
            <VerticalItem title={t('network-fee')} text={networkFee || '-'} />
            <VerticalItem
              title={t('value-in-toman')}
              text={`${fThousandSeparator(withdrawal?.value_in_irr || 0)} ${t('toman')}`}
            />
            <VerticalItem
              title={t('destination-address')}
              text={withdrawal?.destination_address || '-'}
            />
            {withdrawal?.destination_tag && (
              <VerticalItem title={t('destination-tag')} text={withdrawal.destination_tag} />
            )}
          </Stack>
          <Field.Text
            fullWidth
            name="admin_note"
            label={`${t('admin-note')} (${t('optional')})`}
            rows={2}
            multiline
          />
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
            <Can perm={PERM.cryptoRejectWithdraw}>
              <Grid size={{ xs: 6 }}>
                <Button
                  type="button"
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
            <Can perm={PERM.cryptoApproveWithdraw}>
              <Grid size={{ xs: 6 }}>
                <Button
                  type="submit"
                  variant="soft"
                  color="success"
                  fullWidth
                  startIcon={
                    !isPending ? <CheckCircle2 color={theme.palette.success.main} /> : undefined
                  }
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
      </Form>
    </Dialog>
  );
};
