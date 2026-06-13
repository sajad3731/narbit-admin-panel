import type { DialogProps } from '@mui/material';
import type { KYCAssessRejectionReasonMeta } from 'src/api/generated/api';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import { X } from 'lucide-react';
import { useMemo, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAssessCommitment } from 'src/domains/kyc/hooks/useAssessCommitment';
import { useRejectionReasons } from 'src/domains/kyc/hooks/useKycRejectionReasons';
import { useAssessNationalCard } from 'src/domains/kyc/hooks/useAssessNationalCard';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { defaultValues, getFormSchema, type FormValues } from './schema';

interface KycRejectModalProps extends DialogProps {
  // onConfirm: () => void;
  onReject: () => void;
  reviewType: 'nationalCard' | 'commitment';
  data: MappedSearchKyc & {
    label?: string | null;
  };
}

export const KycRejectModal: FC<KycRejectModalProps> = ({
  // onConfirm,
  onReject,
  reviewType,
  data,
  ...props
}) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const reasonValue = useWatch({ control: methods.control, name: 'reason' });

  const modalCloseHandler = (e?: any) => {
    if (!props.onClose) return;
    props.onClose(e || {}, 'escapeKeyDown');
    methods.reset();
  };

  // ==================== API CALL ==================== //
  const { mutateAsync: assessNationalCard, isPending: assessNationalCardLoading } =
    useAssessNationalCard();
  const { mutateAsync: assessCommitment, isPending: assessCommitmentLoading } =
    useAssessCommitment();
  const { data: rejectionReasons, isPending: rejectionReasonsLoading } = useRejectionReasons();

  const onSubmit = async (values: FormValues) => {
    if (!data?.id) return;

    try {
      if (reviewType === 'nationalCard') {
        // Reject national card
        await assessNationalCard({
          id: data.id,
          assessType: 'REJECTED',
          ...values,
        });
        toast.success(m('kyc.national-card-rejected'));
      } else {
        // The national card must be approved before the commitment can be reviewed
        if (data?.nationalCardStatus !== 'APPROVED') {
          toast.error(m('kyc.national-card-must-be-approved-first'));
          return;
        }
        // Reject commitment
        await assessCommitment({
          id: data.id,
          assessType: 'REJECTED',
          ...values,
        });
        toast.success(m('kyc.commitment-rejected'));
      }
      modalCloseHandler();
      // onConfirm();
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    }
  };

  const reasonList = useMemo(() => {
    const result: KYCAssessRejectionReasonMeta[] = [];
    for (const key in rejectionReasons) {
      const item = rejectionReasons[key];
      result.push(item);
    }
    return result;
  }, [rejectionReasons]);

  return (
    <Dialog {...props}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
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
            sx={{ mb: 3 }}
            disabled={rejectionReasonsLoading}
          >
            <MenuItem value="" sx={{ display: 'none' }} />
            {reasonList.map(({ code, persian_label }, index) => (
              <MenuItem
                tabIndex={index}
                disabled={code === reasonValue}
                key={`kyc_national_card_status_${code}`}
                value={code}
              >
                {t(persian_label)}
              </MenuItem>
            ))}
            {/* return  */}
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
            spacing={1.5}
            sx={{
              alignItems: 'center',
              justifyContent: 'end',
              width: '100%',
            }}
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
