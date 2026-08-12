import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoWithdrawStatusType, NetworkCurrencyType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * The endpoint filters on status and on a single user, nothing else — so the
 * search box takes a user UUID and the only live filter is the status. Both are
 * named after the query parameters, since `useTableSearchParams` sends filter
 * fields under their own names.
 *
 * The currency, network and date fields are the ones the design asks for and
 * the search endpoint cannot serve: they are rendered disabled, and are here so
 * the form still owns them the day the parameters exist. Nothing sends them —
 * only `status_type` is listed as a filter field.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().optional(),
    status_type: optionalField(schemaUtils.enum(CryptoWithdrawStatusType)).optional(),
    currency_type: z.string().nullish(),
    network_currency_type: optionalField(schemaUtils.enum(NetworkCurrencyType)).optional(),
    date: z.union([z.string(), z.date()]).nullish(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status_type: '' as any,
  currency_type: null,
  network_currency_type: '' as any,
  date: null,
};
