import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from 'src/components/hook-form';

// ============================= LIST FILTER ============================= //

export const getFiltersSchema = (_t: TranslateFn) =>
  z.object({
    search: z.string().optional().nullable(),
    scope: z
      .union([z.literal(''), z.literal('global'), z.literal('coin'), z.literal('category')])
      .optional()
      .nullable(),
    currencyType: z.string().optional().nullable(),
    coinCategoryId: z.string().optional().nullable(),
    isPublished: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
    includeDeleted: z.boolean().optional(),
  });

export type FiltersFormValues = z.infer<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  search: '',
  scope: '',
  currencyType: '',
  coinCategoryId: '',
  isPublished: '',
  includeDeleted: true,
};

// ============================= MODAL FORM ============================= //

export type FaqScope = 'global' | 'coin' | 'category';

export const getModalSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);

  return z
    .object({
      question: z.string().min(1, { error: t('field-required') }),
      answer: z.string().min(1, { error: t('field-required') }),
      displayOrder: utils.numberInput({ int: true, min: 0 }),
      isPublished: utils.boolean().default(false),
      scope: z.enum(['global', 'coin', 'category']),
      currencyType: z.string().nullable().optional(),
      coinCategoryId: z.string().nullable().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.scope === 'coin' && !data.currencyType) {
        ctx.addIssue({ code: 'custom', path: ['currencyType'], message: t('field-required') });
      }
      if (data.scope === 'category' && !data.coinCategoryId) {
        ctx.addIssue({ code: 'custom', path: ['coinCategoryId'], message: t('field-required') });
      }
      if (data.scope === 'coin' && data.coinCategoryId) {
        ctx.addIssue({
          code: 'custom',
          path: ['coinCategoryId'],
          message: t('content.scope-conflict', { ns: 'validation' } as any),
        });
      }
      if (data.scope === 'category' && data.currencyType) {
        ctx.addIssue({
          code: 'custom',
          path: ['currencyType'],
          message: t('content.scope-conflict', { ns: 'validation' } as any),
        });
      }
    });
};

export type ModalFormValues = z.infer<ReturnType<typeof getModalSchema>>;

export const modalDefaultValues: ModalFormValues = {
  question: '',
  answer: '',
  displayOrder: 0,
  isPublished: false,
  scope: 'global',
  currencyType: null,
  coinCategoryId: null,
};
