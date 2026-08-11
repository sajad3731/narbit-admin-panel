import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { CryptoWithdrawStatusType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

/**
 * The endpoint filters on status and on a single user, nothing else — so the
 * search box takes a user UUID and the only other field is the status. Both are
 * named after the query parameters, since `useTableSearchParams` sends filter
 * fields under their own names.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: z.string().optional(),
    status_type: optionalField(schemaUtils.enum(CryptoWithdrawStatusType)).optional(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status_type: '' as any,
};
