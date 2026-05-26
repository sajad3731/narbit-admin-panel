import { type FC } from 'react';

import { Grid, Paper } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

export interface MarketInformationFormProps {
  isEditMode: boolean;
}

export const MarketInformationForm: FC<MarketInformationFormProps> = ({ isEditMode }) => {
  const { t } = useTranslate();

  // const { control } = useFormContext<DetailsConfigFormValues>();

  return (
    <Paper sx={{ p: 3 }}>
      <Grid container columnSpacing={2} rowSpacing={3}>
        {/* ================ STRATEGY ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text name="strategy" label={t('strategy')} disabled />
        </Grid>
        {/* ================ SPREAD RATE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="spreadRate"
            label={t('spread')}
            disabled={!isEditMode}
            // slotProps={{
            //   input: {
            //     startAdornment: `%`,
            //     sx: { p: 2, backgroundColor: 'red' },
            //   },
            //   htmlInput: {
            //     style: {},
            //   },
            // }}
          />
        </Grid>
        {/* ================ MIN ORDER VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="minOrderValue"
            label={t('minimum-order-value-toman')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MAX ORDER VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            type="number"
            name="maxOrderValue"
            label={t('maximum-order-value-toman')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ BASE AMOUNT TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="baseAmountTickSize"
            label={t('tick-size-base')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ QUOTE AMOUNT TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="quoteAmountTickSize"
            label={t('tick-size-quot')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ PRICE TICK SIZE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            type="number"
            name="priceTickSize"
            label={t('tick-size-price')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MAX ORDER ATTEMPT COUNT ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="maxOrderAttemptCount"
            label={t('number-of-retries')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ DISPLAY POSITION ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="displayPosition"
            label={t('display-position')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ PRICE VALIDITY ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            type="number"
            name="priceValidity"
            label={t('price-validity-time-seconds')}
            disabled={!isEditMode}
          />
        </Grid>
      </Grid>
    </Paper>
  );
};
