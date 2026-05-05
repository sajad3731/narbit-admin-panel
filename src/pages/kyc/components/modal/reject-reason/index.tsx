import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAssessCommitment } from 'src/domains/kyc/hooks/useAssessCommitment';
import { useAssessNationalCard } from 'src/domains/kyc/hooks/useAssessNationalCard';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { defaultValues, type FormValues, validationSchema } from './schema';

interface KycRejectModalProps extends DialogProps {
  onConfirm: () => void;
  onReject: () => void;
  data: MappedSearchKyc & {
    label?: string | null;
  };
}

export const KycRejectModal: FC<KycRejectModalProps> = ({
  onConfirm,
  onReject,
  data,
  ...props
}) => {
  const { t } = useTranslate('common');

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
        toast.success(t('kyc-national-card-rejected-success'));
      } else {
        // Approve commitment
        await assessCommitment({
          id: data.id,
          assessType: 'REJECTED',
          ...values,
        });
        toast.success(t('kyc-commitment-rejected-success'));
      }
      onConfirm();
    } catch (error) {
      console.error(error);
      toast.error(t('request-failed'));
    }
  };

  return (
    <Dialog {...props}>
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {data.label}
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
        <DialogContent sx={{ p: 3 }}>
          <Field.Select
            fullWidth
            name="reason"
            label={t('select-reason')}
            slotProps={{
              select: { native: true },
            }}
            sx={{ mb: 3 }}
          >
            <option value="" style={{ display: 'none' }} />
            {/* {REJECT_REASONS.map((item, index) => (
              <option key={`kyc_national_card_status_${index}`} value={item.value}>
                {t(item.label)}
              </option>
            ))} */}
          </Field.Select>
          <Field.Text
            fullWidth
            name="description"
            label={t('additional-information')}
            rows={3}
            multiline
          />
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="end"
            spacing={1.5}
            width="100%"
          >
            <Button type="button" variant="outlined" onClick={onReject}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              loading={assessNationalCardLoading || assessCommitmentLoading}
              sx={{ minWidth: 'fit-content' }}
            >
              {t('authentication-rejection')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
