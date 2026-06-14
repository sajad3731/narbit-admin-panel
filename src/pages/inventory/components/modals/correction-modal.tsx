import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useRecordCorrection } from 'src/domains/inventory/hooks/useRecordCorrection';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';

import type { CurrencyType } from 'src/api/generated/api';
import { BaseMovementForm } from './base-movement-form';
import {
  getMovementFormSchema,
  movementDefaults,
  type MovementFormValues,
} from './movement-form-schema';

interface CorrectionModalProps {
  open: boolean;
  onClose: () => void;
  providerName?: string | null;
  currencyType?: CurrencyType | null;
  providerOptions: string[];
  currencyOptions: string[];
}

export const CorrectionModal: FC<CorrectionModalProps> = ({
  open,
  onClose,
  providerName,
  currencyType,
  providerOptions,
  currencyOptions,
}) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useRecordCorrection();

  const methods = useForm<MovementFormValues>({
    resolver: zodResolver(getMovementFormSchema(t, 'correction') as any),
    defaultValues: movementDefaults,
  });

  useEffect(() => {
    if (!open || !currencyType) return;

    methods.reset({
      ...movementDefaults,
      providerName: providerName ?? '',
      currencyType,
    });
  }, [open, providerName, currencyType, methods]);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await mutateAsync({
        providerName: values.providerName,
        currencyType: values.currencyType,
        amount: values.amount,
        unitPrice: values.unitPrice || null,
        notes: values.notes || null,
      });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch (err: any) {
      const status = err?.response?.status;
      const field = err?.response?.data?.detail?.argument_name;
      if (status === 400 && field === 'notes') {
        methods.setError('notes', { message: t('inventory.notes-required') });
      }
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}
      >
        {t('inventory.correction')}
        <IconButton size="small" edge="end" onClick={onClose}>
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <BaseMovementForm
            variant="correction"
            methods={methods}
            providerOptions={providerOptions}
            currencyOptions={currencyOptions}
            lockProviderCurrency={Boolean(providerName && currencyType)}
          />
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
            }}
          >
            <Button variant="outlined" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
