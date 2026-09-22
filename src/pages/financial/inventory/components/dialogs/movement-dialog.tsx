import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { MovementFormValues, MovementVariant } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Alert, Button, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';
import { useRecordCorrection } from '@/domains/inventory/hooks/useRecordCorrection';
import { useRecordTopup } from '@/domains/inventory/hooks/useRecordTopup';
import { useRecordWithdrawal } from '@/domains/inventory/hooks/useRecordWithdrawal';
import { toApiDateTime } from '@/utils/date';
import { addDecimalStrings, subtractDecimalStrings } from '@/utils/number';

import { getMovementSchema, movementDefaults } from '../../schema';
import { isPositiveDecimal, unitOf } from '../../utils';
import { BalancePreview } from './balance-preview';
import { LockedPairFields } from './locked-pair-fields';
import { useMovementPreview } from './use-movement-preview';

// ----------------------------------------------------------------------

interface MovementDialogProps {
  variant: MovementVariant;
  /** The pair to record against; the dialog is open while there is one. */
  row: MappedInventoryDashboardRow | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

/**
 * Topup, withdrawal and correction share one form: an amount (always positive —
 * the endpoint decides the sign), a unit price and notes. A correction books a
 * permanent accounting entry, so it has to be explained and shows no preview.
 */
export const MovementDialog: FC<MovementDialogProps> = ({ variant, row, onClose }) => {
  const { t } = useTranslate('common');

  const { mutateAsync: recordTopup, isPending: isToppingUp } = useRecordTopup();
  const { mutateAsync: recordWithdrawal, isPending: isWithdrawing } = useRecordWithdrawal();
  const { mutateAsync: recordCorrection, isPending: isCorrecting } = useRecordCorrection();

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getMovementSchema(t, variant), [t, variant]);

  const methods = useForm<MovementFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: movementDefaults,
  });

  // Start fresh on every open so nothing lingers after a backdrop/escape close.
  useEffect(() => {
    if (row) methods.reset(movementDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);

  const [amount, unitPrice] = useWatch({
    control: methods.control,
    name: ['amount', 'unit_price'],
  });

  const isCorrection = variant === 'correction';
  const preview = useMovementPreview(row, isCorrection ? null : variant, amount, unitPrice);

  // Until the preview answers — or for a role without it — the balance after is
  // worked out here, on the strings.
  const typedAmount = String(amount ?? '');
  const estimatedAfter =
    row && isPositiveDecimal(typedAmount)
      ? variant === 'withdrawal'
        ? subtractDecimalStrings(row.current_balance, typedAmount)
        : addDecimalStrings(row.current_balance, typedAmount)
      : null;

  const record = {
    topup: recordTopup,
    withdrawal: recordWithdrawal,
    correction: recordCorrection,
  }[variant];

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!row) return;

    try {
      await record({
        provider_name: row.provider_name,
        currency_type: row.currency_type,
        ...values,
        occurred_at: toApiDateTime(values.occurred_at),
      });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog
      open={!!row}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t(`inventory.${variant}`)}</DialogTitle>

      {row && (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              <LockedPairFields row={row} />
              <Field.Text
                name="amount"
                type="number"
                label={t('inventory.amount')}
                helperText={t('inventory.amount-positive-hint')}
              />
              <Field.Text
                name="unit_price"
                type="number"
                label={t('inventory.unit-price')}
                helperText={t('inventory.unit-price-hint')}
              />
              {!isCorrection && (
                <Field.DateTimePicker
                  name="occurred_at"
                  label={t('inventory.occurred-at')}
                  disableFuture
                  slotProps={{
                    textField: { fullWidth: true, helperText: t('inventory.occurred-at-hint') },
                  }}
                />
              )}
              <Field.Text
                name="notes"
                label={t('inventory.notes')}
                multiline
                minRows={3}
                required={isCorrection}
              />

              {isCorrection ? (
                <Alert severity="warning">{t('inventory.correction-warning')}</Alert>
              ) : (
                <BalancePreview
                  current={preview?.current_balance ?? row.current_balance}
                  after={preview?.balance_after ?? estimatedAfter}
                  unit={unitOf(row)}
                />
              )}
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button
              variant="contained"
              type="submit"
              loading={isToppingUp || isWithdrawing || isCorrecting}
            >
              {t('submit')}
            </Button>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
