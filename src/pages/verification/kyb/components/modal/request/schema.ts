import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils, optionalFieldNonNullable } from '@/components/hook-form';

/**
 * One schema for the whole request dialog — which fields are actually rendered
 * depends on the request's status. Only the national id is validated eagerly;
 * the login phone is checked against the backend (`useCheckLegalIdentityPhone`)
 * and its "no such account" message is set on the field by hand, and the org
 * email has no endpoint to reach yet.
 */
export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    national_id: z
      .string()
      .min(1, { error: t('national-id-required') })
      .regex(/^\d{11}$/, { error: t('national-id-11-digits') }),
    login_phone: optionalFieldNonNullable(z.string()),
    org_email: optionalFieldNonNullable(schemaUtils.email()),
  });
};

export type FormValues = z.input<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  national_id: '',
  login_phone: '',
  org_email: '',
};
