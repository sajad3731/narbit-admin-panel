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
          <Field.Text name="strategy" label={t('strategy')} disabled={!isEditMode} />
        </Grid>
        {/* ================ SPREAD ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text name="spread" label={t('spread')} disabled={!isEditMode} />
        </Grid>
        {/* ================ MIN VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="minValue"
            label={t('minimum-order-value-toman')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ MAX VALUE ================ */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <Field.Text
            name="maxValue"
            label={t('maximum-order-value-toman')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ TICK SIZE BASE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            name="baseAmountTickSize"
            label={t('tick-size-base')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ TICK SIZE QUOTE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text
            name="quoteAmountTickSize"
            label={t('tick-size-quot')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ TICK SIZE PRICE ================ */}
        <Grid size={{ xs: 12, sm: 4 }}>
          <Field.Text name="priceTickSize" label={t('tick-size-price')} disabled={!isEditMode} />
        </Grid>
        {/* ================ ATTEMPT COUNT ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            name="maxOrderAttemptCount"
            label={t('number-of-retries')}
            disabled={!isEditMode}
          />
        </Grid>
        {/* ================ DISPLAY POSITION ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text name="displayPosition" label={t('display-position')} disabled={!isEditMode} />
        </Grid>
        {/* ================ PRICE VALIDITY ================ */}
        <Grid size={{ xs: 12 }}>
          <Field.Text
            name="priceValidity"
            label={t('price-validity-time-seconds')}
            disabled={!isEditMode}
          />
        </Grid>
      </Grid>
    </Paper>
  );
};
