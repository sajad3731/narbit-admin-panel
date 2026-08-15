import type { TradeFormValues } from './schema';
import type { UseFormReturn } from 'react-hook-form';

import { useEffect, useRef } from 'react';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  multiplyDecimalStrings,
  setDecimalPrecision,
  toRawDecimalString,
  trimTrailingZerosDecimal,
} from '@/utils/number';

// ----------------------------------------------------------------------

/** Editing any of these re-runs the calculation. */
const TRIGGER_FIELDS = ['base_amount', 'base_currency_type', 'quote_currency_type', 'unit_price'];

/**
 * Fills «مقدار پرداختی» with «مقدار دریافتی» × «قیمت واحد» as the admin types,
 * without ever locking the field — it is a suggestion, not a computed value.
 *
 * Units: the form holds every amount the way the panel shows it (toman for IRR),
 * and the unit price follows the quote side, so the product is already in the
 * quote's display unit. Only an IRR *base* needs a factor back: the price is per
 * rial while the field is typed in toman. The result is then cut to the quote
 * currency's own precision.
 *
 * The admin keeps the last word — once they type in «مقدار پرداختی» themselves,
 * auto-fill stops until the dialog is reopened. Hydrating an edit form is not a
 * manual edit, but it does not recalculate either: `reset` and `setValue` reach
 * the subscriber without a `change` type, so only real input events get here and
 * a stored trade opens showing exactly what the backend recorded.
 */
export const useAutoQuoteAmount = (methods: UseFormReturn<TradeFormValues>, isOpen: boolean) => {
  const { data: currencies } = useCurrencies();

  const isManualRef = useRef(false);

  // A freshly opened dialog is auto-filled again, whatever the previous one did.
  useEffect(() => {
    if (isOpen) isManualRef.current = false;
  }, [isOpen]);

  useEffect(() => {
    const subscription = methods.watch((values, { name, type }) => {
      if (type !== 'change' || !name) return;

      if (name === 'quote_amount') {
        isManualRef.current = true;
        return;
      }

      if (isManualRef.current || !TRIGGER_FIELDS.includes(name)) return;

      const baseAmount = toRawDecimalString(values.base_amount);
      const unitPrice = toRawDecimalString(values.unit_price);
      // Half a calculation is worse than none: an empty or half-typed number
      // leaves whatever is in the field alone.
      if (baseAmount == null || unitPrice == null) return;

      const product = multiplyDecimalStrings(baseAmount, unitPrice);
      if (product == null) return;

      // The price is quoted per rial, while an IRR base is entered in toman.
      const quoteAmount =
        values.base_currency_type === 'IRR' ? multiplyDecimalStrings(product, '10') : product;
      if (quoteAmount == null) return;

      const precision = values.quote_currency_type
        ? currencies?.metaByCode?.[values.quote_currency_type]?.precision
        : undefined;

      const nextAmount = precision
        ? trimTrailingZerosDecimal(setDecimalPrecision(quoteAmount, precision))
        : quoteAmount;

      // The schema types the amounts as numbers, but the numeric inputs hold raw
      // decimal strings — the same cast `tradeDefaultValues` makes.
      methods.setValue('quote_amount', nextAmount as unknown as TradeFormValues['quote_amount'], {
        shouldValidate: true,
      });
    });

    return () => subscription.unsubscribe();
  }, [methods, currencies]);
};
