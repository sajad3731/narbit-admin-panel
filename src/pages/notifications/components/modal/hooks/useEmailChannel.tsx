import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';
import { useNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useNotificationConfigsEmail';
import { useCreateNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useCreateNotificationConfigsEmail';
import { useUpdateNotificationConfigsEmail } from '@/domains/notification-configs/email/hooks/useUpdateNotificationConfigsEmail';

import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';

import { isEditorContentEmpty, isHtmlContent } from '@/components/editor';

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
      // The flag picks the editor's format, so it must match the stored body.
      // `is_html` defaults to false on the API now, which leaves HTML bodies
      // flagged as markdown — markup in the body wins over the flag, and an empty
      // body takes the panel's authoring format (HTML).
      isHtml:
        (data.isHtml ?? true) || isHtmlContent(data.message) || isEditorContentEmpty(data.message),
      status: data.status || false,
      title: data.title || '',
      subtitle: data.subtitle || '',
      code: data.code || '',
      hero_url: data.hero_url || '',
      variant: data.variant || '',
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
    canCreate: (values) => !isEditorContentEmpty(values.message),
  };
};
