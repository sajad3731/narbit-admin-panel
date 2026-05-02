import { z } from 'zod';

export const FormSchema = z.object({
  search: z.string().min(3, 'حداقل ۳ کاراکتر وارد کنید').optional(),
  latest: z.string().optional(),
  accountStatus: z.string().optional(),
  userLevel: z.string().optional(),
  createdAtFrom: z.string().optional(),
  createdAtTo: z.string().optional(),
});

export type FormValues = z.infer<typeof FormSchema>;

export const defaultValues = {
  search: '',
  latest: '',
  accountStatus: '',
  userLevel: '',
  createdAtFrom: '',
  createdAtTo: '',
};
