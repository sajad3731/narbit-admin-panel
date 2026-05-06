import { z } from 'zod';

import { NotificationType, KYCAssessStatusType } from 'src/api/generated/api';

import { schemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

// -------------------- EMAIL -------------------- //

export const getEmailFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type EmailFormValues = z.infer<ReturnType<typeof getEmailFormSchema>>;

export const emailDefaultValues: EmailFormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
// -------------------- SMS -------------------- //

export const getSmsFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type SmsFormValues = z.infer<ReturnType<typeof getSmsFormSchema>>;

export const smsDefaultValues: SmsFormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
// -------------------- APP_PUSH -------------------- //

export const getAppPushFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type AppPushFormValues = z.infer<ReturnType<typeof getAppPushFormSchema>>;

export const appPushDefaultValues: AppPushFormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
// -------------------- WEB_PUSH -------------------- //

export const getWebPushFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type WebPushFormValues = z.infer<ReturnType<typeof getWebPushFormSchema>>;

export const webPushDefaultValues: WebPushFormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
// -------------------- TOAST -------------------- //

export const getToastFormSchema = (t: TranslateFn) =>
  z.object({
    type: schemaUtils.enum(NotificationType).optional(),
    category: z.string().optional(),
    status: schemaUtils.enum(KYCAssessStatusType).optional(),
  });

export type ToastFormValues = z.infer<ReturnType<typeof getToastFormSchema>>;

export const toastDefaultValues: ToastFormValues = {
  type: '' as any,
  category: '',
  status: '' as any,
};
