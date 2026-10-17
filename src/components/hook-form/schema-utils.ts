import type { TranslateFn } from '@/types/schema.types';
import type { CurrencyType } from '@/api/generated/api';

import dayjs from 'dayjs';
import * as z from 'zod';

// ----------------------------------------------------------------------

export const optionalField = <T extends z.ZodTypeAny>(schema: T) =>
  z
    .union([z.literal(''), z.null(), z.undefined(), schema])
    .transform((val) => (val === '' || val === undefined ? null : val));

export const optionalFieldNonNullable = <T extends z.ZodTypeAny>(schema: T) =>
  z
    .union([z.literal(''), z.undefined(), schema])
    .transform((val) => (val === '' || val === undefined ? undefined : val));

// ----------------------------------------------------------------------

type SchemaErrorMessages = {
  required?: string;
  invalid?: string;
};

/**
 * Whatever a picker hands back. The adapter is picked per language —
 * `AdapterDayjs` in en, `AdapterDateFnsJalali` in fa — so one and the same field
 * holds a dayjs in one locale and a native `Date` in the other. Validating a
 * date therefore means validating anything dayjs can read, never one class.
 */
export type PickerValue = dayjs.Dayjs | Date | string;

const isFilledDate = (val: unknown): val is PickerValue => {
  if (val === null || val === undefined || val === '') return false;
  return dayjs(val as never).isValid();
};

type NumberInputProps = {
  min?: number;
  max?: number;
  int?: boolean;
  fallback?: number;
  error?: string;
};

export function getSchemaUtils(t: TranslateFn) {
  const numberInput = (props?: NumberInputProps) => {
    let num = z.number({ error: props?.error ?? t('field-required') });
    if (props?.int) num = num.int({ error: props?.error });
    if (props?.min != null) num = num.min(props.min, { error: props?.error });
    if (props?.max != null) num = num.max(props.max, { error: props?.error });

    return z
      .union([z.string(), z.number(), z.null(), z.undefined()])
      .transform((val) => {
        if (val === '' || val == null) return props?.fallback ?? 0;
        const n = typeof val === 'string' ? Number(val) : val;
        return Number.isNaN(n) ? (props?.fallback ?? 0) : n;
      })
      .pipe(num);
  };

  return {
    /**
     * Phone number
     * Apply for phone number input.
     */
    phoneNumber: (props?: { error?: SchemaErrorMessages; isValid?: (val: string) => boolean }) =>
      z
        .string()
        .min(1, { error: props?.error?.required ?? t('phone-required') })
        .refine((val) => props?.isValid?.(val), {
          error: props?.error?.invalid ?? t('invalid-phone'),
        }),

    /**
     * Email
     * Apply for email input.
     */
    email: (props?: { error?: SchemaErrorMessages }) =>
      z.email({
        error: ({ input, code }) =>
          input && code.startsWith('invalid')
            ? (props?.error?.invalid ?? t('invalid-email'))
            : (props?.error?.required ?? t('email-required')),
      }),

    /**
     * Date
     * Apply for single date pickers.
     */
    date: (props?: { error?: SchemaErrorMessages }) =>
      z.custom<PickerValue>(isFilledDate, props?.error?.invalid ?? t('invalid-date')),

    /**
     * Date Range
     * Apply for RHFDateRangePicker — validates startDate, endDate,
     * and that end is not before start.
     *
     * @example
     * const schema = z.object({
     *   ...schemaUtils.dateRange({ startName: 'startDate', endName: 'endDate' }),
     * }).superRefine(schemaUtils.dateRangeRefine('startDate', 'endDate'));
     */
    dateRange: <TStart extends string, TEnd extends string>(
      startName: TStart, // ← positional, always required, literal is inferred reliably
      endName: TEnd,
      props?: {
        error?: {
          startRequired?: string;
          endRequired?: string;
        };
      }
    ) => {
      const startField = z.custom<PickerValue | null>(
        isFilledDate,
        props?.error?.startRequired ?? t('date-start-required')
      );

      const endField = z.custom<PickerValue | null>(
        isFilledDate,
        props?.error?.endRequired ?? t('date-end-required')
      );
      return {
        [startName]: startField,
        [endName]: endField,
      } as { [K in TStart]: typeof startField } & { [K in TEnd]: typeof endField };
    },

    /**
     * Date Range Refine (cross-field)
     * Use with `.superRefine()` on the parent object schema to validate
     * that endDate is not before startDate.
     *
     * @example
     * z.object({ ...schemaUtils.dateRange() })
     *   .superRefine(schemaUtils.dateRangeRefine('startDate', 'endDate'))
     */
    dateRangeRefine:
      (startName: string, endName: string, errorMsg?: string) =>
      (data: Record<string, unknown>, ctx: z.RefinementCtx) => {
        const start = dayjs(data[startName] as never);
        const end = dayjs(data[endName] as never);

        const bothValid =
          isFilledDate(data[startName]) &&
          isFilledDate(data[endName]) &&
          start.isValid() &&
          end.isValid();

        if (bothValid && start.isAfter(end)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [endName],
            message: errorMsg ?? t('date-end-before-start'),
          });
        }
      },

    /**
     * Editor
     * Apply for editor
     */
    editor: (props?: { error?: string }) =>
      z.string().refine(
        (val) => {
          const cleanedValue = val.trim();
          return cleanedValue !== '' && cleanedValue !== '<p></p>';
        },
        { error: props?.error ?? t('content-required') }
      ),

    /**
     * Nullable Input
     * Apply for input, select... with null value.
     */
    nullableInput: <T extends z.ZodTypeAny>(schema: T, options?: { error?: string }) =>
      schema.nullable().refine((val) => val !== null && val !== undefined, {
        error: options?.error ?? t('field-required'),
      }),

    // boolean واقعی: true/false مجاز
    boolean: (props?: { error?: string }) =>
      z.boolean({ error: props?.error ?? t('field-required') }),

    /**
     * Numeric text input — for `<Field.Text type="number" />`.
     * That field keeps its form value as a *raw string* ('' when empty),
     * so accept string/number and coerce to a number before validating.
     *
     * Note the coercion runs *before* the rules: an empty input becomes the
     * fallback (0), which quietly satisfies `min: 0`. Use `requiredNumberInput`
     * when the field has to be filled in.
     */
    numberInput,

    /**
     * The same input, but actually required.
     *
     * Rejects the empty value first, so a blank field is a field error instead
     * of a silent zero. An explicitly typed `0` still passes `min: 0`.
     */
    requiredNumberInput: (props?: NumberInputProps) =>
      z
        .union([z.string(), z.number(), z.null(), z.undefined()])
        .refine((val) => val != null && String(val).trim() !== '', {
          error: props?.error ?? t('field-required'),
        })
        .pipe(numberInput(props)),

    // برای checkboxهای «حتماً باید تیک بخورد»
    mustBeTrue: (props?: { error?: string }) =>
      z.boolean().refine((v) => v === true, { error: props?.error ?? t('field-required') }),

    /**
     * Slider range
     * Apply for slider with range [min, max].
     */
    sliderRange: (props: { error?: string; min: number; max: number }) =>
      z
        .number()
        .array()
        .refine((val) => val[0] >= props.min && val[1] <= props.max, {
          error: props.error ?? t('range-between', { min: props.min, max: props.max }),
        }),

    /**
     * File
     * Apply for upload single file.
     */
    file: () => z.instanceof(File).nullable().optional(),

    /**
     * Files
     * Apply for upload multiple files.
     */
    files: (props?: { error: string; minFiles?: number }) =>
      z
        .array(z.union([z.string(), z.file()]))
        .min(1, { error: props?.error ?? t('files-required') }),

    /**
     * Enum
     * Create enum schema from TypeScript const object or enum.
     */
    enum: <T extends Record<string, string>>(enumObj: T) => {
      const values = Object.values(enumObj) as [T[keyof T], ...T[keyof T][]];
      return z.enum(values, { error: t('invalid-option') });
    },

    /**
     * Currency code
     * Deliberately not checked against the generated `CurrencyType` enum: the
     * pickers offer the currencies the config API returns at runtime, so a
     * currency added after this build would be offered yet rejected here. The
     * backend stays the judge of which codes exist.
     */
    currencyCode: () =>
      z.custom<CurrencyType>((val) => typeof val === 'string' && val !== '', t('field-required')),

    /**
     * Card Number (Iranian bank cards - 16 digits)
     * Validates using Luhn algorithm.
     */
    cardNumber: (props?: { error?: SchemaErrorMessages }) =>
      z
        .string()
        .regex(/^\d{16}$/, { error: props?.error?.invalid ?? t('card-number-16-digits') })
        .refine(
          (val) => {
            let sum = 0;
            let isEven = false;
            for (let i = val.length - 1; i >= 0; i--) {
              let digit = parseInt(val[i]);
              if (isEven) {
                digit *= 2;
                if (digit > 9) digit -= 9;
              }
              sum += digit;
              isEven = !isEven;
            }
            return sum % 10 === 0;
          },
          { error: props?.error?.invalid ?? t('invalid-card-number') }
        ),

    /**
     * Sheba Number (Iranian bank sheba - 24 digits)
     */
    sheba: (props?: { error?: SchemaErrorMessages }) =>
      z.string().regex(/^\d{24}$/, {
        error: props?.error?.invalid ?? t('sheba-24-digits'),
      }),

    /**
     * URL (HTTPS only)
     * Apply for URL inputs that must start with https.
     */
    url: (props?: { error?: SchemaErrorMessages }) =>
      z
        .string()
        .min(1, { error: props?.error?.required ?? t('url-required') })
        .url({ error: props?.error?.invalid ?? t('invalid-url') })
        .refine((val) => val.startsWith('https://'), {
          error: props?.error?.invalid ?? t('url-must-https'),
        }),

    /**
     * String (must be more than 3 characters)
     */
    string: (props?: { error?: SchemaErrorMessages }) =>
      z
        .string()
        .min(1, { error: props?.error?.invalid ?? t('required-field') })
        .min(3, { error: props?.error?.invalid ?? t('min-3-chars') }),
  };
}
//

// ----------------------------------------------------------------------

/**
 * Test one or multiple values against a Zod schema.
 */
export function testCase<T extends z.ZodTypeAny>(schema: T, values: unknown[]) {
  const color = {
    green: (txt: string) => `\x1b[32m${txt}\x1b[0m`,
    red: (txt: string) => `\x1b[31m${txt}\x1b[0m`,
    gray: (txt: string) => `\x1b[90m${txt}\x1b[0m`,
  };

  values.forEach((value) => {
    const { data, success, error } = schema.safeParse(value);
    const type = color.gray(`(${typeof value})`);
    const serializedValue = JSON.stringify(value);

    const label = success
      ? color.green(`✅ Valid - ${serializedValue}`)
      : color.red(`❌ Error - ${serializedValue}`);
    const payload = success ? data : z.treeifyError(error);

    console.info(`${label} ${type}:`, JSON.stringify(payload, null, 2));
  });
}
