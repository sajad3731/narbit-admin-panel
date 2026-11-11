import type { GiftCardProductOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';
import type { ProductFormValues } from '../../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, DialogTitle, Grid } from '@mui/material';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import { useSaveProduct } from '@/domains/gift-cards/hooks/useCatalogue';
import { useTranslate } from '@/locales';

import {
  feeRateToPercent,
  getProductSchema,
  percentToFeeRate,
  productDefaults,
} from '../../schema';

// ----------------------------------------------------------------------

interface RegionFormDialogProps {
  open: boolean;
  brandId: string;
  /** Null to create. */
  product: GiftCardProductOutputDTOV1 | null;
  onClose: () => void;
}

export const RegionFormDialog: FC<RegionFormDialogProps> = ({
  open,
  brandId,
  product,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const schema = useMemo(() => getProductSchema(t), [t]);
  const methods = useForm<ProductFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: productDefaults,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(
      product
        ? {
            country_code: product.country_code,
            currency_code: product.currency_code,
            region_warning_fa: product.region_warning_fa ?? '',
            fee_percent: feeRateToPercent(product.fee_rate),
            display_position: product.display_position,
          }
        : productDefaults
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  const save = useSaveProduct(brandId);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await save.mutateAsync({
        id: product?.gift_card_product_uuid,
        data: {
          country_code: values.country_code.toUpperCase(),
          currency_code: values.currency_code.toUpperCase(),
          region_warning_fa: values.region_warning_fa.trim() || null,
          fee_rate: percentToFeeRate(values.fee_percent),
          display_position: Number(values.display_position),
        },
      });
      toast.success(tMessages('gift-card.saved'));
      onClose();
    } catch {
      // the axios interceptor toasts
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {t(product ? 'gift-card.regions.edit' : 'gift-card.regions.create')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="country_code"
                label={t('gift-card.fields.country-code')}
                helperText={t('gift-card.fields.country-code-help')}
                dir="ltr"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="currency_code"
                label={t('gift-card.fields.currency-code')}
                helperText={t('gift-card.fields.currency-code-help')}
                dir="ltr"
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="region_warning_fa"
                label={t('gift-card.fields.region-warning')}
                helperText={t('gift-card.fields.region-warning-help')}
                multiline
                minRows={2}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="fee_percent"
                type="number"
                label={t('gift-card.fields.fee-percent')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="display_position"
                type="number"
                label={t('gift-card.fields.position')}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            {t('gift-card.actions.cancel')}
          </Button>
          <Button variant="contained" type="submit" loading={save.isPending}>
            {t('gift-card.actions.save')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
