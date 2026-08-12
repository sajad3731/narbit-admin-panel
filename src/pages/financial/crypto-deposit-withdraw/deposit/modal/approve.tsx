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
  Grid,
  IconButton,
  Typography,
  useTheme,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { toast } from '@/components/snackbar';

import { useApproveCryptoDeposit } from '@/domains/crypto/hooks/useApproveCryptoDeposit';
import { useCryptoDeposit } from '@/domains/crypto/hooks/useCryptoDeposit';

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

  // Only for the loading state — the details behind this dialog carry the rest.
  const { isFetching } = useCryptoDeposit(id);
  const { mutateAsync: approveDeposit, isPending } = useApproveCryptoDeposit(() => {
    closeFormHandler();
    toast.success(m('financial-management.crypto-deposit.successful-approve'));
  });

  const onSubmit = ({ admin_note }: { admin_note: string }) => {
    if (!id) return;
    approveDeposit({ id, admin_note: admin_note || undefined });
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
        {t('deposit-confirmation')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }} className="ss02">
          <LoadingSection show={isFetching} />
          {/* The details the admin is signing off are on the dialog behind this
              one — all this step adds is the note that goes with the approval. */}
          <Typography sx={{ pb: 2 }}>{t('deposit-confirmation-message')}</Typography>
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
            <Can perm={PERM.cryptoRejectDeposit}>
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
            <Can perm={PERM.cryptoApproveDeposit}>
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
