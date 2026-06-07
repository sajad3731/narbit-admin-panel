import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import { useNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useNotificationConfigsEmail';
import { useCreateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useCreateNotificationConfigsEmail';
import { useUpdateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useUpdateNotificationConfigsEmail';

import { EmailConfigForm } from '../forms/email-form';
import { type EmailFormValues, emailDefaultValues, getEmailFormSchema } from '../schema';

export const useEmailChannel = (emailId?: string | null): NotificationChannel => {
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
      isHtml: data.isHtml ?? true,
      status: data.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'EMAIL',
    label: 'email',
    form,
    defaultValues: emailDefaultValues,
    node: <EmailConfigForm />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'email_config_uuid',
    configIdField: 'emailId',
    canCreate: (values) => Boolean(values.message),
  };
};
