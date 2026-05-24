import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import { getSchemaUtils } from 'src/components/hook-form';

// ============================= LIST FILTER ============================= //

export const getFiltersSchema = (_t: TranslateFn) =>
  z.object({
    search: z.string().optional().nullable(),
    isPublished: z
      .union([z.literal(''), z.literal('true'), z.literal('false')])
      .optional()
      .nullable(),
    includeDeleted: z.boolean().optional(),
  });

export type FiltersFormValues = z.infer<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  search: '',
  isPublished: '',
  includeDeleted: true,
};

// ============================= MODAL FORM ============================= //

const KEY_REGEX = /^[a-z][a-z0-9_]+$/;

export const getModalSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);
  return z.object({
    contentKey: z
      .string()
      .min(1, { error: t('field-required') })
      .regex(KEY_REGEX, { error: t('content.site-key-pattern', { ns: 'validation' } as any) }),
    bodyHtml: utils.editor(),
    isPublished: utils.boolean().default(false),
  });
};

export type ModalFormValues = z.infer<ReturnType<typeof getModalSchema>>;

export const modalDefaultValues: ModalFormValues = {
  contentKey: '',
  bodyHtml: '',
  isPublished: false,
};

// ============================= EDIT (no contentKey) ============================= //

export const getEditSchema = (t: TranslateFn) => {
  const utils = getSchemaUtils(t);
  return z.object({
    bodyHtml: utils.editor(),
    isPublished: utils.boolean().default(false),
  });
};

export type EditFormValues = z.infer<ReturnType<typeof getEditSchema>>;

export const editDefaultValues: EditFormValues = {
  bodyHtml: '',
  isPublished: false,
};
