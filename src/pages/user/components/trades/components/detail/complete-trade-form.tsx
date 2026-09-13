import type { FC } from 'react';
import type { TranslateFn } from '@/types/schema.types';
import type { MappedOtcTradeDetail } from '@/domains/otc/mappers/otc-trade-detail.mapper';

import { z } from 'zod';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { useCompleteOtcTrade } from '@/domains/otc/hooks/useCompleteOtcTrade';

import { Form, Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

const positiveNumber = (t: TranslateFn) =>
  z
    .string()
    .min(1, t('required-field'))
    .refine((val) => Number.isFinite(Number(val)) && Number(val) > 0, {
      message: t('must-be-positive-number'),
    });

const getCompleteSchema = (t: TranslateFn) =>
  z.object({
    output_amount: positiveNumber(t),
    executed_price: positiveNumber(t),
    provider_fee_amount: z
      .string()
      .min(1, t('required-field'))
      .refine((val) => Number.isFinite(Number(val)) && Number(val) >= 0, {
        message: t('must-be-positive-number'),
      }),
  });

type CompleteFormValues = z.infer<ReturnType<typeof getCompleteSchema>>;

const defaultValues: CompleteFormValues = {
  output_amount: '',
  executed_price: '',
  provider_fee_amount: '',
};

// ----------------------------------------------------------------------

interface CompleteTradeFormProps {
  /** The trade being completed — its side and currencies decide each field's unit. */
  trade: Pick<MappedOtcTradeDetail, 'id' | 'side' | 'baseCurrency' | 'quoteCurrency'>;
  onCompleted: () => void;
}

export const CompleteTradeForm: FC<CompleteTradeFormProps> = ({ trade, onCompleted }) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useCompleteOtcTrade();

  const methods = useForm<CompleteFormValues>({
    resolver: zodResolver(getCompleteSchema(t)),
    defaultValues,
  });

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await mutateAsync({
        ...values,
        otc_trade_uuid: trade.id,
        side_type: trade.side,
        base_currency: trade.baseCurrency,
        quote_currency: trade.quoteCurrency,
      });
      toast.success(t('otc-complete-success'));
      onCompleted();
    } catch {
      // global toast handled by axios interceptor for 4xx/5xx
    }
  });

  return (
    <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
      <Typography variant="subtitle2" gutterBottom>
        {t('otc-complete-title')}
      </Typography>
      <Form methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Field.Text name="output_amount" type="number" label={t('output-amount')} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Field.Text name="executed_price" type="number" label={t('otc-executed-price')} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Field.Text name="provider_fee_amount" type="number" label={t('otc-provider-fee')} />
          </Grid>
        </Grid>
        <Stack
          direction="row"
          sx={{
            justifyContent: 'flex-end',
            mt: 2,
          }}
        >
          <Button variant="contained" type="submit" loading={isPending}>
            {t('confirm')}
          </Button>
        </Stack>
      </Form>
    </Box>
  );
};
