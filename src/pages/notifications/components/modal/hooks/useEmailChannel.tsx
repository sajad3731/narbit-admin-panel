import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';
import { useNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useNotificationConfigsEmail';
import { useCreateNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useCreateNotificationConfigsEmail';
import { useUpdateNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useUpdateNotificationConfigsEmail';

import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';

import { isEditorContentEmpty } from '@/components/editor';

import { EmailConfigForm } from '../forms/email-form';
import { type EmailFormValues, emailDefaultValues, getEmailFormSchema } from '../schema';

export const useEmailChannel = (
  emailId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(getEmailFormSchema(t) as any),
    defaultValues: emailDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsEmail(emailId);
  const { mutateAsync: create } = useCreateNotificationConfigsEmail();
  const { mutateAsync: update } = useUpdateNotificationConfigsEmail();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      subject: data.subject || '',
      message: data.message || '',
      // The body is markdown from here on. A value stored before the switch is
      // an HTML template; the editor flattens it to plain text on load rather
      // than showing the tags, and the author restyles it with markdown (§8 item 8).
      isHtml: false,
      status: data.status || false,
      // Absent from the response until the columns land, hence the fallbacks.
      title: data.title || '',
      subtitle: data.subtitle || '',
      code: data.code || '',
      variant: data.variant || undefined,
      hero_url: data.hero_url || '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'EMAIL',
    label: 'email',
    form,
    defaultValues: emailDefaultValues,
    node: <EmailConfigForm variables={variables} />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'email_config_uuid',
    configIdField: 'emailId',
    // OTP has no body at all (§3.2), so an empty editor is no longer proof that
    // nothing was filled in — the hero and headline carry the template instead.
    canCreate: (values) =>
      !isEditorContentEmpty(values.message) || Boolean(values.hero_url) || Boolean(values.title),
  };
};
