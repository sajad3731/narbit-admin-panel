import type { GiftCardDenominationOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';
import type { DenominationFormValues } from '../../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  InputAdornment,
} from '@mui/material';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import { useSaveDenomination } from '@/domains/gift-cards/hooks/useCatalogue';
import { useTranslate } from '@/locales';

import { denominationDefaults, getDenominationSchema } from '../../schema';

// ----------------------------------------------------------------------

interface AmountFormDialogProps {
  open: boolean;
  productId: string;
  currencyCode?: string;
  /** Null to create. */
  denomination: GiftCardDenominationOutputDTOV1 | null;
  onClose: () => void;
}

export const AmountFormDialog: FC<AmountFormDialogProps> = ({
  open,
  productId,
  currencyCode,
  denomination,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const schema = useMemo(() => getDenominationSchema(t), [t]);
  const methods = useForm<DenominationFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: denominationDefaults,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(
      denomination
        ? {
            face_value: denomination.face_value,
            price_usdt: denomination.price_usdt,
            max_quantity_per_order: denomination.max_quantity_per_order,
            display_position: denomination.display_position,
          }
        : denominationDefaults
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, denomination]);

  const price = useWatch({ control: methods.control, name: 'price_usdt' });
  const priceChanged = !!denomination && Number(price) !== Number(denomination.price_usdt);

  const save = useSaveDenomination(productId);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await save.mutateAsync({
        id: denomination?.gift_card_denomination_uuid,
        data: {
          face_value: values.face_value,
          price_usdt: values.price_usdt,
          max_quantity_per_order: Number(values.max_quantity_per_order),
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
        {t(denomination ? 'gift-card.amounts.edit' : 'gift-card.amounts.create')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {denomination && (
              <Grid size={12}>
                <Alert severity={priceChanged ? 'warning' : 'info'}>
                  {t('gift-card.amounts.price-warning')}
                </Alert>
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="face_value"
                type="number"
                label={t('gift-card.fields.face-value')}
                slotProps={{
                  input: {
                    endAdornment: currencyCode && (
                      <InputAdornment position="end">{currencyCode}</InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="price_usdt"
                type="number"
                label={t('gift-card.fields.price-usdt')}
                slotProps={{
                  input: { endAdornment: <InputAdornment position="end">USDT</InputAdornment> },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="max_quantity_per_order"
                type="number"
                label={t('gift-card.fields.max-quantity')}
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
