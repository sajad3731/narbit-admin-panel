import type { FC } from 'react';
import type { AssignFormValues } from '../schema';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Stack, Button, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useTranslate } from '@/locales';
import { useAssignIdentifiedDeposit } from '@/domains/identified-deposits/hooks/useAssignIdentifiedDeposit';

import { Dialog } from '@/components/dialog';
import { toast } from '@/components/snackbar';
import { Form, Field } from '@/components/hook-form';

import { assignDefaults, getAssignSchema } from '../schema';

// ----------------------------------------------------------------------

interface AssignModalProps {
  row: MappedIdentifiedDeposit | null;
  onClose: () => void;
  onBack: () => void;
}

export const AssignModal: FC<AssignModalProps> = ({ row, onClose, onBack }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const formSchema = useMemo(() => getAssignSchema(t), [t]);

  const methods = useForm<AssignFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: assignDefaults,
  });

  const open = Boolean(row);

  // Start fresh on every open so nothing lingers after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(assignDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // `mutate`, not an un-awaited `mutateAsync`: the axios interceptor already
  // toasts a failure, which would otherwise also surface as an unhandled rejection.
  const { mutate: assign, isPending } = useAssignIdentifiedDeposit();

  const onSubmit = (values: AssignFormValues) => {
    if (!row) return;
    assign(
      { id: row.id, ...values },
      {
        onSuccess: () => {
          toast.success(m('financial-management.unassigned-payment.successful-assign'));
          onClose();
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('unassigned-payment.connect-title')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <Field.UserAutocomplete
              name="user_uuid"
              placeholder={t('unassigned-payment.user-account')}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', justifyContent: 'end', width: '100%' }}
          >
            <Button type="button" variant="outlined" onClick={onBack} disabled={isPending}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              loading={isPending}
              sx={{ minWidth: 'fit-content' }}
            >
              {t('unassigned-payment.connect-to-account')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
