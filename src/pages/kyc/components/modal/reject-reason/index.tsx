import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, XCircle, CheckCircle2 } from 'lucide-react';

import {
  Grid,
  Dialog,
  Button,
  useTheme,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAssessCommitment } from 'src/domains/kyc/hooks/useAssessCommitment';
import { useAssessNationalCard } from 'src/domains/kyc/hooks/useAssessNationalCard';

import { Form } from 'src/components/hook-form';

import { defaultValues, type FormValues, validationSchema } from './schema';

interface KycRejectModalProps extends DialogProps {
  label?: string | null;
  onConfirm: () => void;
  onReject: () => void;
  data?: MappedSearchKyc | null;
  id?: string;
}

export const KycRejectModal: FC<KycRejectModalProps> = ({
  label,
  onConfirm,
  onReject,
  data,
  id,
  ...props
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const methods = useForm<FormValues>({
    resolver: zodResolver(validationSchema),
    defaultValues,
  });

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
    methods.reset();
  };

  // ==================== API CALL ==================== //
  const { mutateAsync: assessNationalCard, isPending: assessNationalCardLoading } =
    useAssessNationalCard();
  const { mutateAsync: assessCommitment, isPending: assessCommitmentLoading } =
    useAssessCommitment();

  const onSubmit = async (values: FormValues) => {
    if (!data?.id) return;

    try {
      if (data?.nationalCardStatus !== 'APPROVED') {
        // Approve national card
        await assessNationalCard({
          id: data.id,
          assessType: 'REJECTED',
          ...values,
        });
      } else {
        // Approve commitment
        await assessCommitment({
          id: data.id,
          assessType: 'REJECTED',
          ...values,
        });
      }
      onConfirm();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Dialog {...props} slotProps={{ paper: { sx: { minWidth: { sm: 375 } } } }}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {label}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (tm) => tm.palette.grey[500],
          }}
        >
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 3 }} />
        <DialogActions>
          <Grid container alignItems="center" spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button
                type="button"
                variant="soft"
                color="error"
                fullWidth
                startIcon={<XCircle color={theme.palette.error.main} />}
                onClick={onReject}
              >
                {t('cancel')}
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button
                type="submit"
                variant="soft"
                color="success"
                fullWidth
                startIcon={<CheckCircle2 color={theme.palette.success.main} />}
                loading={assessNationalCardLoading || assessCommitmentLoading}
              >
                {t('confirm')}
              </Button>
            </Grid>
          </Grid>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
