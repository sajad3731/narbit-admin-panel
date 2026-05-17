import * as z from 'zod';
import dayjs from 'dayjs';

// ----------------------------------------------------------------------

export const optionalField = <T extends z.ZodTypeAny>(schema: T) =>
  z.union([z.literal(''), z.null(), z.undefined(), schema]).transform((val) => (val ? val : null));

// ----------------------------------------------------------------------

type SchemaErrorMessages = {
  required?: string;
  invalid?: string;
};

export const schemaUtils = {
  /**
   * Phone number
   * Apply for phone number input.
   */
  phoneNumber: (props?: { error?: SchemaErrorMessages; isValid?: (val: string) => boolean }) =>
    z
      .string()
      .min(1, { error: props?.error?.required ?? 'Phone number is required!' })
      .refine((val) => props?.isValid?.(val), {
        error: props?.error?.invalid ?? 'Invalid phone number!',
      }),

  /**
   * Email
   * Apply for email input.
   */
  email: (props?: { error?: SchemaErrorMessages }) =>
    z.email({
      error: ({ input, code }) =>
        input && code.startsWith('invalid')
          ? (props?.error?.invalid ?? 'Email must be a valid email address!')
          : (props?.error?.required ?? 'Email is required!'),
    }),

  /**
   * Date
   * Apply for date pickers.
   */
  date: (props?: { error?: SchemaErrorMessages }) =>
    z.union([z.string(), z.date()]).refine(
      (val) => {
        if (!val) return false;
        return dayjs(val).isValid();
      },
      { message: props?.error?.invalid ?? 'Invalid date!' }
    ),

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
      { error: props?.error ?? 'Content is required!' }
    ),

  /**
   * Nullable Input
   * Apply for input, select... with null value.
   */
  nullableInput: <T extends z.ZodTypeAny>(schema: T, options?: { error?: string }) =>
    schema.nullable().refine((val) => val !== null && val !== undefined, {
      error: options?.error ?? 'Field is required!',
    }),

  /**
   * Boolean
   * Apply for checkbox, switch...
   */
  boolean: (props?: { error?: string }) =>
    z.boolean().refine((val) => val === true, {
      error: props?.error ?? 'Field is required!',
    }),

  /**
   * Slider range
   * Apply for slider with range [min, max].
   */
  sliderRange: (props: { error?: string; min: number; max: number }) =>
    z
      .number()
      .array()
      .refine((val) => val[0] >= props.min && val[1] <= props.max, {
        error: props.error ?? `Range must be between ${props.min} and ${props.max}`,
      }),

  /**
   * File
   * Apply for upload single file.
   */
  // file: () => z.instanceof(Blob).nullable().optional(),
  file: () => z.instanceof(File).nullable().optional(),

  /**
   * Files
   * Apply for upload multiple files.
   */
  files: (props?: { error: string; minFiles?: number }) =>
    z
      .array(z.union([z.string(), z.file()]))
      .min(1, { error: props?.error ?? 'Files is required!' }),

  /**
   * Enum
   * Create enum schema from TypeScript const object or enum.
   */
  enum: <T extends Record<string, string>>(enumObj: T) => {
    const values = Object.values(enumObj) as [T[keyof T], ...T[keyof T][]];
    return z.enum(values);
  },

  /**
   * Card Number (Iranian bank cards - 16 digits)
   * Validates using Luhn algorithm.
   */
  cardNumber: (props?: { error?: SchemaErrorMessages }) =>
    z
      .string()
      .regex(/^\d{16}$/, { error: props?.error?.invalid ?? 'شماره کارت باید ۱۶ رقم باشد!' })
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
        { error: props?.error?.invalid ?? 'شماره کارت نامعتبر است!' }
      ),

  /**
   * Sheba Number (Iranian bank cards - 16 digits)
   * Validates using Luhn algorithm.
   */
  sheba: (props?: { error?: SchemaErrorMessages }) =>
    z.string().regex(/^\d{24}$/, {
      error: props?.error?.invalid ?? 'شماره شبا باید ۲۴ رقم داشته باشد !',
    }),

  /**
   * URL (HTTPS only)
   * Apply for URL inputs that must start with https.
   */
  url: (props?: { error?: SchemaErrorMessages }) =>
    z
      .string()
      .min(1, { message: props?.error?.required ?? 'لینک الزامی است!' })
      .url({ message: props?.error?.invalid ?? 'فرمت لینک نامعتبر است!' })
      .refine((val) => val.startsWith('https://'), {
        message: props?.error?.invalid ?? 'لینک باید با https شروع شود!',
      }),

  /**
   * String (most be more than 3 characters)
   */
  string: (props?: { error?: SchemaErrorMessages }) => z.string().min(3),
};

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

// Example usage:
// testCase(schemaUtils.boolean(), [true, false, 'true', 'false', '', 1, 0, null, undefined]);

// testCase(schemaUtils.date(), [
//   '2025-04-10',
//   1712736000000,
//   new Date(),
//   '2025-02-30',
//   '04/10/2025',
//   'not-a-date',
//   '',
//   null,
//   undefined,
// ]);

// testCase(
//   schemaUtils.nullableInput(
//     z.coerce
//       .number()
//       .int()
//       .min(1, { error: 'Age is required!' })
//       .min(18, { error: 'Age must be between 18 and 80' })
//       .max(80, { error: 'Age must be between 18 and 80' }),
//     { error: 'Age is required!' }
//   ),
//   [2, '2', 18, '18', 79, '79', 81, '81', null, undefined]
// );
