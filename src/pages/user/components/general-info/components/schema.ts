import z from 'zod';

import { schemaUtils } from 'src/components/hook-form';

export type LevelFormSchemaType = z.infer<typeof levelFormSchema>;

export const levelFormSchema = z.object({
  level: schemaUtils.email(),
  description: z.string(),
  file: schemaUtils.file<undefined | File>(),
});

export const levelDefaultValues: LevelFormSchemaType = {
  level: '',
  description: '',
  file: undefined,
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
