import { z } from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

type TranslateFn = (key: string) => string;

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    force_update_version: schemaUtils.string(),
    force_update_message: optionalField(schemaUtils.string()).optional().nullable(),
    optional_update_version: schemaUtils.string(),
    optional_update_message: optionalField(schemaUtils.string()).optional().nullable(),
    update_link: optionalField(schemaUtils.string()).optional().nullable(),
    website_url: schemaUtils.string(),
    web_version: schemaUtils.string(),
    file: optionalField(schemaUtils.file()).nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  force_update_version: '',
  force_update_message: '',
  optional_update_version: '',
  optional_update_message: '',
  update_link: '',
  website_url: '',
  web_version: '',
  file: null,
};
