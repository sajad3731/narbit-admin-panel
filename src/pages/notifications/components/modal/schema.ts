import type { TranslateFn } from '@/types/schema.types';

import { z } from 'zod';

import { NotificationType, SMSType } from '@/api/generated/api';

import { isEditorContentEmpty } from '@/components/editor';
import { getSchemaUtils } from '@/components/hook-form';

// -------------------- NOTIFICATION_CONFIG -------------------- //

export const getNotificationConfigFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z
    .object({
      type: schemaUtils.enum(NotificationType),
      title: z.string().optional().nullable(),
      category: z.string().optional().nullable(),
      message: z.string().optional().nullable(),
      navigation_link: z.string().optional().nullable(),
      image_url: z.string().optional().nullable(),
      smsId: z.string().optional().nullable(),
      emailId: z.string().optional().nullable(),
      webPushId: z.string().optional().nullable(),
      appPushId: z.string().optional().nullable(),
      mattermostId: z.string().optional().nullable(),
      shouldPersist: z.boolean().optional(),
    })
    .superRefine((values, ctx) => {
      if (values.shouldPersist && isEditorContentEmpty(values.message)) {
        ctx.addIssue({
          code: 'custom',
          path: ['message'],
          message: t('field-required'),
        });
      }
    });
};

export type NotificationConfigFormValues = z.infer<
  ReturnType<typeof getNotificationConfigFormSchema>
>;

export const notificationConfigDefaultValues: NotificationConfigFormValues = {
  type: '' as any,
  title: '',
  category: '',
  message: '',
  navigation_link: '',
  image_url: '',
  smsId: '',
  emailId: '',
  webPushId: '',
  appPushId: '',
  mattermostId: '',
  shouldPersist: false,
};

// -------------------- EMAIL -------------------- //

export const getEmailFormSchema = (t: TranslateFn) =>
  z
    .object({
      id: z.string().optional(),
      message: z.string().optional(),
      status: z.boolean().default(false).optional(),
      isHtml: z.boolean().default(true),
      subject: z.string().optional(),
    })
    .superRefine((values, ctx) => {
      // The message is required only while this channel is enabled.
      if (values.status && isEditorContentEmpty(values.message)) {
        ctx.addIssue({ code: 'custom', path: ['message'], message: t('field-required') });
      }
    });

export type EmailFormValues = z.infer<ReturnType<typeof getEmailFormSchema>>;

export const emailDefaultValues: EmailFormValues = {
  id: undefined,
  message: '',
  status: false,
  isHtml: true,
  subject: '',
};

// -------------------- SMS -------------------- //

export const getSmsFormSchema = (t: TranslateFn) =>
  z
    .object({
      id: z.string().optional(),
      type: z.nativeEnum(SMSType).optional(),
      templateName: z.string().optional(),
      message: z.string().optional(),
      status: z.boolean().optional(),
    })
    .superRefine((values, ctx) => {
      if (!values.status) return;

      // Template mode uses `templateName`; plain-text mode uses the message editor.
      if (values.type === SMSType.TEMPLATE) {
        if (!values.templateName) {
          ctx.addIssue({ code: 'custom', path: ['templateName'], message: t('field-required') });
        }
      } else if (isEditorContentEmpty(values.message)) {
        ctx.addIssue({ code: 'custom', path: ['message'], message: t('field-required') });
      }
    });

export type SmsFormValues = z.infer<ReturnType<typeof getSmsFormSchema>>;

export const smsDefaultValues: SmsFormValues = {
  id: undefined,
  type: SMSType.PLAIN_TEXT,
  templateName: '',
  message: '',
  status: false,
};

// -------------------- MATTERMOST -------------------- //

export const getMattermostFormSchema = (t: TranslateFn) =>
  z
    .object({
      id: z.string().optional(),
      webhook_url: z.string().optional(),
      channel: z.string().optional(),
      message: z.string().optional(),
      status: z.boolean().optional(),
    })
    .superRefine((values, ctx) => {
      if (!values.status) return;

      // The webhook url is a secret the API never sends back, so a saved config
      // may leave the field empty — it keeps the url it already has. One that
      // does not exist yet has nowhere to post without it.
      if (!values.id && !values.webhook_url) {
        ctx.addIssue({ code: 'custom', path: ['webhook_url'], message: t('field-required') });
      }

      if (isEditorContentEmpty(values.message)) {
        ctx.addIssue({ code: 'custom', path: ['message'], message: t('field-required') });
      }
    });

export type MattermostFormValues = z.infer<ReturnType<typeof getMattermostFormSchema>>;

export const mattermostDefaultValues: MattermostFormValues = {
  id: undefined,
  webhook_url: '',
  channel: '',
  message: '',
  status: false,
};

// -------------------- APP_PUSH -------------------- //

export const getAppPushFormSchema = (t: TranslateFn) =>
  z
    .object({
      id: z.string().optional(),
      title: z.string().optional(),
      message: z.string().optional(),
      imageUrl: z.string().optional(),
      clickAction: z.string().optional(),
      androidChannelId: z.string().optional(),
      sound: z.string().optional(),
      priority: z.string().optional(),
      status: z.boolean().optional(),
    })
    .superRefine((values, ctx) => {
      if (values.status && isEditorContentEmpty(values.message)) {
        ctx.addIssue({ code: 'custom', path: ['message'], message: t('field-required') });
      }
    });

export type AppPushFormValues = z.infer<ReturnType<typeof getAppPushFormSchema>>;

export const appPushDefaultValues: AppPushFormValues = {
  id: undefined,
  title: '',
  message: '',
  imageUrl: '',
  clickAction: '',
  androidChannelId: '',
  sound: '',
  priority: '',
  status: false,
};

// -------------------- WEB_PUSH -------------------- //

export const getWebPushFormSchema = (t: TranslateFn) =>
  z
    .object({
      id: z.string().optional(),
      title: z.string().optional(),
      message: z.string().optional(),
      iconUrl: z.string().optional(),
      badgeUrl: z.string().optional(),
      clickUrl: z.string().optional(),
      tag: z.string().optional(),
      status: z.boolean().optional(),
    })
    .superRefine((values, ctx) => {
      if (values.status && isEditorContentEmpty(values.message)) {
        ctx.addIssue({ code: 'custom', path: ['message'], message: t('field-required') });
      }
    });

export type WebPushFormValues = z.infer<ReturnType<typeof getWebPushFormSchema>>;

export const webPushDefaultValues: WebPushFormValues = {
  id: undefined,
  title: '',
  message: '',
  iconUrl: '',
  badgeUrl: '',
  clickUrl: '',
  tag: '',
  status: false,
};
