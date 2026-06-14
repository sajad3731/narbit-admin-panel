import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import { useNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useNotificationConfigsSms';
import { useCreateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useCreateNotificationConfigsSms';
import { useUpdateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useUpdateNotificationConfigsSms';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';

import { isEditorContentEmpty } from 'src/components/editor';

import { SmsConfigForm } from '../forms/sms-form';
import { type SmsFormValues, smsDefaultValues, getSmsFormSchema } from '../schema';

export const useSmsChannel = (
  smsId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<SmsFormValues>({
    resolver: zodResolver(getSmsFormSchema(t)),
    defaultValues: smsDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsSms(smsId);
  const { mutateAsync: create } = useCreateNotificationConfigsSms();
  const { mutateAsync: update } = useUpdateNotificationConfigsSms();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      type: data.type,
      templateName: data.templateName || '',
      message: data.message || '',
      status: data.status,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'SMS',
    label: 'sms',
    form,
    defaultValues: smsDefaultValues,
    node: <SmsConfigForm variables={variables} />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'sms_config_uuid',
    configIdField: 'smsId',
    // SMS may be template-only (a template name with no free-text message).
    canCreate: (values) => !isEditorContentEmpty(values.message) || Boolean(values.templateName),
  };
};
