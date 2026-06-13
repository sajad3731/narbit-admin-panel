import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { CurrencyType } from 'src/api/generated/api';

import { getSchemaUtils } from 'src/components/hook-form';

// ============================= LIST FILTER ============================= //

export const getFiltersSchema = (_t: TranslateFn) =>
  z.object({
    search: z.string().optional().nullable(),
    isPublished: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
    isFeatured: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
    includeDeleted: z.boolean().optional(),
  });

export type FiltersFormValues = z.infer<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  search: '',
  isPublished: '',
  isFeatured: '',
  includeDeleted: true,
};

// ============================= DETAILS FORM ============================= //

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const getDetailsSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);

  return z.object({
    slug: z
      .string()
      .min(1, { error: t('field-required') })
      .regex(SLUG_REGEX, { error: t('content.slug-pattern', { ns: 'validation' } as any) }),
    nameFa: z.string().min(1, { error: t('field-required') }),
    nameEn: z.string().optional().nullable(),
    shortDescription: z.string().optional().nullable(),
    longDescriptionHtml: z.string().optional().nullable(),
    coverFileId: z.string().nullable().optional(),
    iconFileId: z.string().nullable().optional(),
    displayOrder: utils.numberInput({ int: true, min: 0 }),
    isPublished: utils.boolean().default(false),
    isFeatured: utils.boolean().default(false),
    seoTitle: z.string().optional().nullable(),
    seoDescription: z.string().optional().nullable(),
  });
};

export type DetailsFormValues = z.infer<ReturnType<typeof getDetailsSchema>>;

export const detailsDefaultValues: DetailsFormValues = {
  slug: '',
  nameFa: '',
  nameEn: '',
  shortDescription: '',
  longDescriptionHtml: '',
  coverFileId: null,
  iconFileId: null,
  displayOrder: 0,
  isPublished: false,
  isFeatured: false,
  seoTitle: '',
  seoDescription: '',
};

// ============================= MEMBERSHIP MODAL ============================= //

export const getMembershipSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);
  return z.object({
    currencyType: utils.enum(CurrencyType),
    displayOrder: utils.numberInput({ int: true, min: 0 }),
  });
};

export type MembershipFormValues = z.infer<ReturnType<typeof getMembershipSchema>>;

export const membershipDefaultValues: MembershipFormValues = {
  currencyType: '' as any,
  displayOrder: 0,
};
