import z from 'zod';

import { KYCLevelType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

export type LevelFormSchemaType = z.infer<typeof levelFormSchema>;

export const levelFormSchema = z.object({
  level: z
    .enum(['', ...Object.values(KYCLevelType)] as const, {
      message: 'سطح نامعتبر است',
    })
    .optional(),
  description: z.string(),
  file: schemaUtils.file(),
});

export const levelDefaultValues: LevelFormSchemaType = {
  level: '',
  description: '',
  file: null,
};

// ==================================== //
// export type FormSchemaType = z.infer<typeof formSchema>;

// export const formSchema = z.object({
//   //   email: schemaUtils.email(),
// });

// export const defaultValues: FormSchemaType = {
//   //   email: '',
// };
// // ==================================== //
// export type FormSchemaType = z.infer<typeof formSchema>;

// export const formSchema = z.object({
//   //   email: schemaUtils.email(),
// });

// export const defaultValues: FormSchemaType = {
//   //   email: '',
// };
// // ==================================== //
// export type FormSchemaType = z.infer<typeof formSchema>;

// export const formSchema = z.object({
//   //   email: schemaUtils.email(),
// });

// export const defaultValues: FormSchemaType = {
//   //   email: '',
// };
