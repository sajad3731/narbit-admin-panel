import type { DialogProps } from '@/components/dialog';
import type { KycAssessTarget } from '@/domains/verification/kyc/mappers/search-kyc.mapper';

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
  /** The document being rejected; picks which predefined reasons are offered. */
  target: KycAssessTarget | null;
  loading?: boolean;
  onClose: () => void;
  onBack: () => void;
  onSubmit: (values: FormValues) => void;
}

export const KycRejectModal: FC<KycRejectModalProps> = ({
  title,
  target,
  loading,
  onClose,
  onBack,
  onSubmit,
  ...props
}) => {
  const { t } = useTranslate('common');

  const formSchema = useMemo(() => getFormSchema(t, target), [t, target]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const reasonValue = useWatch({ control: methods.control, name: 'reason' });

  const { data: rejectionReasons = [], isPending: rejectionReasonsLoading } =
    useRejectionReasons(target);

  // A reason picked for one request must not leak into the next one; the dialog
  // is reused across rows, so the form resets every time it opens.
  const { open } = props;
  const { reset, setValue, watch } = methods;
  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, reset]);

  // Picking a reason prefills the description with its predefined text, which
  // the admin can then edit freely. Only user changes count (`type === 'change'`),
  // so resets and refetches never overwrite what was typed. `OTHER` carries only
  // an instruction as its description, so it clears the field for a custom note.
  useEffect(() => {
    const subscription = watch((values, { name, type }) => {
      if (name !== 'reason' || type !== 'change') return;

      if (values.reason === 'OTHER') {
        setValue('description', '', { shouldDirty: true });
        return;
      }

      const reason = rejectionReasons.find(({ code }) => code === values.reason);
      if (reason?.persian_description) {
        setValue('description', reason.persian_description, { shouldDirty: true });
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, setValue, rejectionReasons]);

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
                {persian_label}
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
