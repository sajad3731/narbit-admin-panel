import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { FormValues } from '../../schema';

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

import { Form, Field } from 'src/components/hook-form';

import { defaultValues, getFormSchema } from '../../schema';

interface RejectModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const RejectModal: FC<RejectModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  const modalCloseHandler = (e: any) => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose(e, 'escapeKeyDown');
    methods.reset();
  };

  // ==================== API CALL ==================== //

  const onSubmit = async (values: FormValues) => {};

  return (
    <Dialog {...dialogProps}>
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('reason-for-deposit-slip-rejection')}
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
            <Button type="button" variant="outlined" onClick={modalCloseHandler}>
              {t('back')}
            </Button>
            <Button
              type="submit"
              color="error"
              variant="contained"
              // loading={assessNationalCardLoading || assessCommitmentLoading}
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
