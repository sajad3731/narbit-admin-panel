import type { DialogProps } from '@/components/dialog';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, MenuItem, Stack } from '@mui/material';

import { useRejectionReasons } from '@/domains/verification/kyc/hooks/useKycRejectionReasons';
import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface KycRejectModalProps extends Omit<DialogProps, 'onClose' | 'title' | 'onSubmit'> {
  title?: string | null;
  loading?: boolean;
  onClose: () => void;
  onBack: () => void;
  onSubmit: (values: FormValues) => void;
}

export const KycRejectModal: FC<KycRejectModalProps> = ({
  title,
  loading,
  onClose,
  onBack,
  onSubmit,
  ...props
}) => {
  const { t } = useTranslate('common');

  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const reasonValue = useWatch({ control: methods.control, name: 'reason' });

  const { data: rejectionReasons = [], isPending: rejectionReasonsLoading } = useRejectionReasons();

  // A reason picked for one request must not leak into the next one; the dialog
  // is reused across rows, so the form resets every time it opens.
  const { open } = props;
  const { reset } = methods;
  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, reset]);

  return (
    <Dialog {...props} onClose={onClose}>
      <DialogTitle>{title}</DialogTitle>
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
            {rejectionReasons.map(({ code, persian_label }, index) => (
              <MenuItem
                tabIndex={index}
                disabled={code === reasonValue}
                key={`kyc_rejection_reason_${code}`}
                value={code}
              >
                {t(persian_label)}
              </MenuItem>
            ))}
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
            sx={{ alignItems: 'center', justifyContent: 'end', width: '100%' }}
          >
            <Button type="button" variant="outlined" onClick={onBack}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              loading={loading}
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
