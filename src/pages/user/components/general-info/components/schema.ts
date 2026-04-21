import z from 'zod';

export type FormSchemaType = z.infer<typeof formSchema>;

export const formSchema = z.object({
  //   email: schemaUtils.email(),
});

export const defaultValues: FormSchemaType = {
  //   email: '',
};
