import { type FC } from 'react';
import { useWatch } from 'react-hook-form';

import { InputAdornment, Paper, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { RHFEnumSwitchWrapper } from '@/components/rhf-enum-switch-wrapper';

// ------------------------------------------------------------ //

interface FiatConfigCardProps {
  title?: string;
  index: number;
  type: 'DEPOSIT' | 'WITHDRAW';
  editMode?: boolean;
}

const FIELD_KEYS = {
  DEPOSIT: {
    status: 'deposit_status_type',
    amount: 'minimum_deposit_amount',
    feePercent: 'deposit_fee_percent',
    minFee: 'minimum_deposit_fee_amount',
    maxFee: 'maximum_deposit_fee_amount',
  },
  WITHDRAW: {
    status: 'withdraw_status_type',
    amount: 'minimum_withdraw_amount',
    feePercent: 'withdraw_fee_percent',
    minFee: 'minimum_withdraw_fee_amount',
    maxFee: 'maximum_withdraw_fee_amount',
    payaLimit: 'paya_transfer_limit',
  },
} as const;

export const FiatConfigCard: FC<FiatConfigCardProps> = ({ title, index, type, editMode }) => {
  const { t } = useTranslate('common');

  const keys = FIELD_KEYS[type];
  const prefix = `items.${index}`;

  const status = useWatch({ name: `${prefix}.${keys.status}` });
  const disabled = !editMode || status === 'INACTIVE';

  const tomanAdornment = {
    input: {
      endAdornment: <InputAdornment position="end">{t('toman')}</InputAdornment>,
    },
  };

  const percentAdornment = {
    input: {
      endAdornment: <InputAdornment position="end">%</InputAdornment>,
    },
  };

  return (
    <Paper sx={{ p: 3, height: '100%' }}>
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {title}
        </Typography>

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
          <Typography
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('status')}
          </Typography>
          {/* ================== STATUS ================== */}
          <RHFEnumSwitchWrapper
            name={`${prefix}.${keys.status}`}
            activeEnum="ACTIVE"
            inactiveEnum="INACTIVE"
            activeLabel={t('active')}
            inactiveLabel={t('not-active')}
            hideBorder
            readOnly={!editMode}
          />
        </Stack>

        {/* ================== AMOUNT ================== */}
        <Field.Text
          name={`${prefix}.${keys.amount}`}
          label={t('minimum-amount')}
          type="number"
          disabled={disabled}
          slotProps={tomanAdornment}
        />

        {/* ================== FEE PERCENT ================== */}
        <Field.Text
          name={`${prefix}.${keys.feePercent}`}
          label={t('fee-percent')}
          type="number"
          disabled={disabled}
          slotProps={percentAdornment}
        />

        <Stack
          direction="row"
          sx={{
            gap: 2,
          }}
        >
          {/* ================== MIN FEE ================== */}
          <Field.Text
            name={`${prefix}.${keys.minFee}`}
            label={t('minimum-fee')}
            type="number"
            disabled={disabled}
            slotProps={tomanAdornment}
          />
          {/* ================== MAX FEE ================== */}
          <Field.Text
            name={`${prefix}.${keys.maxFee}`}
            label={t('maximum-fee')}
            type="number"
            disabled={disabled}
            slotProps={tomanAdornment}
          />
        </Stack>

        {/* ================== PAYA TRANSFER LIMIT ================== */}
        {'payaLimit' in keys && (
          <Field.Text
            name={`${prefix}.${keys.payaLimit}`}
            label={t('paya-transfer-limit')}
            type="number"
            disabled={disabled}
            slotProps={tomanAdornment}
          />
        )}
      </Stack>
    </Paper>
  );
};
