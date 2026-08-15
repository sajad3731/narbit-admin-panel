import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useRejectLegalIdentity } from '@/domains/verification/kyb/hooks/useRejectLegalIdentity';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface KybRejectModalProps extends DialogProps {
  row: MappedSearchKyb | null;
  /** Dismisses this dialog and leaves the request dialog underneath untouched. */
  onBack: () => void;
  /** The request was rejected — the whole flow is over. */
  onRejected: () => void;
}

/**
 * Stacked on top of the request dialog, reachable from every step before the
 * request settles. The reason is free text and is stored on the request.
 */
export const KybRejectModal: FC<KybRejectModalProps> = ({ row, onBack, onRejected, ...props }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  useEffect(() => {
    if (props.open) methods.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  // =============== API CALL =============== //
  const { mutateAsync: rejectLegalIdentity, isPending } = useRejectLegalIdentity();

  const onSubmit = async ({ rejection_reason }: FormValues) => {
    if (!row?.id) return;

    try {
      await rejectLegalIdentity({ id: row.id, rejection_reason });
      toast.success(m('kyb.request-rejected'));
      onRejected();
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    }
  };

  return (
    <Dialog fullWidth maxWidth="xs" {...props} className="ss02">
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('kyb.reject-request')}
        <IconButton
          aria-label="close"
          onClick={onBack}
          sx={{ position: 'absolute', right: 8, top: 8, color: (tm) => tm.palette.grey[500] }}
        >
          <X />
        </IconButton>
      </DialogTitle>

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 3 }}>
          <Field.Text
            fullWidth
            name="rejection_reason"
            label={t('kyb.rejection-reason')}
            placeholder={t('kyb.rejection-reason-placeholder')}
            rows={4}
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
            <Can perm={PERM.userRejectLegalIdentity}>
              <Button
                type="submit"
                color="error"
                variant="contained"
                loading={isPending}
                sx={{ minWidth: 'fit-content' }}
              >
                {t('kyb.reject-request')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
