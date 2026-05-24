import type { TranslateFn } from 'src/types/schema.types';

import { z } from 'zod';

import {
  CONTENT_FILE_MAX_SIZE_BYTES,
  CONTENT_FILE_ALLOWED_MIME_TYPES,
} from 'src/domains/content/content-files/constants';

// ============================= LIST FILTER ============================= //

export const getFiltersSchema = (_t: TranslateFn) =>
  z.object({
    search: z.string().optional().nullable(),
    mimeType: z.string().optional().nullable(),
    includeDeleted: z.boolean().optional(),
  });

export type FiltersFormValues = z.infer<ReturnType<typeof getFiltersSchema>>;

export const filtersDefaultValues: FiltersFormValues = {
  search: '',
  mimeType: '',
  includeDeleted: true,
};

// ============================= UPLOAD MODAL ============================= //

export const getUploadSchema = (t: TranslateFn) =>
  z.object({
    file: z
      .instanceof(File, { error: t('field-required') })
      .refine((f) => (CONTENT_FILE_ALLOWED_MIME_TYPES as readonly string[]).includes(f.type), {
        error: t('content.file-type-not-allowed', { ns: 'validation' } as any),
      })
      .refine((f) => f.size <= CONTENT_FILE_MAX_SIZE_BYTES, {
        error: t('content.file-too-large', { ns: 'validation' } as any),
      }),
    altText: z.string().optional().nullable(),
  });

export type UploadFormValues = z.infer<ReturnType<typeof getUploadSchema>>;

export const uploadDefaultValues: UploadFormValues = {
  file: undefined as unknown as File,
  altText: '',
};

// ============================= EDIT MODAL (alt only) ============================= //

export const getEditSchema = (_t: TranslateFn) =>
  z.object({
    altText: z.string().optional().nullable(),
  });

export type EditFormValues = z.infer<ReturnType<typeof getEditSchema>>;

export const editDefaultValues: EditFormValues = {
  altText: '',
};
