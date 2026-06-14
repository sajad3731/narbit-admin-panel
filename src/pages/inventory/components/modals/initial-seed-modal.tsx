import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from '@mui/material';

import { useRecordInitialSeed } from 'src/domains/inventory/hooks/useRecordInitialSeed';
import { useSearchInventoryMovements } from 'src/domains/inventory/hooks/useSearchInventoryMovements';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';

import type { CurrencyType } from 'src/api/generated/api';
import { BaseMovementForm } from './base-movement-form';
import {
  getMovementFormSchema,
  movementDefaults,
  type MovementFormValues,
} from './movement-form-schema';

interface InitialSeedModalProps {
  open: boolean;
  onClose: () => void;
  providerName?: string | null;
  currencyType?: CurrencyType | null;
  providerOptions: string[];
  currencyOptions: string[];
}

export const InitialSeedModal: FC<InitialSeedModalProps> = ({
  open,
  onClose,
  providerName,
  currencyType,
  providerOptions,
  currencyOptions,
}) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useRecordInitialSeed();
  const [conflict, setConflict] = useState(false);

  const methods = useForm<MovementFormValues>({
    resolver: zodResolver(getMovementFormSchema(t, 'initial-seed') as any),
    defaultValues: movementDefaults,
  });

  useEffect(() => {
    if (!open || !currencyType) return;
    methods.reset({
      ...movementDefaults,
      providerName: providerName ?? '',
      currencyType,
    });
    setConflict(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, providerName, currencyType]);

  const { data: existingMovements } = useSearchInventoryMovements(
    {
      page: 0,
      rowsPerPage: 1,
      providerName: providerName ?? null,
      currencyType: currencyType ?? null,
    },
    {
      query: {
        enabled: open && Boolean(providerName && currencyType),
      },
    }
  );

  const hasExistingMovements = (existingMovements?.total ?? 0) > 0;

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
      if (status === 409) {
        setConflict(true);
      }
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}
      >
        {t('inventory.initial-seed')}
        <IconButton size="small" edge="end" onClick={onClose}>
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          {hasExistingMovements ? (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {t('inventory.initial-seed-only-when-empty')}
            </Alert>
          ) : null}
          {conflict ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {t('inventory.initial-seed-only-when-empty')}
            </Alert>
          ) : null}
          <BaseMovementForm
            variant="initial-seed"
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
            <Button
              variant="contained"
              type="submit"
              loading={isPending}
              disabled={hasExistingMovements || conflict}
            >
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
