import type { FC } from 'react';
import type { TradeFormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { Button, DialogActions, DialogContent, DialogTitle, Grid, MenuItem } from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useCreateManualTrade } from '@/domains/report/hooks/useCreateManualTrade';
import { useManualTrade } from '@/domains/report/hooks/useManualTrade';
import { useUpdateManualTrade } from '@/domains/report/hooks/useUpdateManualTrade';
import { useLookupUserByPhone } from '@/domains/user/hooks/useLookupUserByPhone';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { toast } from '@/components/snackbar';

import { MANUAL_TRADE_STATUS } from '@/constants/selects';
import { getTradeFormSchema, tradeDefaultValues } from './schema';
import { useAutoQuoteAmount } from './use-auto-quote-amount';

// ----------------------------------------------------------------------

interface ManualTradeModalProps extends Omit<DialogProps, 'id' | 'onSubmit'> {
  /** The trade being edited; `null` opens the dialog on an empty create form. */
  id?: string | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

export const ManualTradeModal: FC<ManualTradeModalProps> = ({ id, onClose, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const isEdit = Boolean(id);

  // Resolves «شماره موبایل کاربر» to the account holder's name as it is typed.
  const lookupUserByPhone = useLookupUserByPhone();

  // Rebuilding the zod schema on every render is pure waste.
  const formSchema = useMemo(() => getTradeFormSchema(t), [t]);

  const methods = useForm<TradeFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: tradeDefaultValues,
    mode: 'onBlur',
  });

  // The detail comes back in display units (toman for IRR, precision-trimmed
  // otherwise) — the same units the form is typed in, so it hydrates as-is.
  const { data: trade, isFetching } = useManualTrade(id);

  useEffect(() => {
    if (!dialogProps.open) return;

    if (!trade) {
      methods.reset(tradeDefaultValues);
      return;
    }

    methods.reset({
      phone_number: trade.user_phone,
      base_amount: trade.base_amount,
      // The always-present codes, not the meta: they decide how the amounts are
      // converted when the edit is sent back.
      base_currency_type: trade.base_currency_type,
      quote_amount: trade.quote_amount,
      quote_currency_type: trade.quote_currency_type,
      unit_price: trade.unit_price,
      status_type: trade.status_type,
      occurred_at: trade.occurred_at ? dayjs(trade.occurred_at) : null,
    } as unknown as TradeFormValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open, trade]);

  // «مقدار پرداختی» is suggested from the received side and the price; the field
  // stays editable and stops being touched once the admin types in it.
  useAutoQuoteAmount(methods, Boolean(dialogProps.open));

  const closeHandler = () => {
    onClose();
    methods.reset(tradeDefaultValues);
  };

  const { mutateAsync: createTrade, isPending: isCreating } = useCreateManualTrade(() => {
    closeHandler();
    toast.success(m('financial-management.manual-trade.successful-create'));
  });

  const { mutateAsync: updateTrade, isPending: isUpdating } = useUpdateManualTrade(() => {
    closeHandler();
    toast.success(m('financial-management.manual-trade.successful-update'));
  });

  const onSubmit = methods.handleSubmit(async (values) => {
    // Neither the phone nor the trade date is part of the patch body — a trade
    // cannot change hands, and when it happened is fixed at creation.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { phone_number: _phone, occurred_at: _occurredAt, ...editable } = values;

    if (id) {
      await updateTrade({ id, ...editable });
      return;
    }

    await createTrade({
      ...values,
      // The design has no side selector: «دریافتی» is always the base and
      // «پرداختی» the quote, which is a buy from the user's side.
      side_type: 'BUY',
    });
  });

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            width: '100%',
          },
        },
      }}
      {...dialogProps}
      onClose={closeHandler}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEdit ? t('edit-manual-trade') : t('add-new-manual-trade')}
      </DialogTitle>

      {isEdit && isFetching ? (
        <LoadingSection show />
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              {/* -------- Received (base) -------- */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrenciesAutoComplete
                  name="base_currency_type"
                  label={t('received-currency')}
                  valueKey="code"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Text name="base_amount" type="number" label={t('volume')} />
              </Grid>
              {/* -------- Unit price -------- */}
              <Grid size={12}>
                <Field.Text name="unit_price" type="number" label={t('price')} />
              </Grid>
              {/* -------- Paid (quote) -------- */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrenciesAutoComplete
                  name="quote_currency_type"
                  label={t('payment-currency')}
                  valueKey="code"
                  showOnlyQuote
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Text name="quote_amount" type="number" label={t('volume')} />
              </Grid>
              {/* -------- Trade date -------- */}
              <Grid size={12}>
                <Field.DateTimePicker
                  name="occurred_at"
                  label={t('registration-date')}
                  // The patch body has no date field — when a trade happened is
                  // fixed at creation — so editing only shows it.
                  disabled={isEdit}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              {/* -------- User -------- */}
              <Grid size={12}>
                <Field.PhoneUser
                  name="phone_number"
                  label={t('user-phone-number')}
                  disabled={isEdit}
                  onValidateUser={lookupUserByPhone}
                />
              </Grid>
              {/* -------- Status -------- */}
              <Grid size={12}>
                <Field.Select name="status_type" label={t('status')}>
                  {MANUAL_TRADE_STATUS.map(({ label, value }) => (
                    <MenuItem key={value} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={closeHandler}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isCreating || isUpdating}>
              {t('confirm')}
            </Button>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
