import type { TranslateFn } from '@/types/schema.types';

import * as z from 'zod';

import { normaliseCode } from '@/domains/gift-cards/utils/code-rows';

// ----------------------------------------------------------------------

const optionalText = z.string().trim();

const getCodeRow = (t: TranslateFn) =>
  z.object({
    code: z.string().trim().min(1, t('gift-card.validation.required')),
    pin: optionalText,
    link: z.union([z.literal(''), z.url(t('gift-card.validation.url'))]),
    expires_at: z.unknown(),
  });

export const emptyCodeRow = { code: '', pin: '', link: '', expires_at: null };

export const getCompleteSchema = (t: TranslateFn, quantity: number) =>
  z.object({
    codes: z
      .array(getCodeRow(t))
      .min(1)
      .max(quantity, t('gift-card.complete.too-many'))
      // The same check the server runs across all orders, caught here for this form.
      .superRefine((rows, ctx) => {
        const seen = new Set<string>();
        rows.forEach(({ code }, index) => {
          const normal = normaliseCode(code);
          if (normal && seen.has(normal)) {
            ctx.addIssue({
              code: 'custom',
              path: [index, 'code'],
              message: t('gift-card.complete.repeated-in-form'),
            });
          }
          seen.add(normal);
        });
      }),
    cost_usdt: z
      .string()
      .refine((value) => !value || Number(value) >= 0, t('gift-card.validation.positive')),
    provider_name: optionalText,
    provider_reference: optionalText,
    admin_note: optionalText,
  });

export type CompleteFormValues = z.input<ReturnType<typeof getCompleteSchema>>;

/**
 * One empty row per card ordered: a full delivery is the usual case, and a partial one
 * becomes a deliberate step (removing rows) rather than the form's starting state.
 */
export const getCompleteDefaults = (quantity: number): CompleteFormValues => ({
  codes: Array.from({ length: Math.max(quantity, 1) }, () => ({ ...emptyCodeRow })),
  cost_usdt: '',
  provider_name: '',
  provider_reference: '',
  admin_note: '',
});

// ----------------------------------------------------------------------

export const getAddCodeSchema = (t: TranslateFn) => getCodeRow(t);
export type AddCodeFormValues = z.input<ReturnType<typeof getAddCodeSchema>>;
