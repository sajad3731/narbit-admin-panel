import type { FC, ReactNode } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { useWatch } from 'react-hook-form';

import { Alert, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useProviderInventoryBalance } from 'src/domains/inventory/hooks/useProviderInventoryBalance';

import { Field } from 'src/components/hook-form';

import { type MovementVariant, type MovementFormValues } from './movement-form-schema';

interface BaseMovementFormProps {
  variant: MovementVariant;
  methods: UseFormReturn<MovementFormValues>;
  providerOptions: string[];
  currencyOptions: string[];
  lockProviderCurrency?: boolean;
  warningBanner?: ReactNode;
}

const sumValues = (a: string | number, b: string | number): string => {
  const numericA = typeof a === 'number' ? a : Number(a);
  const numericB = typeof b === 'number' ? b : Number(b);
  if (!Number.isFinite(numericA) || !Number.isFinite(numericB)) return '—';
  return String(numericA + numericB);
};

export const BaseMovementForm: FC<BaseMovementFormProps> = ({
  variant,
  methods,
  providerOptions,
  currencyOptions,
  lockProviderCurrency,
  warningBanner,
}) => {
  const { t } = useTranslate('common');

  const providerName = useWatch({ control: methods.control, name: 'providerName' });
  const currencyType = useWatch({ control: methods.control, name: 'currencyType' });
  const amount = useWatch({ control: methods.control, name: 'amount' });

  const { data: balance } = useProviderInventoryBalance({ providerName, currencyType });

  // The mapper already converts the balance to the display unit (toman for IRR),
  // matching the toman-entered `amount` in the before/after preview.
  const rawBalance = (balance as { balance?: string } | undefined)?.balance;
  const currentBalance = rawBalance == null ? '—' : rawBalance;
  const numericAmount = typeof amount === 'number' ? amount : Number(amount);
  const signedDelta =
    variant === 'withdrawal'
      ? -Math.abs(Number.isFinite(numericAmount) ? numericAmount : 0)
      : Math.abs(Number.isFinite(numericAmount) ? numericAmount : 0);
  const projected =
    currentBalance === '—' || !Number.isFinite(numericAmount)
      ? '—'
      : sumValues(currentBalance, signedDelta);

  return (
    <Stack
      direction="column"
      sx={{
        gap: 2,
        pt: 2,
      }}
    >
      {warningBanner}
      <Field.Autocomplete
        name="providerName"
        label={t('inventory.provider')}
        options={providerOptions}
        freeSolo
        disabled={lockProviderCurrency}
        getOptionLabel={(option) => (typeof option === 'string' ? option : '')}
      />
      <Field.Autocomplete
        name="currencyType"
        label={t('inventory.currency')}
        options={currencyOptions}
        freeSolo
        disabled={lockProviderCurrency}
        getOptionLabel={(option) => (typeof option === 'string' ? option : '')}
      />
      <Field.Text
        name="amount"
        type="number"
        label={t('inventory.amount')}
        helperText={t('inventory.amount-positive-hint')}
      />
      <Field.Text
        name="unitPrice"
        type="number"
        label={t('inventory.unit-price')}
        helperText={t('inventory.unit-price-hint')}
      />
      <Field.Text
        name="notes"
        label={t('inventory.notes')}
        multiline
        rows={3}
        required={variant === 'correction'}
      />
      {variant !== 'correction' && (
        <Stack
          direction="column"
          sx={{
            gap: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('inventory.balance-before', { before: currentBalance })}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('inventory.balance-after', { after: projected })}
          </Typography>
        </Stack>
      )}
      {variant === 'correction' && (
        <Alert severity="warning">{t('inventory.correction-warning')}</Alert>
      )}
      {variant === 'initial-seed' && (
        <Alert severity="info">{t('inventory.initial-seed-warning')}</Alert>
      )}
    </Stack>
  );
};
