import type { FC } from 'react';

import { Divider, Grid, InputAdornment, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

// ------------------------------------------------------------ //

interface ConfigFieldsProps {
  /** Hidden for NATIVE coins — they have no token contract. */
  showContractAddress?: boolean;
  /** Rendered as the amount inputs' suffix, e.g. `ETH`. */
  unit?: string;
  disabled?: boolean;
}

// ------------------------------------------------------------ //

/**
 * The fields shared by the create and the edit dialog — both endpoints take the
 * same editable block, so it is written once and mounted inside either form.
 */
export const ConfigFields: FC<ConfigFieldsProps> = ({
  showContractAddress = true,
  unit,
  disabled,
}) => {
  const { t } = useTranslate('common');

  const unitAdornment = unit
    ? { input: { startAdornment: <InputAdornment position="start">{unit}</InputAdornment> } }
    : undefined;

  return (
    <Stack direction="column" sx={{ gap: 2.5 }}>
      <Grid container spacing={2}>
        {/* ================== WITHDRAW STATUS TYPE ================== */}
        {/* A direction can be closed on its own, without deactivating the whole
            network config. */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              border: 0.5,
              borderColor: 'divider',
              borderRadius: 1,
              px: 2,
              py: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('network-currencies.withdraw-status')}
            </Typography>
            <Field.EnumSwitch
              name="withdraw_status_type"
              activeEnum="ACTIVE"
              inactiveEnum="INACTIVE"
              activeLabel={t('active')}
              inactiveLabel={t('not-active')}
              disabled={disabled}
            />
          </Stack>
        </Grid>
        {/* ================== DEPOSIT STATUS TYPE ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              border: 0.5,
              borderColor: 'divider',
              borderRadius: 1,
              px: 2,
              py: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('network-currencies.deposit-status')}
            </Typography>
            <Field.EnumSwitch
              name="deposit_status_type"
              activeEnum="ACTIVE"
              inactiveEnum="INACTIVE"
              activeLabel={t('active')}
              inactiveLabel={t('not-active')}
              disabled={disabled}
            />
          </Stack>
        </Grid>
        {/* ================== WITHDRAW FEE ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="withdraw_fee"
            label={t('network-currencies.withdraw-fee')}
            disabled={disabled}
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== MINIMUM WITHDRAW ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="minimum_withdraw_amount"
            label={t('network-currencies.minimum-withdraw')}
            disabled={disabled}
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== MINIMUM DEPOSIT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="minimum_deposit_amount"
            label={t('network-currencies.minimum-deposit')}
            disabled={disabled}
            required
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== REQUIRED CONFIRMATIONS ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="required_confirmations"
            label={t('network-currencies.required-confirmations')}
            type="number"
            disabled={disabled}
            required
          />
        </Grid>
        {/* ================== TOKEN UNIT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="token_unit"
            label={t('network-currencies.token-unit')}
            disabled={disabled}
            required
            dir="ltr"
          />
        </Grid>
        {/* ================== PRECISION ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="precision"
            label={t('network-currencies.precision')}
            type="number"
            disabled={disabled}
            required
          />
        </Grid>
        {/* ================== CONTRACT ADDRESS ================== */}
        {showContractAddress && (
          <Grid size={12}>
            <Field.Text
              name="contract_address"
              label={t('network-currencies.contract-address')}
              disabled={disabled}
            />
          </Grid>
        )}
        {/* ================== ADDRESS REGEX ================== */}
        <Grid size={12}>
          <Field.Text
            name="address_regex"
            label={t('network-currencies.address-regex')}
            helperText={t('network-currencies.address-regex-hint')}
            disabled={disabled}
            dir="ltr"
          />
        </Grid>
      </Grid>

      <Divider />

      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
        {t('network-currencies.advanced-settings')}
      </Typography>

      <Grid container spacing={2}>
        {/* ================== GAS USAGE ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="gas_usage"
            label={t('network-currencies.gas-usage')}
            disabled={disabled}
            type="number"
          />
        </Grid>
        {/* ================== GAS TOPUP AMOUNT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="gas_topup_amount"
            label={t('network-currencies.gas-topup-amount')}
            disabled={disabled}
            type="number"
          />
        </Grid>
        {/* ================== NATIVE RESERVE AMOUNT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="native_reserve_amount"
            label={t('network-currencies.native-reserve-amount')}
            disabled={disabled}
            type="number"
          />
        </Grid>
        {/* ================== MINIMUM AGGREGATION AMOUNT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="minimum_aggregation_amount"
            label={t('network-currencies.minimum-aggregation-amount')}
            disabled={disabled}
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== HOT BALANCE CEILING ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="hot_balance_ceiling"
            label={t('network-currencies.hot-balance-ceiling')}
            disabled={disabled}
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== ADMIN APPROVAL THRESHOLD AMOUNT ================== */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="admin_approval_threshold_amount"
            label={t('network-currencies.admin-approval-threshold-amount')}
            disabled={disabled}
            slotProps={unitAdornment}
            type="number"
          />
        </Grid>
        {/* ================== AGGREGATION ENABLED ================== */}
        <Grid size={12}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              border: 0.5,
              borderColor: 'divider',
              borderRadius: 1,
              px: 2,
              py: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('network-currencies.aggregation-enabled')}
            </Typography>
            <Field.Switch name="aggregation_enabled" label="" disabled={disabled} />
          </Stack>
        </Grid>
      </Grid>

      <Divider />

      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
        {t('network-currencies.explorer-settings')}
      </Typography>

      <Grid container spacing={2}>
        {/* ================== EXPLORER TRANSACTION URL TEMPLATE ================== */}
        <Grid size={12}>
          <Field.Text
            name="explorer_transaction_url_template"
            label={t('network-currencies.explorer-transaction-url-template')}
            helperText={t('network-currencies.explorer-transaction-url-template-hint')}
            disabled={disabled}
            dir="ltr"
          />
        </Grid>
        {/* ================== EXPLORER ADDRESS URL TEMPLATE ================== */}
        <Grid size={12}>
          <Field.Text
            name="explorer_address_url_template"
            label={t('network-currencies.explorer-address-url-template')}
            helperText={t('network-currencies.explorer-address-url-template-hint')}
            disabled={disabled}
            dir="ltr"
          />
        </Grid>
      </Grid>
    </Stack>
  );
};
