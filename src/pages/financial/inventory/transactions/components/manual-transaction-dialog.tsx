import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { ManualTransactionFormValues } from '../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { multiplyDecimalStrings } from '@/utils/number';

import { TradeSideType } from '@/api/generated/api';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';
import { TRADE_SIDE } from '@/constants/selects';
import { useRecordTopup } from '@/domains/inventory/hooks/useRecordTopup';
import { useRecordWithdrawal } from '@/domains/inventory/hooks/useRecordWithdrawal';

import { Figure } from '../../components/stat-row';
import { isPositiveDecimal } from '../../utils';
import { getManualTransactionSchema, manualTransactionDefaults } from '../schema';

// ----------------------------------------------------------------------

interface ManualTransactionDialogProps {
  open: boolean;
  /** The pairs a transaction can be recorded against — the dashboard's rows. */
  pairs: MappedInventoryDashboardRow[];
  onClose: () => void;
}

// ----------------------------------------------------------------------

/**
 * A transaction recorded by hand against any pair: buying records a topup,
 * selling a withdrawal. The endpoints book it at the time it is sent, so there
 * is no date to pick.
 */
export const ManualTransactionDialog: FC<ManualTransactionDialogProps> = ({
  open,
  pairs,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  // Only the sides the role can record are offered.
  const sideOptions = TRADE_SIDE.filter(({ value }) =>
    can(value === TradeSideType.BUY ? PERM.otcRecordTopup : PERM.otcRecordWithdrawal)
  );

  const { mutateAsync: recordTopup, isPending: isToppingUp } = useRecordTopup();
  const { mutateAsync: recordWithdrawal, isPending: isWithdrawing } = useRecordWithdrawal();

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getManualTransactionSchema(t), [t]);

  const methods = useForm<ManualTransactionFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: manualTransactionDefaults,
  });

  // A fresh form on every open, on a side the role can record.
  useEffect(() => {
    if (!open) return;

    methods.reset({
      ...manualTransactionDefaults,
      side: sideOptions[0]?.value ?? TradeSideType.BUY,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const [providerName, currencyType, side, amount, unitPrice] = useWatch({
    control: methods.control,
    name: ['provider_name', 'currency_type', 'side', 'amount', 'unit_price'],
  });

  const providers = useMemo(
    () => [...new Set(pairs.map(({ provider_name }) => provider_name))],
    [pairs]
  );
  const providerPairs = pairs.filter(({ provider_name }) => provider_name === providerName);
  const pair = providerPairs.find(({ currency_type }) => currency_type === currencyType) ?? null;

  // A provider that does not hold the picked currency clears it.
  useEffect(() => {
    if (currencyType && !pair) methods.setValue('currency_type', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerName]);

  // For show only, worked out on the strings — the endpoint books its own figures.
  const typedAmount = String(amount ?? '');
  const typedPrice = String(unitPrice ?? '');
  const total =
    isPositiveDecimal(typedAmount) && isPositiveDecimal(typedPrice)
      ? multiplyDecimalStrings(typedAmount, typedPrice)
      : null;

  const onSubmit = methods.handleSubmit(async ({ side: tradeSide, ...values }) => {
    if (!pair) return;

    const record = tradeSide === TradeSideType.BUY ? recordTopup : recordWithdrawal;

    try {
      await record({ ...values, currency_type: pair.currency_type });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('inventory.manual-transaction-title')}</DialogTitle>

      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack sx={{ gap: 2, pt: 1 }}>
            <Field.Select name="provider_name" label={t('inventory.provider')}>
              {providers.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Select name="currency_type" label={t('currency')} disabled={!providerName}>
              {providerPairs.map(
                ({ otc_provider_inventory_config_uuid, currency_type, currency_meta }) => (
                  <MenuItem key={otc_provider_inventory_config_uuid} value={currency_type}>
                    {currency_meta?.persian_name ?? currency_type}
                  </MenuItem>
                )
              )}
            </Field.Select>
            <Field.Select name="side" label={t('inventory.trade-side')}>
              {sideOptions.map(({ value, label }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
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
            <Field.Text name="notes" label={t('inventory.notes')} multiline minRows={3} />

            <Stack
              direction="row"
              sx={{
                gap: 2,
                p: 2,
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 1,
                bgcolor: 'background.neutral',
              }}
            >
              <Typography variant="caption">
                {t(side === TradeSideType.SELL ? 'inventory.total-sell' : 'inventory.total-buy')}
              </Typography>
              <Figure value={total} size="sm" />
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={onClose}>
            {t('back')}
          </Button>
          <Button variant="contained" type="submit" loading={isToppingUp || isWithdrawing}>
            {t('submit')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
