import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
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

import { useRecordTopup } from 'src/domains/inventory/hooks/useRecordTopup';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';

import type { CurrencyType } from 'src/api/generated/api';
import { BaseMovementForm } from './base-movement-form';
import {
  getMovementFormSchema,
  movementDefaults,
  type MovementFormValues,
} from './movement-form-schema';

interface TopupModalProps {
  open: boolean;
  onClose: () => void;
  providerName?: string | null;
  currencyType?: CurrencyType | null;
  providerOptions: string[];
  currencyOptions: string[];
}

export const TopupModal: FC<TopupModalProps> = ({
  open,
  onClose,
  providerName,
  currencyType,
  providerOptions,
  currencyOptions,
}) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useRecordTopup();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const methods = useForm<MovementFormValues>({
    resolver: zodResolver(getMovementFormSchema(t, 'topup') as any),
    defaultValues: movementDefaults,
  });

  useEffect(() => {
    if (!open || !currencyType) return;
    methods.reset({
      ...movementDefaults,
      providerName: providerName ?? '',
      currencyType,
    });
    setSubmitError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, providerName, currencyType]);

  const onSubmit = methods.handleSubmit(async (values) => {
    setSubmitError(null);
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
    } catch {
      // global toast handled by axios interceptor for 401/409/500/503
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}
      >
        {t('inventory.topup')}
        <IconButton size="small" edge="end" onClick={onClose}>
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <BaseMovementForm
            variant="topup"
            methods={methods}
            providerOptions={providerOptions}
            currencyOptions={currencyOptions}
            lockProviderCurrency={Boolean(providerName && currencyType)}
          />
          {submitError ? (
            <Stack
              sx={{
                mt: 2,
                color: 'error.main',
                fontSize: 14,
              }}
            >
              {submitError}
            </Stack>
          ) : null}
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
