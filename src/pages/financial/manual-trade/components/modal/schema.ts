import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CurrencyType, ManualTradeStatusType } from '@/api/generated/api';

import { getSchemaUtils } from '@/components/hook-form';

import { isCompleteIranMobile } from '@/utils/number';

/**
 * The trade as the dialog holds it. Fields are named after the create body, so
 * the mapper only has to convert units — amounts are typed in the unit the panel
 * shows (toman for IRR), never in rial.
 */
export const getTradeFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    phone_number: schemaUtils.phoneNumber({ isValid: isCompleteIranMobile }),
    // «مقدار/ارز دریافتی» — what the user gets out of the trade.
    base_amount: schemaUtils.numberInput({ min: 0 }),
    base_currency_type: schemaUtils.enum(CurrencyType),
    // «مقدار/ارز پرداختی» — what the user pays with.
    quote_amount: schemaUtils.numberInput({ min: 0 }),
    quote_currency_type: schemaUtils.enum(CurrencyType),
    // The base priced in the quote currency.
    unit_price: schemaUtils.numberInput({ min: 0 }),
    status_type: schemaUtils.enum(ManualTradeStatusType),
    // «تاریخ ثبت» — when the trade actually happened, which is not always when
    // the admin gets around to recording it. Required by the create endpoint.
    occurred_at: schemaUtils.date(),
  });
};

export type TradeFormValues = z.infer<ReturnType<typeof getTradeFormSchema>>;

export const tradeDefaultValues = {
  phone_number: '',
  base_amount: '',
  base_currency_type: '',
  quote_amount: '',
  quote_currency_type: '',
  unit_price: '',
  status_type: '',
  occurred_at: null,
} as unknown as TradeFormValues;
