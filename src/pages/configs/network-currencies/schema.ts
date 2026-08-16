import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { VirtualMachineType } from '@/api/generated/api';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// ============================= SEARCH / FILTERS ============================= //

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    /**
     * Free-text filter over the currency code and name. The search endpoint has
     * no text parameter, so this one narrows the loaded rows client-side.
     */
    search: z.string().optional().nullable(),
    virtualMachineType: optionalField(schemaUtils.enum(VirtualMachineType)).default(null),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  virtualMachineType: null,
};
