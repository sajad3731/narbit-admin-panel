import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { CurrencyType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

// ============================= LIST FILTER ============================= //

export const getFiltersSchema = (_t: TranslateFn) =>
  z.object({
    search: z.string().optional().nullable(),
    currencyType: z.string().optional().nullable(),
    isPublished: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
    includeDeleted: z.boolean().optional(),
  });

export type FiltersFormValues = z.infer<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  search: '',
  currencyType: '',
  isPublished: '',
  includeDeleted: true,
};

// ============================= DETAILS FORM ============================= //

export const getDetailsSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);
  return z.object({
    currencyType: utils.enum(CurrencyType),
    shortIntro: z.string().optional().nullable(),
    longDescriptionHtml: utils.editor(),
    isPublished: utils.boolean().default(false),
  });
};

export type DetailsFormValues = z.infer<ReturnType<typeof getDetailsSchema>>;

export const detailsDefaultValues: DetailsFormValues = {
  currencyType: '' as any,
  shortIntro: '',
  longDescriptionHtml: '',
  isPublished: false,
};

// ============================= EDIT FORM (no currencyType) ============================= //

export const getEditSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);
  return z.object({
    shortIntro: z.string().optional().nullable(),
    longDescriptionHtml: utils.editor(),
    isPublished: utils.boolean().default(false),
  });
};

export type EditFormValues = z.infer<ReturnType<typeof getEditSchema>>;

export const editDefaultValues: EditFormValues = {
  shortIntro: '',
  longDescriptionHtml: '',
  isPublished: false,
};
